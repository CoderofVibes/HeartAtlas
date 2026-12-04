import {
  ACESFilmicToneMapping, DirectionalLight, Group, Mesh, type Material, Object3D, Plane, PMREMGenerator, Ray,
  Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Anchor, StructureCategory, StructureId } from "../data/types";
import { CameraRig, type View } from "./camera";
import { along, cutPlane, vec, type CutPlane } from "./geometry";
import { Labels } from "./labels";
import { HeartModel, type Palette, type Part, type Quality, type Tint } from "./model";

export type Status = "loading" | "ready" | "unavailable" | "lost" | "model-error";
interface Events {
  onStatus(status: Status): void;
  onPick(id: string | null): void;
  onHover(id: string | null, position: { x: number; y: number; width: number; height: number }): void;
  onView?(view: View | "free"): void;
}
export interface DisplayState {
  selection: string | null;
  hidden: ReadonlySet<StructureCategory>;
  xray: boolean;
  cut: { plane: CutPlane | null; depth: number; flip: boolean };
  labels: boolean;
  quality: Quality;
  palette: Palette;
}

export class HeartEngine {
  readonly scene = new Scene();
  readonly rig: CameraRig;
  private model?: HeartModel;
  private labels?: Labels;
  private frame = 0;
  private lost = false;
  private disposed = false;
  private loadFailed = false;
  private size = new Vector2();
  private observer: ResizeObserver;
  private events = new AbortController();
  private warmVariants: Material[] = [];
  private labelFrame = 0;
  private environment?: WebGLRenderTarget;
  private raycaster = new Raycaster();
  private planes: Plane[] = [];
  private hovered: string | null = null;
  private hoverPoint?: { x: number; y: number };
  private pressed = new Set<number>();
  private down?: { x: number; y: number; id: number };
  private tints = new Map<StructureId, Tint>();
  private overlayPicks = new Set<(raycaster: Raycaster) => boolean>();
  private displaceLabel?: (point: Vector3, id: string) => Vector3;
  private projected = new Set<() => void>();
  private callbacks = new Set<(timeMs: number) => void>();
  private preset: View | "free" = "anterior";
  private density?: MediaQueryList;

  static create(canvas: HTMLCanvasElement, labelHost: HTMLElement, state: DisplayState, events: Events) {
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: "low-power" });
    } catch {
      events.onStatus("unavailable");
      return undefined;
    }
    return new HeartEngine(renderer, canvas, labelHost, state, events);
  }
  private constructor(private renderer: WebGLRenderer, private canvas: HTMLCanvasElement,
    private labelHost: HTMLElement, private state: DisplayState, private delegate: Events) {
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.69;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.localClippingEnabled = true;
    renderer.setClearColor(0, 0);
    this.rig = new CameraRig(canvas, this.invalidate);
    this.rig.controls.addEventListener("start", this.orbitStart);
    this.rig.controls.addEventListener("change", () => { this.labelFrame = 0; });
    for (const [x, y, z, intensity, color] of [[3, 4, 5, 2.1, 0xffefe4], [-4, 1, 2, 1.2, 0xd7e5ff], [1, 2, -4, 2.2, 0xffe2cf]]) {
      const light = new DirectionalLight(color, intensity);
      light.position.set(x, y, z); this.scene.add(light);
    }
    const options = { signal: this.events.signal };
    canvas.addEventListener("webglcontextlost", this.contextLost, options);
    canvas.addEventListener("webglcontextrestored", this.contextRestored, options);
    canvas.addEventListener("keydown", this.key, options);
    canvas.addEventListener("pointerdown", this.pointerDown, options);
    canvas.addEventListener("pointermove", this.pointerMove, options);
    canvas.addEventListener("pointerup", this.pointerUp, options);
    canvas.addEventListener("pointercancel", this.cancelPointer, options);
    canvas.addEventListener("pointerleave", this.clearHover, options);
    this.raycaster.layers.enable(1);
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(canvas);
    this.watchDensity();
    void this.load();
  }
  private async load() {
    this.delegate.onStatus("loading");
    try {
      const gltf = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + "models/heart.glb");
      const model = await HeartModel.load(gltf.scene);
      if (this.disposed) { model.dispose(); return; }
      this.model = model;
      this.scene.add(model.root);
      this.labels = new Labels(this.labelHost, model);
      if (!this.lost) this.setEnvironment();
      this.updateAppearance();
      this.frameSelection("anterior", true);
      if (!this.lost) this.warmMaterials(model);
      this.delegate.onStatus(this.lost ? "lost" : "ready");

    } catch (error) {
      if (this.disposed) return;
      console.error("Heart Atlas could not initialize the model.", error);
      this.loadFailed = true;
      this.delegate.onStatus(this.lost ? "lost" : "model-error");
    }
  }
  private warmMaterials(model: HeartModel) {
    // Compile representative material variants against the live lights. The small warm-up group
    // never enters the scene. Retaining its materials keeps the shared programs in three's cache.
    const samples = new Group();
    for (const id of ["left_ventricle", "vagus_cardiac_branches"]) {
      const part = model.parts.get(id)!;
      for (const source of [part.ghost, this.state.quality === "high" ? part.physical : part.simple]) {
        for (const clipped of [false, true]) for (const transparent of (source === part.ghost || source.vertexColors ? [true] : [false, true])) {
          const material = source.clone();
          material.onBeforeCompile = source.onBeforeCompile;
          material.customProgramCacheKey = source.customProgramCacheKey;
          material.transparent = transparent;
          material.clippingPlanes = clipped ? [new Plane(vec(1))] : [];
          samples.add(new Mesh(part.mesh.geometry, material));
          this.warmVariants.push(material);
        }
      }
    }
    requestAnimationFrame(() => setTimeout(() => {
      if (!this.disposed && !this.lost) void this.renderer.compileAsync(samples, this.rig.camera, this.scene)
        .catch(error => console.error("Shader warm-up failed", error));
    }, 0));
  }
  /** Warm the material slots currently drawn. The mode owns the representatives. */
  warmFeatureMaterials() {
    if (this.lost || !this.model) return () => {};
    const variants = new Set<string>(), materials: Material[] = [];
    const samples = new Group();
    const sample = (mesh: Mesh, source: Material) => {
      const shader = source.customProgramCacheKey();
      if (!shader.startsWith("tissue-") && !shader.includes("-pulse-") && source.type !== "MeshBasicMaterial") return;
      const key = [source.type,shader,source.vertexColors,source.transparent,source.forceSinglePass,source.side,source.clippingPlanes?.length ?? 0].join("|");
      if (variants.has(key)) return;
      variants.add(key);
      const material = source.clone();
      material.customProgramCacheKey = () => shader;
      material.onBeforeCompile = source.onBeforeCompile;
      samples.add(new Mesh(mesh.geometry,material));
      materials.push(material);
    };
    this.scene.traverseVisible(obj => { if (obj instanceof Mesh && obj.layers.test(this.camera.layers) && !Array.isArray(obj.material)) sample(obj,obj.material); });
    if (samples.children.length) void this.renderer.compileAsync(samples,this.camera,this.scene)
      .catch(error => console.error("Feature shader warm-up failed",error));
    return () => materials.forEach(material => material.dispose());
  }
  private setEnvironment() {
    this.environment?.dispose();
    const room = new RoomEnvironment(), pmrem = new PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.28;
    room.dispose(); pmrem.dispose();
  }
  private contextLost = (event: Event) => {
    event.preventDefault(); this.lost = true;
    cancelAnimationFrame(this.frame); this.frame = 0;
    this.clearHover(); this.rig.interrupt(); this.delegate.onStatus("lost");
  };
  private contextRestored = () => {
    this.lost = false;
    try {
      if (this.model) this.setEnvironment();
    } catch {
      this.lost = true;
      this.delegate.onStatus("unavailable");
      return;
    }
    this.delegate.onStatus(this.loadFailed ? "model-error" : this.model ? "ready" : "loading");
    this.resize(); this.invalidate();
  };
  private watchDensity = () => {
    this.density?.removeEventListener("change", this.watchDensity);
    this.density = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    this.density.addEventListener("change", this.watchDensity);
    this.resize();
  };
  private resize = () => {
    this.labelFrame = 0;
    if (this.lost) return;
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    const changed = w !== this.size.x || h !== this.size.y;
    this.size.set(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.state.quality === "high" ? 2 : 1));
    this.renderer.setSize(w, h, false);
    if (changed) this.rig.resize(w, h);
    this.invalidate();
  };
  private invalidate = () => {
    if (!this.frame && !this.disposed && !this.lost) this.frame = requestAnimationFrame(this.draw);
  };
  private draw = (time: number) => {
    this.frame = 0;
    for (const callback of this.callbacks) {
      try { callback(time); } catch (error) {
        this.callbacks.delete(callback);
        console.error("Heart Atlas frame callback removed", error);
      }
    }
    const moving = this.rig.tick(time);
    this.rig.camera.updateMatrixWorld();
    if (!this.rig.animating) {
      const orientation = this.rig.orientation();
      if (orientation !== this.preset) { this.preset = orientation; this.delegate.onView?.(orientation); }
    }
    if (this.hoverPoint) {
      const { x, y } = this.hoverPoint;
      this.hoverPoint = undefined;
      const hit = this.pick(x, y);
      if (this.hovered !== hit) {
        this.hovered = hit; this.updateAppearance();
      }
      this.delegate.onHover(hit, { x, y, width: this.size.x, height: this.size.y });
    }
    this.renderer.render(this.scene, this.rig.camera);
    const refreshLabels = moving || !this.displaceLabel || !this.callbacks.size || this.labelFrame++ % 10 === 0;
    this.labels?.update(this.rig.camera, this.size.x, this.size.y, this.state.labels, this.state.selection, this.hovered,
      this.clipped, this.occluded, refreshLabels, this.displaceLabel);
    for (const callback of this.projected) {
      try { callback(); } catch (error) { this.projected.delete(callback); console.error("Annotation update failed", error); }
    }
    if (moving || this.callbacks.size) this.invalidate();
  };

  setState(next: DisplayState) {
    const old = this.state;
    this.state = next;
    if (next.selection !== old.selection || next.hidden !== old.hidden || next.xray !== old.xray || next.cut !== old.cut) this.clearHover();
    if (next.quality !== old.quality) this.resize();
    this.updateAppearance();
    if (next.selection !== old.selection) this.frameSelection();
    this.invalidate();
  }
  private updateAppearance() {
    if (!this.model) return;
    this.labelFrame = 0;
    const s = this.state;
    this.planes = [];
    if (s.cut.plane) {
      const plane = cutPlane(this.model.anatomy, s.cut.plane).applyMatrix4(this.model.root.matrixWorld);
      plane.constant += s.cut.depth * this.model.bounds.getSize(vec()).length() / 2;
      if (s.cut.flip) plane.negate();
      this.planes.push(plane);
    }
    this.model.style(s.selection, this.hovered, s.hidden, s.xray, s.quality, s.palette, this.tints, this.planes);
    this.invalidate();
  }
  private frameSelection(view?: View, instant = false) {
    if (!this.model) return;
    const part = this.model.parts.get(this.state.selection ?? "");
    const box = part?.worldBounds ?? this.model.bounds;
    this.rig.fit(box, view, instant, part ? this.model.focusRadius(part) : undefined);
  }
  frameTerritory(centroid?: Vector3) {
    if (!this.model) return;
    const direction = centroid?.clone().sub(this.model.anatomy.heart).normalize().add(vec(0,0,0.35)).normalize();
    this.rig.fit(this.model.bounds, direction ?? "anterior");
  }
  /** Fit any mesh, schematic or landmark while preserving the viewing direction. */
  frameStructure(id: StructureId) {
    const part = this.model?.parts.get(id);
    if (part && this.model) this.rig.fit(part.worldBounds, undefined, false, this.model.focusRadius(part));
  }
  view(view: View | "reset") {
    this.rig.interrupt();
    this.preset = view === "reset" ? "anterior" : view;
    this.delegate.onView?.(this.preset);
    if (view === "reset" && this.model) this.rig.fit(this.model.bounds, "anterior");
    else this.frameSelection(this.preset);
  }
  private orbitStart = () => {
    this.clearHover();
  };
  private key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "0") this.view("reset");
    else if (!this.rig.key(e.key, e.shiftKey)) return;
    else this.orbitStart();
    e.preventDefault();
  };
  private clipped = (p: Part, world: Vector3) => p.entry.id !== this.state.selection && this.planes.some(plane => plane.distanceToPoint(world) < 0);
  private isGhost(p: Part) { return (this.tints.get(p.entry.id)?.opacity ?? 1) < 1 || (this.state.selection ? p.entry.id !== this.state.selection : this.state.xray && !p.entry.internal); }
  private surfaceHit(ray: Ray, p: Part) {
    if (!ray.intersectsBox(p.worldBounds)) return undefined;
    const localRay = ray.clone().applyMatrix4(p.inverse);
    const test = this.planes.length ? (q: Vector3) => !this.clipped(p, q.clone().applyMatrix4(p.mesh.matrixWorld)) : undefined;
    const hit = (p.posedSurface ?? p.surface).hit(localRay, false, test);
    return hit?.applyMatrix4(p.mesh.matrixWorld);
  }
  private occluded = (ray: Ray, max: number, target: Part) => {
    if (!this.model) return false;
    for (const p of this.model.parts.values()) {
      if (!p.group.visible || !p.mesh.visible || this.isGhost(p) || (p === target && target.pin)) continue;
      if (p.worldBounds.distanceToPoint(ray.origin) >= max) continue;
      const hit = this.surfaceHit(ray, p);
      if (hit && hit.distanceTo(ray.origin) < max) return true;
    }
    return false;
  };
  private pick(x: number, y: number) {
    if (!this.model || this.lost) return null;
    this.raycaster.setFromCamera(new Vector2(x / this.size.x * 2 - 1, 1 - y / this.size.y * 2), this.rig.camera);
    const ray = this.raycaster.ray;
    let solid: Part | undefined, ghost: Part | undefined, solidDistance = Infinity, ghostDistance = Infinity;
    for (const p of this.model.parts.values()) {
      if (!p.group.visible) continue;
      const hit = p.proxy && !p.posedSurface
        ? this.raycaster.intersectObject(p.proxy, false).find(h => !this.clipped(p, h.point))?.point
        : this.surfaceHit(ray, p);
      if (!hit) continue;
      const d = hit.distanceToSquared(ray.origin);
      if (this.isGhost(p)) {
        if (d < ghostDistance) { ghostDistance = d; ghost = p; }
      } else if (d < solidDistance) { solidDistance = d; solid = p; }
    }
    return (solid ?? ghost)?.entry.id ?? null;
  }
  private pointerDown = (e: PointerEvent) => {
    this.canvas.focus({ preventScroll: true });
    this.pressed.add(e.pointerId); this.clearHover(); this.rig.interrupt();
    this.down = e.button === 0 && this.pressed.size === 1 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : undefined;
  };
  private pointerMove = (e: PointerEvent) => {
    if (this.down && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) this.down = undefined;
    if (e.pointerType === "touch" || this.pressed.size) return;
    this.hoverPoint = { x: e.offsetX, y: e.offsetY }; this.invalidate();
  };
  private pointerUp = (e: PointerEvent) => {
    this.pressed.delete(e.pointerId);
    if (!this.model || this.lost || this.loadFailed) { this.down = undefined; return; }
    if (this.down?.id === e.pointerId && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) <= 5) {
      if (this.overlayPicks.size) {
        this.raycaster.setFromCamera(new Vector2(e.offsetX / this.size.x * 2 - 1, 1 - e.offsetY / this.size.y * 2), this.rig.camera);
        for (const pick of this.overlayPicks) if (pick(this.raycaster)) { this.down = undefined; return; }
      }
      this.delegate.onPick(this.pick(e.offsetX, e.offsetY));
    }
    this.down = undefined;
  };
  private cancelPointer = (e: PointerEvent) => { this.down = undefined; this.pressed.delete(e.pointerId); };
  private clearHover = () => {
    this.hoverPoint = undefined;
    if (this.hovered) {
      this.hovered = null;
      this.delegate.onHover(null, { x: 0, y: 0, width: this.size.x, height: this.size.y });
      this.updateAppearance();
    }
  };

  /** Renderer-side feature adapters attach to the assembled model after ready. */
  get specimen() { return this.model; }
  /** Keep anatomical label anchors on a vertex-deformed surface, in atlas-local metres. */
  setLabelDisplacement(transform?: (point: Vector3, id: string) => Vector3) { this.displaceLabel = transform; this.invalidate(); }
  /** Synchronize HTML annotations after camera updates without starting an animation loop. */
  afterDraw(callback: () => void) {
    this.projected.add(callback); this.invalidate();
    return () => { this.projected.delete(callback); };
  }
  /** Give interactive annotation geometry first refusal on a completed canvas click. */
  onOverlayPick(pick: (raycaster: Raycaster) => boolean) {
    this.overlayPicks.add(pick);
    return () => { this.overlayPicks.delete(pick); };
  }
  requestDraw() { this.invalidate(); }
  /** Replace all per-structure overrides. Scaling is about each part's own centroid. */
  setTint(overrides: Map<StructureId, Tint>) { this.tints = new Map(overrides); this.updateAppearance(); }
  /** Add/remove caller-owned objects in centered scene coordinates, the same space as resolveAnchor. */
  addOverlay(object: Object3D) { this.scene.add(object); this.invalidate(); }
  removeOverlay(object: Object3D) { this.scene.remove(object); this.invalidate(); }
  /** World-space anchor, or undefined until the model or requested structure is available. */
  resolveAnchor(anchor: Anchor) {
    const part = this.model?.parts.get(anchor.structureId);
    if (!part || !this.model) return undefined;
    let local: Vector3;
    const surface = part.posedSurface ?? part.surface;
    if (part.entry.kind === "mesh") local = this.model.displayAnatomy.resolveAnchor(anchor);
    else if (anchor.t !== undefined && part.line?.length) local = along(part.line, anchor.t);
    else if (anchor.dir) local = surface.hit(new Ray(surface.center, vec(...anchor.dir).normalize()), true) ?? surface.center.clone();
    else local = part.pin ? part.pin.clone().add(surface.center).sub(part.surface.center) : surface.center.clone();
    return part.mesh.localToWorld(local);
  }
  /** Proximal-to-distal world-space samples. Each returned point is owned by the caller. */
  getCentreline(id: StructureId): Vector3[] {
    const part = this.model?.parts.get(id);
    if (!part || !this.model) return [];
    const points = part.entry.kind === "mesh" ? this.model.displayAnatomy.centreline(id) : part.line?.length ? part.line : [part.surface.center];
    return points.map(p => part.mesh.localToWorld(p.clone()));
  }
  /** Called before each render, with RAF time in milliseconds. Unsubscribe to return to on-demand drawing. */
  onFrame(callback: (timeMs: number) => void) {
    this.callbacks.add(callback); this.invalidate(); return () => { this.callbacks.delete(callback); };
  }
  /** For scripted flights, animate camera.position and controls.target together in onFrame. */
  get camera() { return this.rig.camera; }
  get controls() { return this.rig.controls; }
  dispose() {
    this.disposed = true; cancelAnimationFrame(this.frame); this.events.abort();
    this.density?.removeEventListener("change", this.watchDensity);
    this.observer.disconnect(); this.rig.dispose(); this.labels?.dispose(); this.callbacks.clear(); this.projected.clear(); this.overlayPicks.clear();
    this.warmVariants.forEach(mat => mat.dispose()); this.model?.dispose(); this.environment?.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss();
  }
}
