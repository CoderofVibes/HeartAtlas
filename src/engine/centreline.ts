import { Box3, MathUtils, Vector3 } from "three";
import { vec } from "./geometry";

/** An atlas-space line segment, with its proximal arc length in metres. */
export class Segment {
  readonly delta: Vector3;
  readonly length: number;
  constructor(readonly start: Vector3, readonly end: Vector3, readonly offset: number) {
    this.delta = end.clone().sub(start);
    this.length = this.delta.length();
  }
  project(p: Vector3) {
    const d = this.delta, a = this.start;
    if (!this.length) return 0;
    const projection = (p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z;
    return MathUtils.clamp(projection / (this.length ** 2), 0, 1);
  }
  distanceSq(p: Vector3, t: number) {
    const d = this.delta, a = this.start;
    const x = p.x - a.x - t * d.x, y = p.y - a.y - t * d.y, z = p.z - a.z - t * d.z;
    return x * x + y * y + z * z;
  }
}
export function segments(points: Vector3[]) {
  const result: Segment[] = [];
  let offset = 0;
  for (let i = 1; i < points.length; i++) {
    const s = new Segment(points[i - 1], points[i], offset);
    if (s.length) result.push(s);
    offset += s.length;
  }
  return result;
}
export function nearestOnLine(line: Segment[], p: Vector3, out = vec()) {
  let best = Infinity, fraction = 0, segment = line[0];
  for (const s of line) {
    const t = s.project(p), d = s.distanceSq(p, t);
    if (d < best) { best = d; fraction = t; segment = s; }
  }
  return { point: out.copy(segment.start).addScaledVector(segment.delta, fraction), distance: Math.sqrt(best),
    along: segment.offset + fraction * segment.length };
}

/** Insert each expanded segment box into grid cells. A query visits just its own cell. */
export function distanceField(line: Segment[], radius: number) {
  const bounds = new Box3();
  for (const s of line) { bounds.expandByPoint(s.start); bounds.expandByPoint(s.end); }
  bounds.expandByScalar(radius);
  const dims = bounds.getSize(vec()).divideScalar(radius).floor().addScalar(1);
  const grid = new Map<number, Segment[]>();
  const index = (x: number, y: number, z: number) => x + dims.x * (y + dims.y * z);
  for (const s of line) {
    const min = s.start.clone().min(s.end).addScalar(-radius).sub(bounds.min).divideScalar(radius).floor();
    const max = s.start.clone().max(s.end).addScalar(radius).sub(bounds.min).divideScalar(radius).floor();
    for (let z = min.z; z <= max.z; z++) for (let y = min.y; y <= max.y; y++) for (let x = min.x; x <= max.x; x++) {
      const key = index(x, y, z), cell = grid.get(key);
      if (cell) cell.push(s); else grid.set(key, [s]);
    }
  }
  return (p: Vector3) => {
    if (!bounds.containsPoint(p)) return radius;
    const x = Math.floor((p.x - bounds.min.x) / radius), y = Math.floor((p.y - bounds.min.y) / radius);
    const key = index(x, y, Math.floor((p.z - bounds.min.z) / radius));
    let best = radius * radius;
    const cell = grid.get(key);
    if (cell) for (const s of cell) best = Math.min(best, s.distanceSq(p, s.project(p)));
    return Math.sqrt(best);
  };
}
