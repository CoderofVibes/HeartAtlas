import { Box3, type BufferAttribute, BufferGeometry, Plane, Ray, Triangle, Vector3 } from "three";
import type { Anchor } from "../data/types";

export type Surfaces = Record<string, Surface>;
export const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const mix = (a: Vector3, b: Vector3, t: number) => a.clone().lerp(b, t);
export function mean(points: Vector3[]) {
  return points.reduce((sum, p) => sum.add(p), vec()).divideScalar(points.length);
}

interface Branch {
  bounds: Box3;
  faces?: number[];
  children?: [Branch, Branch];
}

/** Static triangle index shared by surface projection, ray picking and label occlusion. All units are metres. */
export class Surface {
  readonly points: Vector3[];
  readonly center: Vector3;
  readonly bounds: Box3;
  readonly indices: number[];
  private readonly root: Branch;

  constructor(geometry: BufferGeometry, rest?: Surface, offsets?: BufferAttribute) {
    const pos = geometry.getAttribute("position");
    this.points = Array.from({ length: pos.count }, (_, i) => vec().fromBufferAttribute(pos, i));
    if (rest && offsets) {
      const d = vec();
      this.points.forEach((p,i) => p.add(d.fromBufferAttribute(offsets,i)));
      this.indices = rest.indices;
      const refit = (node: Branch): Branch => {
        const bounds = new Box3();
        if (node.children) {
          const children: [Branch,Branch] = [refit(node.children[0]),refit(node.children[1])];
          return { children, bounds: bounds.copy(children[0].bounds).union(children[1].bounds) };
        }
        for (const f of node.faces!) for (let k=0; k<3; k++) bounds.expandByPoint(this.points[this.indices[f+k]]);
        return { bounds, faces: node.faces };
      };
      this.root = refit(rest.root);
      this.bounds = this.root.bounds;
      const triangle = new Triangle(), midpoint = vec();
      this.center = vec();
      let area = 0;
      for (let f=0; f<this.indices.length; f+=3) {
        this.triangle(f,triangle);
        const weight = triangle.getArea();
        this.center.addScaledVector(triangle.getMidpoint(midpoint),weight);
        area += weight;
      }
      this.center.divideScalar(area);
      return;
    }
    this.indices = geometry.index ? Array.from(geometry.index.array) : this.points.map((_, i) => i);
    const faces = Array.from({ length: this.indices.length / 3 }, (_, i) => i * 3);
    const centers: Vector3[] = [];
    const tri = new Triangle();
    let area = 0;
    this.center = vec();
    for (const f of faces) {
      this.triangle(f, tri);
      const weight = tri.getArea();
      centers[f / 3] = tri.getMidpoint(vec());
      this.center.addScaledVector(centers[f / 3], weight);
      area += weight;
    }
    this.center.divideScalar(area);
    const build = (items: number[]): Branch => {
      const bounds = new Box3();
      for (const f of items) {
        for (let j = 0; j < 3; j++) bounds.expandByPoint(this.points[this.indices[f + j]]);
      }
      if (items.length <= 24) return { bounds, faces: items };
      const size = bounds.getSize(vec());
      const axis = size.x > size.y && size.x > size.z ? "x" : size.y > size.z ? "y" : "z";
      items.sort((a, b) => centers[a / 3][axis] - centers[b / 3][axis]);
      const mid = items.length >> 1;
      return { bounds, children: [build(items.slice(0, mid)), build(items.slice(mid))] };
    };
    this.root = build(faces);
    this.bounds = this.root.bounds;
  }

  private triangle(f: number, out: Triangle) {
    return out.set(this.points[this.indices[f]], this.points[this.indices[f + 1]], this.points[this.indices[f + 2]]);
  }

  nearest(point: Vector3): Vector3 {
    const result = vec(), test = vec(), tri = new Triangle();
    let best = Infinity;
    const visit = (branch: Branch) => {
      if (branch.bounds.distanceToPoint(point) ** 2 >= best) return;
      if (branch.children) {
        const [a, b] = branch.children;
        const first = a.bounds.distanceToPoint(point) < b.bounds.distanceToPoint(point);
        visit(first ? a : b);
        visit(first ? b : a);
      } else for (const f of branch.faces!) {
        this.triangle(f, tri).closestPointToPoint(point, test);
        const distance = test.distanceToSquared(point);
        if (distance < best) { best = distance; result.copy(test); }
      }
    };
    visit(this.root);
    return result;
  }

  hit(ray: Ray, outermost = false, accept?: (p: Vector3) => boolean): Vector3 | undefined {
    const test = vec(), tri = new Triangle();
    let best = outermost ? -Infinity : Infinity;
    let result: Vector3 | undefined;
    const visit = (branch: Branch) => {
      if (!ray.intersectsBox(branch.bounds)) return;
      if (branch.children) { branch.children.forEach(visit); return; }
      for (const f of branch.faces!) {
        this.triangle(f, tri);
        if (!ray.intersectTriangle(tri.a, tri.b, tri.c, false, test) || (accept && !accept(test))) continue;
        const d = test.distanceToSquared(ray.origin);
        if (outermost ? d > best : d < best) { best = d; (result ??= vec()).copy(test); }
      }
    };
    visit(this.root);
    return result;
  }

  farthest(from: Vector3) {
    return this.points.reduce((best, p) => p.distanceToSquared(from) > best.distanceToSquared(from) ? p : best).clone();
  }
}

/** Equal-length interpolation, including both endpoints. */
export function along(points: Vector3[], t: number): Vector3 {
  const lengths = points.slice(1).map((p, i) => p.distanceTo(points[i]));
  let distance = Math.max(0, Math.min(1, t)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (lengths[i] > 0 && distance <= lengths[i]) return mix(points[i], points[i + 1], distance / lengths[i]);
    distance -= lengths[i];
  }
  return points[points.length - 1].clone();
}

// Average successive surface rings. A mesh-distance coordinate follows the arch and curved
// coronary vessels even when their distal segments double back along a Cartesian axis.
function vesselLine(surface: Surface): Vector3[] {
  const unique = new Map<string, number>();
  const points: Vector3[] = [];
  const ids = surface.points.map(p => {
    const key = p.toArray().map(n => Math.round(n * 1e6)).join(",");
    let id = unique.get(key);
    if (id === undefined) { id = points.length; points.push(p); unique.set(key, id); }
    return id;
  });
  const edges = points.map(() => new Set<number>());
  const indices = surface.indices.map(i => ids[i]);
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j], b = indices[i + (j + 1) % 3];
      edges[a].add(b); edges[b].add(a);
    }
  }
  // Queue relaxation computes shortest distances along the triangle edges.
  const distances = (start: number) => {
    const d = points.map(() => Infinity), queued = new Set([start]), queue = [start];
    d[start] = 0;
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head];
      queued.delete(i);
      for (const j of edges[i]) {
        const next = d[i] + points[i].distanceTo(points[j]);
        if (next >= d[j]) continue;
        d[j] = next;
        if (!queued.has(j)) { queued.add(j); queue.push(j); }
      }
    }
    return d;
  };
  const far = (d: number[]) => d.reduce((best, n, i) => Number.isFinite(n) && (!Number.isFinite(d[best]) || n > d[best]) ? i : best, 0);
  // Some vessels have detached flecks. Start on the largest welded component of the tube.
  const seen = new Set<number>();
  let largest: number[] = [];
  for (let i = 0; i < points.length; i++) {
    if (seen.has(i)) continue;
    const component = [i];
    seen.add(i);
    for (let j = 0; j < component.length; j++) for (const k of edges[component[j]]) {
      if (!seen.has(k)) { seen.add(k); component.push(k); }
    }
    if (component.length > largest.length) largest = component;
  }
  const start = far(distances(largest[0])), forward = distances(start), end = far(forward), back = distances(end);
  const bins = Array.from({ length: 24 }, () => [] as Vector3[]);
  // A hollow vessel can join its inner and outer skins only at one rim. In that case
  // the two geodesic tips double back to the same physical end. Slice along its span.
  const span = surface.bounds.getSize(vec()).length();
  if (points[start].distanceTo(points[end]) < span * 0.5) {
    const a = surface.farthest(surface.center), b = surface.farthest(a);
    const axis = b.clone().sub(a).normalize();
    const projections = points.map(p => p.dot(axis));
    const lo = Math.min(...projections), hi = Math.max(...projections);
    points.forEach((p, i) => bins[Math.min(23, Math.floor((projections[i] - lo) / (hi - lo) * 24))].push(p));
    return bins.filter(bin => bin.length).map(mean);
  }
  points.forEach((p, i) => {
    if (Number.isFinite(forward[i])) {
      const t = (forward[i] - back[i]) / (2 * forward[end]) + 0.5;
      bins[Math.min(23, Math.max(0, Math.floor(t * 24)))].push(p);
    }
  });
  return bins.filter(bin => bin.length).map(mean);
}

/** Perimeter-weighted transverse sections of a short, broad vessel. Geodesic
 * bins alone can zigzag around its hollow skins, especially at an oblique rim. */
function transverseLine(surface: Surface, guide: Vector3[]) {
  const axis = mean(guide.slice(-5)).sub(mean(guide.slice(0,5))).normalize();
  const height = surface.points.map(p => p.dot(axis));
  const lo = Math.min(...height), hi = Math.max(...height);
  const line: Vector3[] = [], ends = [vec(),vec()];
  for (let i=0; i<24; i++) {
    const level = lo+(hi-lo)*(i+0.5)/24, center = vec();
    let mass = 0;
    for (let f=0; f<surface.indices.length; f+=3) {
      let hits = 0;
      for (let k=0; k<3; k++) {
        const a = surface.indices[f+k], b = surface.indices[f+(k+1)%3];
        if ((height[a]<level) !== (height[b]<level))
          ends[hits++].lerpVectors(surface.points[a],surface.points[b],(level-height[a])/(height[b]-height[a]));
      }
      if (hits===2) {
        const length = ends[0].distanceTo(ends[1]);
        center.addScaledVector(ends[0],length/2).addScaledVector(ends[1],length/2);
        mass += length;
      }
    }
    if (mass) line.push(center.divideScalar(mass));
  }
  return line.map((p,i) => i===0 || i+1===line.length ? p : p.clone().multiplyScalar(0.5).addScaledVector(line[i-1],0.25).addScaledVector(line[i+1],0.25));
}

const origins: Record<string, string> = {
  aortic_arch: "ascending_aorta", descending_aorta_a: "aortic_arch",
  brachiocephalic_artery_a: "aortic_arch", left_common_carotid_artery_a: "aortic_arch", left_subclavian_artery_a: "aortic_arch",
  pulmonary_artery_L: "pulmonary_trunk", pulmonary_artery_R: "pulmonary_trunk",
  right_coronary_artery: "ascending_aorta", left_coronary_artery: "ascending_aorta",
  left_anterior_descending_artery: "left_coronary_artery", left_circumflex_artery: "left_coronary_artery",
  diagonal_branch_of_left_anterior_descending_artery: "left_anterior_descending_artery",
  left_marginal_branch: "left_circumflex_artery", posterior_left_ventricular_branch: "right_coronary_artery",
  left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery: "right_coronary_artery",
  right_marginal_artery: "right_coronary_artery", coronary_sinus: "right_cardiac_atrium",
  great_cardiac_vein: "coronary_sinus", middle_cardiac_vein: "coronary_sinus", small_cardiac_vein: "coronary_sinus",
  posterior_vein_of_left_ventricle: "coronary_sinus", oblique_vein_of_left_atrium: "coronary_sinus",
  left_marginal_vein: "great_cardiac_vein", anterior_cardiac_vein: "right_cardiac_atrium",
};

export class Anatomy {
  readonly heart: Vector3;
  readonly apex: Vector3;
  private lines = new Map<string, Vector3[]>();
  constructor(readonly parts: Surfaces) {
    this.heart = mean(["right_cardiac_atrium", "left_cardiac_atrium", "right_ventricle", "left_ventricle"].map(id => parts[id].center));
    this.apex = parts.left_ventricle.farthest(parts.mitral_valve.center);
  }
  centreline(id: string) {
    const cached = this.lines.get(id);
    if (cached) return cached;
    const guide = vesselLine(this.parts[id]);
    const line = ["ascending_aorta","descending_aorta_a","pulmonary_artery_R"].includes(id) ? transverseLine(this.parts[id],guide) : guide;
    const parent = this.parts[origins[id]];
    const distance = (p: Vector3) => p.distanceToSquared(parent ? parent.nearest(p) : this.heart);
    if (distance(line[0]) > distance(line[line.length - 1])) line.reverse();
    this.lines.set(id, line);
    return line;
  }
  resolveAnchor({ structureId, t, dir }: Anchor): Vector3 {
    const surface = this.parts[structureId];
    if (t !== undefined) return along(this.centreline(structureId), t);
    if (!dir) return surface.center.clone();
    const direction = vec(...dir).normalize();
    return surface.hit(new Ray(surface.center, direction), true)
      ?? surface.nearest(surface.center.clone().addScaledVector(direction, surface.bounds.getSize(vec()).length()));
  }
}

export const PLANES = ["four-chamber", "short axis", "long axis", "coronal", "transverse", "sagittal"] as const;
export type CutPlane = typeof PLANES[number];
export function cutPlane(anatomy: Anatomy, name: CutPlane) {
  const mitral = anatomy.parts.mitral_valve.center, tricuspid = anatomy.parts.tricuspid_valve.center;
  const four = new Plane().setFromCoplanarPoints(anatomy.apex, mitral, tricuspid);
  const axis = anatomy.apex.clone().sub(mitral).normalize();
  switch (name) {
    case "four-chamber": return four;
    case "short axis": return new Plane().setFromNormalAndCoplanarPoint(axis, mix(anatomy.apex, mitral, 0.5));
    case "long axis": return new Plane().setFromNormalAndCoplanarPoint(vec().crossVectors(axis, four.normal).normalize(), mitral);
    case "coronal": return new Plane().setFromNormalAndCoplanarPoint(vec(0, 0, -1), anatomy.heart);
    case "transverse": return new Plane().setFromNormalAndCoplanarPoint(vec(0, -1, 0), anatomy.heart);
    case "sagittal": return new Plane().setFromNormalAndCoplanarPoint(vec(1), anatomy.heart);
  }
}
