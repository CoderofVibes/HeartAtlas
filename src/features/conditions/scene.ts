import {
  BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh,
  MeshBasicMaterial, OctahedronGeometry, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { CATALOG_BY_ID } from "../../data/catalog";
import type { Anchor, Disease, LesionMarker } from "../../data/types";
import { territory } from "./territory";
import { decorateSurfaces } from "./surfaces";
import type { HeartEngine } from "../../engine/HeartEngine";
import { conditionTints, treatment } from "./treatments";

type Kind = LesionMarker["kind"] | "pinch";
const glyphs: Record<Kind, () => BufferGeometry> = {
  plaque: () => new SphereGeometry(0.026, 12, 8).scale(1.3, 0.5, 0.8),
  occlusion: () => new CylinderGeometry(0.023, 0.023, 0.033, 8),
  thrombus: () => new IcosahedronGeometry(0.033, 0),
  defect: () => new TorusGeometry(0.028, 0.005, 6, 20),
  shunt: () => new ConeGeometry(0.022, 0.06, 8),
  vegetation: () => new IcosahedronGeometry(0.024, 0).scale(0.8, 1.6, 0.9),
  jet: () => new ConeGeometry(0.03, 0.07, 12),
  block: () => new BoxGeometry(0.054, 0.014, 0.015),
  aneurysm: () => new SphereGeometry(0.033, 16, 10),
  tear: () => new OctahedronGeometry(0.024).scale(0.3, 1.8, 0.7),
  effusion: () => new TorusGeometry(0.048, 0.008, 8, 24),
  focus: () => new OctahedronGeometry(0.026),
  pinch: () => new TorusGeometry(0.022, 0.006, 8, 20),
};
const upstream: Record<string, string> = { mitral_valve: "left_cardiac_atrium", tricuspid_valve: "right_cardiac_atrium",
  aortic_valve: "left_ventricle", pulmonary_valve: "right_ventricle" };

/** Owns only the condition's glyphs, material decorations and projected HTML buttons. */
export function showCondition(engine: HeartEngine, disease: Disease, host: HTMLElement, activate: (id: string) => void, overview = true) {
  const tints = conditionTints(disease);
  const region = territory(engine.specimen!.anatomy, disease);
  const baseTints = new Map(tints);
  for (const id of region.applied) baseTints.set(id, { ...tints.get(id), color: undefined });
  engine.setTint(baseTints);
  const group = new Group(), cleanup: (() => void)[] = [];
  const annotations: { button: HTMLButtonElement; line: HTMLSpanElement; point: Vector3 }[] = [];
  const anchors: { mesh: Mesh; local: Vector3; world: Vector3 }[] = [];
  const placeGlyphs: (() => void)[] = [];
  const pickable: Mesh[] = [];
  const { time, shimmer, dispose } = decorateSurfaces(engine.specimen!, disease, tints);
  cleanup.push(dispose);
  function attach(anchor: Anchor) {
    const world = engine.resolveAnchor(anchor);
    if (!world) return;
    const mesh = engine.specimen!.parts.get(anchor.structureId)!.mesh;
    anchors.push({ mesh, world, local: mesh.worldToLocal(world.clone()) });
    return world;
  }
  function add(kind: Kind, anchor: Anchor, toward?: Anchor, marker?: LesionMarker, scale = 1) {
    const start = attach(anchor);
    if (!start) return;
    const material = new MeshBasicMaterial({ color: kind === "jet" || kind === "shunt" ? "#60cfed" : "#f6bd71",
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    const mesh = new Mesh(glyphs[kind](), material);
    mesh.scale.setScalar(scale); mesh.renderOrder = 6;
    const end = toward && attach(toward), direction = new Vector3(), up = new Vector3(0, 1, 0);
    const place = () => {
      mesh.position.copy(start);
      if (end) {
        direction.subVectors(end, start);
        mesh.position.lerp(end, 0.5);
        mesh.scale.y = direction.length() / (kind === "shunt" ? 0.06 : 0.07);
        mesh.quaternion.setFromUnitVectors(up, direction.normalize());
      }
    };
    place(); placeGlyphs.push(place);
    group.add(mesh);
    cleanup.push(() => { mesh.geometry.dispose(); material.dispose(); });
    if (marker) {
      mesh.userData.markerId = marker.id; pickable.push(mesh);
      const button = document.createElement("button");
      button.className = "lesion-label"; button.textContent = marker.label;
      button.onclick = () => activate(marker.id);
      const line = document.createElement("span");
      line.className = "label-leader"; line.setAttribute("aria-hidden", "true");
      host.append(line, button); annotations.push({ button, line, point: start });
      cleanup.push(() => { button.remove(); line.remove(); });
    }
  }
  if (overview) for (const marker of disease.markers) add(marker.kind, marker.anchor, marker.toward, marker);
  if (overview) for (const effect of disease.affected) {
    const { glyph } = treatment(effect), id = effect.structureId;
    if (!glyph || disease.markers.some(m => m.kind === glyph && m.anchor.structureId === id)) continue;
    const entry = CATALOG_BY_ID[id];
    const anchor = disease.markers.find(m => m.anchor.structureId === id)?.anchor ??
      { structureId: id, ...(entry.category.includes("artery") ? { t: entry.category === "coronary-artery" ? 0 : 0.35 } : {}) };
    add(glyph, anchor,
      glyph === "jet" && upstream[id] ? { structureId: upstream[id] } : undefined, undefined, 0.65 + effect.severity * 0.15);
  }
  engine.addOverlay(group);
  cleanup.push(engine.warmFeatureMaterials());
  cleanup.push(engine.onOverlayPick((ray, selectMarker) => {
    const hit = ray.intersectObjects(pickable, false)[0];
    if (!hit) return false;
    if (selectMarker) activate(hit.object.userData.markerId);
    return true;
  }));
  const projected = new Vector3();
  cleanup.push(engine.afterDraw(() => {
    // Overview markers can span two independently moving structures during reassembly.
    let moved = false;
    for (const { mesh, local, world } of anchors) {
      projected.copy(local).applyMatrix4(mesh.matrixWorld);
      if (!world.equals(projected)) { world.copy(projected); moved = true; }
    }
    if (moved) {
      for (const place of placeGlyphs) place();
      group.updateMatrixWorld(true);
      engine.requestDraw();
    }
    const w = host.clientWidth, h = host.clientHeight, occupied: { x: number; y: number; width: number }[] = [];
    for (const { button, line, point } of annotations) {
      projected.copy(point).project(engine.camera);
      button.hidden = Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || Math.abs(projected.z) > 1;
      line.hidden = button.hidden;
      if (button.hidden) continue;
      const width = button.offsetWidth, px = (1 + projected.x) * w / 2, py = (1 - projected.y) * h / 2;
      const right = px + width + 18 < w;
      const x = Math.max(0, Math.min(w - width, right ? px + 18 : px - width - 18));
      let y = Math.max(0, Math.min(h - 45, py - 20));
      for (const row of occupied) if (x < row.x + row.width && x + width > row.x && Math.abs(y - row.y) < 42) y = row.y + 42;
      if (y > h - 45) y = Math.max(0, Math.min(...occupied.map(row => row.y)) - 44);
      const dx = (right ? x : x + width) - px, dy = y + button.offsetHeight / 2 - py;
      line.style.transform = `translate(${px}px,${py}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${Math.hypot(dx, dy)})`;
      occupied.push({ x, y, width }); button.style.transform = `translate(${x}px,${y}px)`;
    }
  }));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let stopAnimation: (() => void) | undefined;
  const updateMotion = () => {
    stopAnimation?.(); time.value = 0;
    if (shimmer && !motion.matches) stopAnimation = engine.onFrame(ms => { time.value = ms * 0.006; });
    engine.requestDraw();
  };
  updateMotion(); motion.addEventListener("change", updateMotion);
  return () => {
    stopAnimation?.(); motion.removeEventListener("change", updateMotion);
    engine.removeOverlay(group); cleanup.forEach(fn => fn()); engine.setTint(new Map());
  };
}
