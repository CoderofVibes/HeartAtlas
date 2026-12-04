import { Box3, MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { vec } from "./geometry";

export const VIEWS = ["anterior", "posterior", "left", "right", "superior", "inferior"] as const;
export type View = typeof VIEWS[number];
const directions: Record<View, Vector3> = {
  anterior: vec(0, 0, 1), posterior: vec(0, 0, -1), left: vec(1), right: vec(-1),
  superior: vec(0, 1, 0.0001), inferior: vec(0, -1, 0.0001),
};

export class CameraRig {
  readonly camera = new PerspectiveCamera(34, 1, 0.008, 80);
  readonly controls: OrbitControls;
  private lastFit?: { box: Box3; view?: View | Vector3; focusRadius?: number };
  private userAdjusted = false;
  private userMove = () => { this.userAdjusted = true; this.interrupt(); };
  private gesture = false;
  private start = () => { this.gesture = true; this.interrupt(); };
  private end = () => { this.gesture = false; };
  private change = () => {
    if (this.gesture) { this.userMove(); this.gesture = false; }
    this.invalidate();
  };
  private animation?: (time: number) => boolean;
  private readonly motion = matchMedia("(prefers-reduced-motion: reduce)");
  constructor(canvas: HTMLCanvasElement, private invalidate: () => void) {
    this.camera.position.set(0, 0, 5);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.minDistance = 0.18;
    this.controls.maxDistance = 24;
    this.controls.enableDamping = !this.motion.matches;
    this.controls.dampingFactor = 0.12;
    this.controls.addEventListener("change", this.change);
    this.controls.addEventListener("start", this.start);
    this.controls.addEventListener("end", this.end);
    this.motion.addEventListener("change", this.motionChange);
  }
  private motionChange = () => {
    this.controls.enableDamping = !this.motion.matches;
    if (this.motion.matches && this.animation) this.animation(Infinity);
    this.interrupt();
    this.invalidate();
  };
  interrupt = () => { this.animation = undefined; };
  hold() {
    this.userMove();
    const { camera, controls } = this;
    const eye = camera.position.clone(), target = controls.target.clone();
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(eye); controls.target.copy(target); controls.update();
    controls.enableDamping = !this.motion.matches;
    controls.enabled = false;
    camera.updateMatrixWorld();
  }
  get reducedMotion() { return this.motion.matches; }
  get animating() { return !!this.animation; }
  orientation(): View | "free" {
    const direction = this.camera.position.clone().sub(this.controls.target).normalize();
    return VIEWS.find(view => direction.dot(directions[view]) > 0.99995) ?? "free";
  }
  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.lastFit && (this.animating || !this.userAdjusted)) {
      const { box, view, focusRadius } = this.lastFit;
      this.fit(box, view, !this.animating, focusRadius);
    }
  }
  fit(box: Box3, view?: View | Vector3, instant = false, focusRadius?: number) {
    if (!this.controls.enabled) return;
    // The camera's viewport is the space between the panels. Project all eight corners
    // into its basis and reserve a margin inside that viewport for the floating tools.
    const { camera, controls } = this;
    const from = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const dir = view ? (typeof view === "string" ? directions[view] : view).clone().normalize() : camera.position.clone().sub(controls.target).normalize();
    const right = vec().crossVectors(camera.up, dir).normalize(), up = vec().crossVectors(dir, right);
    const target = box.getCenter(vec()), tan = Math.tan(MathUtils.degToRad(camera.fov / 2));
    let distance = 0.56;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const d = vec(x, y, z).sub(target);
      const width = Math.abs(d.dot(right)) / (tan * camera.aspect * 0.83);
      const height = Math.abs(d.dot(up)) / (tan * 0.77);
      distance = Math.max(distance, d.dot(dir) + Math.max(width, height));
    }
    if (focusRadius !== undefined) {
      const halfAngle = Math.atan(0.45 * tan * Math.min(1, camera.aspect));
      distance = focusRadius / Math.sin(halfAngle);
    }
    this.lastFit = { box: box.clone(), view, focusRadius };
    this.userAdjusted = false;
    const to = new Spherical().setFromVector3(dir.multiplyScalar(Math.min(distance, controls.maxDistance)));
    const startTarget = controls.target.clone(), start = performance.now();
    const deltaTheta = Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
    const move = (time: number) => {
      const t = MathUtils.clamp((time - start) / 600, 0, 1), ease = t * t * (3 - 2 * t);
      controls.target.lerpVectors(startTarget, target, ease);
      const pose = new Spherical(MathUtils.lerp(from.radius, to.radius, ease),
        MathUtils.lerp(from.phi, to.phi, ease), from.theta + deltaTheta * ease);
      camera.position.setFromSpherical(pose).add(controls.target);
      camera.lookAt(controls.target);
      return t < 1;
    };
    // Consume outstanding orbit momentum before taking ownership of the camera.
    controls.enableDamping = false; controls.update(); controls.enableDamping = !this.motion.matches;
    if (instant || this.motion.matches) { move(Infinity); this.animation = undefined; }
    else this.animation = move;
    this.invalidate();
  }
  tick(time: number) {
    if (!this.controls.enabled) return false;
    if (this.animation && !this.animation(time)) this.animation = undefined;
    return this.controls.update() || !!this.animation;
  }
  key(key: string, shift: boolean) {
    if (!this.controls.enabled) return false;
    const c = this.controls;
    const steps: Record<string, () => void> = {
      ArrowLeft: () => shift ? c.pan(24, 0) : c.rotateLeft(0.16),
      ArrowRight: () => shift ? c.pan(-24, 0) : c.rotateLeft(-0.16),
      ArrowUp: () => shift ? c.pan(0, 24) : c.rotateUp(0.16),
      ArrowDown: () => shift ? c.pan(0, -24) : c.rotateUp(-0.16),
      "+": () => c.dollyIn(0.84), "=": () => c.dollyIn(0.84), "-": () => c.dollyOut(0.84),
    };
    if (!Object.hasOwn(steps, key)) return false;
    this.userMove();
    // Public orbit methods respect damping. Apply the discrete keyboard step immediately.
    c.enableDamping = false; steps[key](); c.enableDamping = !this.motion.matches;
    this.invalidate();
    return true;
  }
  dispose() {
    this.motion.removeEventListener("change", this.motionChange);
    this.controls.dispose();
  }
}
