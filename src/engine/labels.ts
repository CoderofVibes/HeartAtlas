import type { PerspectiveCamera, Ray, Vector3 } from "three";
import { Ray as SceneRay, Vector3 as ScratchVector } from "three";
import { HeartModel, majorIds, type Part } from "./model";

interface Label {
  part: Part;
  text: HTMLSpanElement;
  line: HTMLSpanElement;
  width: number;
  hit?: Vector3;
  visible?: boolean;
}

/** Layout uses cached viewport dimensions. During camera motion only transforms are written. */
export class Labels {
  private point = new ScratchVector();
  private projection = new ScratchVector();
  private ray = new SceneRay();
  private entries: Label[] = [];
  constructor(host: HTMLElement, model: HeartModel) {
    for (const part of model.parts.values()) {
      if (!part.pin && !majorIds.has(part.entry.id)) continue;
      const text = document.createElement("span"), line = document.createElement("span");
      text.className = part.pin ? "scene-label pin-label" : "scene-label";
      line.className = "label-leader";
      text.textContent = part.entry.name;
      text.title = part.entry.name;
      const width = Math.min(156, 18 + part.entry.name.length * 6.5);
      text.style.width = width + "px";
      host.append(line, text);
      this.entries.push({ part, text, line, width });
    }
  }
  update(camera: PerspectiveCamera, w: number, h: number, enabled: boolean, selected: string | null, hovered: string | null,
    clipped: (part: Part, point: Vector3) => boolean, occluded: (ray: Ray, max: number, part: Part) => boolean,
    refresh: boolean, displace?: (local: Vector3, id: string) => Vector3) {
    const occupied: { x: number; y: number; w: number }[] = [];
    // Favor the selected pin in a cluster of adjacent labels.
    const entries = [...this.entries].sort((a, b) => Number(b.part.entry.id === selected) - Number(a.part.entry.id === selected));
    for (const entry of entries) {
      const {part, text, line, width} = entry;
      let labelTransform = "translate(-9999px,-9999px)", lineTransform = labelTransform;
      if (part.group.visible && (enabled || (part.pin && (part.entry.id === selected || part.entry.id === hovered)))) {
        if (refresh || entry.visible === undefined) {
          const surface = part.posedSurface ?? part.surface;
          const facing = part.mesh.worldToLocal(this.point.copy(camera.position)).sub(surface.center).normalize();
          entry.hit = part.pin ? (entry.hit ??= new ScratchVector()).copy(part.pin).add(surface.center).sub(part.surface.center)
            : surface.hit(this.ray.set(surface.center, facing), true);
          entry.visible = false;
          if (entry.hit) {
            const rest = part.mesh.localToWorld(this.point.copy(entry.hit));
            const ray = this.ray.set(camera.position, this.projection.subVectors(rest,camera.position).normalize());
            entry.visible = !occluded(ray, rest.distanceTo(camera.position) - 0.003, part);
          }
        }
        const hit = entry.visible && entry.hit;
        if (hit) {
          const local = this.point.copy(hit);
          const point = part.mesh.localToWorld(displace ? displace(local,part.entry.id) : local);
          const proj = this.projection.copy(point).project(camera);
          if (Math.abs(proj.x) < 1 && Math.abs(proj.y) < 1 && Math.abs(proj.z) < 1 && !clipped(part, point)) {
            const x = (proj.x + 1) * w / 2, y = (1 - proj.y) * h / 2;
            place: for (const side of [proj.x > 0 ? 1 : -1, proj.x > 0 ? -1 : 1]) {
              const elbow = x + side * 18, left = elbow - (side < 0 ? width : 0);
              if (left < 6 || left + width > w - 6) continue;
              for (const dy of [-12, 12, -34, 34]) {
                const top = y + dy - 10;
                if (top < 49 || top > h - 88 || occupied.some(r => Math.abs(top - r.y) < 24 && left < r.x + r.w + 4 && left + width + 4 > r.x)) continue;
                occupied.push({ x: left, y: top, w: width });
                labelTransform = `translate3d(${left}px,${top}px,0)`;
                lineTransform = `translate3d(${x}px,${y}px,0) rotate(${Math.atan2(dy, side * 18)}rad) scaleX(${Math.hypot(18, dy)})`;
                break place;
              }
            }
          }
        }
      }
      text.style.transform = labelTransform; line.style.transform = lineTransform;
    }
  }
  dispose() { this.entries.forEach(({ line, text }) => { line.remove(); text.remove(); }); }
}
