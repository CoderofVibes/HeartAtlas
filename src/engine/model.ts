import {
  Box3, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, KeepStencilOp, Material, Matrix4, Mesh, MeshPhongMaterial, MeshPhysicalMaterial, NotEqualStencilFunc,
  AlwaysStencilFunc, ReplaceStencilOp, Sphere, SphereGeometry, TubeGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CATALOG, CATALOG_BY_ID } from "../data/catalog";
import type { CatalogEntry, StructureCategory } from "../data/types";
import type { ConditionPose } from "./dilation";
import { Anatomy, Surface, vec } from "./geometry";
import { generateSchematics, type Schematic } from "./overlays/schematics";

export type Quality = "high" | "low";
export interface Tint { color?: string; mix?: number; desaturate?: number; emissive?: string; scale?: number; opacity?: number }
export type Palette = Record<string, string>;
export const ENABLE_GHOST_RIM = true;
export function tissueToken(entry: CatalogEntry) {
  switch (entry.category) {
    case "chamber": return entry.id.includes("atrium") ? "atria" : "ventricles";
    case "great-artery": return entry.id.startsWith("pulmonary") ? "pulmonary-arteries" : "aorta";
    case "great-vein": return entry.id.startsWith("pulmonary") ? "pulmonary-veins" : "venae-cavae";
    case "nerve": return entry.id === "cardiac_plexus" ? "plexus" : entry.id.startsWith("vagus") ? "parasympathetic" : "sympathetic";
    case "landmark": return "pin";
    default: return entry.category;
  }
}
export interface Part {
  entry: CatalogEntry;
  group: Group;
  mesh: Mesh<BufferGeometry, MeshPhysicalMaterial | MeshPhongMaterial>;
  surface: Surface;
  posedSurface?: Surface;
  worldBounds: Box3;
  inverse: Matrix4;
  proxy?: Mesh;
  line?: Vector3[];
  pin?: Vector3;
  physical: MeshPhysicalMaterial;
  simple: MeshPhongMaterial;
  ghost: MeshPhongMaterial;
  homeGhost?: Mesh<BufferGeometry, MeshPhongMaterial>;
}
/** Feature-owned material copies isolate shader uniforms and preserve warmed Explore programs.
 * style() may swap quality or ghost materials while an adapter is mounted. */
export function featureMaterial<K extends "physical" | "simple" | "ghost">(part: Part, slot: K) {
  const original = part[slot], material = original.clone() as Part[K];
  material.onBeforeCompile = original.onBeforeCompile;
  material.customProgramCacheKey = original.customProgramCacheKey;
  part[slot] = material;
  if (slot === "ghost" && part.homeGhost) part.homeGhost.material.needsUpdate = true;
  if (part.mesh.material === original) part.mesh.material = material;
  return { material, dispose() {
    if (part.mesh.material === material) part.mesh.material = original;
    part[slot] = original;
    if (slot === "ghost" && part.homeGhost) part.homeGhost.material.needsUpdate = true;
    // A replacement adapter compiles against the same live programs during this layout pass.
    queueMicrotask(() => material.dispose());
  } };
}

export const majorIds = new Set(["right_cardiac_atrium", "left_cardiac_atrium", "right_ventricle", "left_ventricle",
  "ascending_aorta", "aortic_arch", "pulmonary_trunk", "superior_vena_cava", "inferior_vena_cava_a",
  "left_anterior_descending_artery", "right_coronary_artery"]);

function ghostMaterial() {
  const material = new MeshPhongMaterial({ side: DoubleSide, transparent: true, opacity: 0.14, depthWrite: false, shininess: 12 });
  material.forceSinglePass = true;
  if (ENABLE_GHOST_RIM) material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>",
      `float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
       outgoingLight += vec3(0.32) * rim * rim;
       #include <opaque_fragment>`);
  };
  return material;
}

function schematicGeometry(shape: Schematic, proxy: boolean, fadeTrunks = false) {
  const segments: BufferGeometry[] = [];
  for (const node of shape.nodes) {
    const r = node.radii, p = node.center, extra = proxy ? 0.001 : 0;
    segments.push(new SphereGeometry(1, 12, 8).scale(r.x + extra, r.y + extra, r.z + extra).translate(p.x, p.y, p.z));
  }
  const curves = shape.fibers.map(f => new CatmullRomCurve3(f.points));
  const network = !proxy && shape.fibers.some(f => f.fromRoot !== undefined);
  const extent = network ? Math.max(...curves.map((c, i) => (shape.fibers[i].fromRoot ?? 0) + c.getLength())) : 1;
  shape.fibers.forEach(({ points, radius, fromRoot }, i) => {
    const curve = curves[i];
    const tube = new TubeGeometry(curve, Math.max(8, points.length * 2), proxy ? Math.max(0.0018, radius) : radius, proxy ? 4 : 6);
    // For terminal networks U is conduction distance from the root, including the shared parent segment.
    if (network) {
      const uv = tube.getAttribute("uv"), length = curve.getLength();
      for (let j = 0; j < uv.count; j++) uv.setX(j, ((fromRoot ?? 0) + uv.getX(j) * length) / extent);
    }
    if (fadeTrunks) {
      const position = tube.getAttribute("position"), rgba = [];
      const neck = points[0].y, plexus = points[points.length - 1].y;
      for (let j = 0; j < position.count; j++) {
        const alpha = i < 2 ? (neck - position.getY(j)) / ((neck - plexus) * 0.4) : 1;
        rgba.push(1, 1, 1, Math.max(0, Math.min(1, alpha)));
      }
      tube.setAttribute("color", new Float32BufferAttribute(rgba, 4));
    }
    segments.push(tube);
  });
  const merged = mergeGeometries(segments)!;
  segments.forEach(g => g.dispose());
  return merged;
}

function indexSurfaces(gltf: Group) {
  const surfaces: Record<string, Surface> = {};
  gltf.updateMatrixWorld(true);
  gltf.traverse(obj => {
    if (obj instanceof Mesh) surfaces[obj.name] = new Surface(obj.geometry.applyMatrix4(obj.matrixWorld));
  });
  return surfaces;
}

export class HeartModel {
  readonly root = new Group();
  readonly parts = new Map<string, Part>();
  readonly anatomy: Anatomy;
  private pose?: ConditionPose;
  private posedAnatomy?: Anatomy;
  get displayAnatomy() { return this.posedAnatomy ?? this.anatomy; }
  readonly bounds: Box3;
  readonly radius: number;
  private static readonly assembled: ReadonlyMap<string, Vector3> = new Map();
  /** World-space bounding sphere about the part's box center, with context for small selections. */
  focusRadius(part: Part) {
    const geometry = part.mesh.geometry;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    return Math.max(this.radius * 0.35, geometry.boundingSphere!.radius * part.mesh.matrixWorld.getMaxScaleOnAxis());
  }
  static async load(gltf: Group) {
    const surfaces = indexSurfaces(gltf);
    // Start a new task so input and paint can run between the two CPU-heavy stages.
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    return new HeartModel(gltf, surfaces);
  }
  constructor(gltf: Group, surfaces = indexSurfaces(gltf)) {
    const originals = new Set<Material>();
    gltf.traverse(obj => {
      if (!(obj instanceof Mesh)) return;
      const geometry = obj.geometry as BufferGeometry;
      const surface = surfaces[obj.name];
      const entry = CATALOG.find(e => e.id === obj.name)!;
      this.register(entry, geometry, surface);
      for (const mat of [obj.material].flat()) originals.add(mat);
    });
    originals.forEach(m => m.dispose());
    this.anatomy = new Anatomy(surfaces);
    const shapes = generateSchematics(this.anatomy);
    for (const entry of CATALOG) {
      if (entry.kind === "schematic") {
        const shape = shapes[entry.id];
        const fadeTrunks = entry.category === "nerve" && entry.id !== "cardiac_plexus";
        const geometry = schematicGeometry(shape, false, fadeTrunks);
        const part = this.register(entry, geometry, new Surface(geometry));
        if (fadeTrunks) for (const mat of [part.simple, part.physical, part.ghost]) mat.vertexColors = true;
        part.line = shape.fibers.reduce<Vector3[]>((longest, f) => f.points.length > longest.length ? f.points : longest, []);
        const proxy = new Mesh(schematicGeometry(shape, true), part.simple);
        proxy.position.copy(part.mesh.position);
        proxy.layers.set(1); // Invisible to the camera, enabled on the picking raycaster.
        part.group.add(proxy);
        part.proxy = proxy;
      } else if (entry.anchor) {
        const base = this.anatomy.resolveAnchor(entry.anchor);
        const direction = entry.anchor.dir ? vec(...entry.anchor.dir).normalize() : base.clone().sub(this.anatomy.heart).normalize();
        const tip = base.clone().addScaledVector(direction, 0.0026);
        const stalk = new CylinderGeometry(0.00022, 0.00022, 0.0026, 6);
        const middle = base.clone().lerp(tip, 0.5);
        stalk.applyQuaternion(this.root.quaternion.clone().setFromUnitVectors(vec(0, 1), direction)).translate(middle.x, middle.y, middle.z);
        const bead = new SphereGeometry(0.00085, 12, 8).translate(tip.x, tip.y, tip.z);
        const geometry = mergeGeometries([bead, stalk])!;
        bead.dispose(); stalk.dispose();
        this.register(entry, geometry, new Surface(geometry)).pin = tip;
      }
    }
    const atlasBounds = new Box3();
    for (const part of this.parts.values()) atlasBounds.union(part.surface.bounds);
    this.root.scale.setScalar(10);
    this.root.position.copy(atlasBounds.getCenter(vec())).multiplyScalar(-10);
    this.root.updateMatrixWorld(true);
    const center = atlasBounds.getCenter(vec());
    let squared = 0;
    for (const part of this.parts.values()) for (const point of part.surface.points) squared = Math.max(squared, center.distanceToSquared(point));
    this.radius = Math.sqrt(squared) * this.root.scale.x;
    this.bounds = atlasBounds.applyMatrix4(this.root.matrixWorld);
  }

  private register(entry: CatalogEntry, geometry: BufferGeometry, surface: Surface) {
    const physical = new MeshPhysicalMaterial({ side: DoubleSide, metalness: 0, roughness: 0.52, clearcoat: 0.16, clearcoatRoughness: 0.45 });
    const simple = new MeshPhongMaterial({ side: DoubleSide, shininess: 22 });
    const mesh = new Mesh<BufferGeometry, MeshPhysicalMaterial | MeshPhongMaterial>(geometry, physical);
    const group = new Group();
    group.position.copy(surface.center);
    mesh.position.copy(surface.center).negate();
    group.add(mesh);
    this.root.add(group);
    const part: Part = { entry, surface, mesh, group, physical, simple, ghost: ghostMaterial(), worldBounds: new Box3(), inverse: new Matrix4() };
    this.parts.set(entry.id, part);
    return part;
  }

  style(selection: string | null, hovered: string | null, hidden: ReadonlySet<StructureCategory>, xray: boolean,
    quality: Quality, palette: Palette, tints: Map<string, Tint>, planes: import("three").Plane[],
    offsets = HeartModel.assembled) {
    for (const part of this.parts.values()) {
      const { entry, mesh } = part, selected = entry.id === selection;
      const ghosted = selection ? !selected : xray && !entry.internal;
      const tint = tints.get(entry.id);
      const anchor = entry.anchor && CATALOG_BY_ID[entry.anchor.structureId];
      part.group.visible = !hidden.has(entry.category) && (!anchor ||
        (!hidden.has(anchor.category) && (!selection || selected || anchor.id === selection)));
      const affectedPin = !!part.pin && !!tint && tint.opacity === undefined && !selection;
      part.group.scale.setScalar(tint?.scale ?? 1);
      const mat = ghosted ? part.ghost : quality === "high" ? part.physical : part.simple;
      // CSS hex strings are decoded from sRGB by Color before linear-light mixing.
      const color = new Color(palette[tissueToken(entry)]);
      if (tint?.desaturate) color.lerp(new Color().setScalar(0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b), tint.desaturate);
      if (tint?.color) color.lerp(new Color(tint.color), tint.mix ?? 1);
      mat.color.copy(color);
      mat.emissive.set(tint?.emissive ?? 0x000000);
      const lift = (selected ? 0.16 : 0) + (hovered === entry.id ? 0.24 : 0) + (entry.kind === "schematic" ? 0.16 : 0);
      mat.emissive.add(color.multiplyScalar(lift));
      mat.opacity = selected ? 1 : ghosted ? 0.14 : tint?.opacity ?? 1;
      const transparent = mat.opacity < 1 || mat.vertexColors || affectedPin;
      if (mat.transparent !== transparent) mat.needsUpdate = true;
      mat.transparent = transparent;
      mat.forceSinglePass = mat.opacity < 1;
      mat.depthWrite = !mat.transparent && !affectedPin;
      mat.depthTest = !affectedPin;
      // Mark selected pixels in the opaque pass. Even overlapping anterior ghost shells leave them clear.
      mat.stencilWrite = !!selection;
      mat.stencilRef = 1;
      mat.stencilFunc = ghosted ? NotEqualStencilFunc : AlwaysStencilFunc;
      mat.stencilZPass = selected ? ReplaceStencilOp : KeepStencilOp;
      const pulled = offsets.has(entry.id);
      mat.clippingPlanes = selected || pulled || (anchor && offsets.has(anchor.id)) ? null : planes;
      mesh.renderOrder = affectedPin ? 5 : ghosted ? 2 : 0;
      mesh.material = mat;
      if (pulled && !part.homeGhost) {
        const material = ghostMaterial();
        material.opacity = 0.075;
        // Use the same condition or heartbeat vertex shader as the tissue at its home pose.
        material.onBeforeCompile = (shader, renderer) => part.ghost.onBeforeCompile(shader, renderer);
        material.customProgramCacheKey = () => part.ghost.customProgramCacheKey();
        part.homeGhost = new Mesh(mesh.geometry, material);
        part.homeGhost.raycast = () => {};
        part.homeGhost.renderOrder = 2;
        part.group.add(part.homeGhost);
      }
      if (part.homeGhost) {
        part.homeGhost.visible = pulled;
        part.homeGhost.material.color.copy(mat.color);
        part.homeGhost.material.clippingPlanes = planes;
        part.homeGhost.material.stencilWrite = !!selection;
        part.homeGhost.material.stencilRef = 1;
        part.homeGhost.material.stencilFunc = NotEqualStencilFunc;
      }
    }
    this.positionParts(offsets);
  }
  positionParts(offsets: ReadonlyMap<string, Vector3>) {
    // Atlas geometry is in metres under a uniformly scaled, translated root.
    for (const part of this.parts.values()) {
      part.group.position.copy(part.surface.center);
      const offset = offsets.get(part.entry.id);
      if (!offset) continue;
      part.group.position.addScaledVector(offset, 1 / this.root.scale.x);
      part.homeGhost?.position.copy(part.mesh.position)
        .addScaledVector(offset, -1 / (this.root.scale.x * part.group.scale.x));
    }
    // Keep each pin on its parent when a condition expands or narrows the underlying tissue.
    for (const part of this.parts.values()) {
      const anchor = part.entry.anchor;
      if (!anchor) continue;
      const parent = this.parts.get(anchor.structureId)!;
      part.group.position.copy(part.surface.center).sub(parent.surface.center).multiply(parent.group.scale).add(parent.group.position);
    }
    this.root.updateMatrixWorld(true);
    for (const part of this.parts.values()) {
      part.worldBounds.copy((part.posedSurface ?? part.surface).bounds).applyMatrix4(part.mesh.matrixWorld);
      part.inverse.copy(part.mesh.matrixWorld).invert();
    }
  }
  setPose(pose?: ConditionPose) {
    if (pose === this.pose) return;
    for (const part of this.parts.values()) {
      const values = pose?.get(part);
      if (!values && !this.pose?.has(part)) continue;
      const geometry = part.mesh.geometry;
      let offset = geometry.getAttribute("conditionOffset") as BufferAttribute | undefined;
      if (!offset) {
        offset = new BufferAttribute(new Float32Array(3*part.surface.points.length),3);
        geometry.setAttribute("conditionOffset",offset);
      }
      if (values) offset.array.set(values); else offset.array.fill(0);
      offset.needsUpdate = true;
      part.posedSurface = values ? new Surface(geometry,part.surface,offset) : undefined;
      const surface = part.posedSurface ?? part.surface;
      geometry.boundingBox = surface.bounds.clone();
      if (values) {
        const sphere = geometry.boundingSphere ??= new Sphere();
        surface.bounds.getCenter(sphere.center);
        sphere.radius = surface.farthest(sphere.center).distanceTo(sphere.center);
      } else geometry.computeBoundingSphere();
      part.worldBounds.copy(surface.bounds).applyMatrix4(part.mesh.matrixWorld);
    }
    this.posedAnatomy = pose?.size ? new Anatomy(Object.fromEntries(Object.entries(this.anatomy.parts)
      .map(([id,rest]) => [id,this.parts.get(id)!.posedSurface ?? rest]))) : undefined;
    this.pose = pose;
  }
  dispose() {
    for (const p of this.parts.values()) {
      p.mesh.geometry.dispose(); p.proxy?.geometry.dispose();
      p.physical.dispose(); p.simple.dispose(); p.ghost.dispose();
      p.homeGhost?.material.dispose();
    }
  }
}
