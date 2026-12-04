import { Box3, MathUtils, Triangle, type Vector3 } from "three";
import type { HeartModel, Part } from "./model";
import { vec, type Anatomy, type Surface } from "./geometry";

export const chamberIds = ["left_ventricle", "right_ventricle", "left_cardiac_atrium", "right_cardiac_atrium"];
const cell = 0.002;
const padding = 0.024;

export function attachment(distance: number, outer: number) {
  return 1 - MathUtils.smoothstep(distance, 0.003, outer);
}

/** Unsigned surface distance in atlas metres. Seed lattice nodes with exact triangle
 * projections, then sweep the closest surface samples into the surrounding volume.
 * Interpolation keeps attachment continuous across cell boundaries and open rims. */
export class ContactField {
  private readonly origin: Vector3;
  private readonly nx: number;
  private readonly ny: number;
  private readonly nz: number;
  private readonly distances: Float32Array;
  private readonly face: Int32Array;
  private bins?: Map<number,number[]>;
  private readonly triangle = new Triangle();
  private readonly projected = vec();

  constructor(private readonly surface: Pick<Surface, "bounds" | "points" | "indices">) {
    const box = surface.bounds.clone().expandByScalar(padding);
    this.origin = box.min.divideScalar(cell).floor().multiplyScalar(cell);
    const dims = box.max.sub(this.origin).divideScalar(cell).ceil().addScalar(1);
    const { x: nx, y: ny, z: nz } = dims;
    this.nx = nx; this.ny = ny; this.nz = nz;
    const count = nx * ny * nz, stride = nx * ny;
    const d = new Float32Array(count).fill(Infinity);
    const px = new Float32Array(count), py = new Float32Array(count), pz = new Float32Array(count);
    this.face = new Int32Array(count);
    const zero = vec(), last = dims.clone().addScalar(-1);
    const p = vec(), q = this.projected, tri = this.triangle, range = new Box3();
    for (let f = 0; f < surface.indices.length; f += 3) {
      this.setTriangle(f);
      range.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
      const lo = range.min.sub(this.origin).divideScalar(cell).floor();
      const hi = range.max.sub(this.origin).divideScalar(cell).ceil();
      lo.max(zero); hi.min(last);
      for (let z = lo.z; z <= hi.z; z++) for (let y = lo.y; y <= hi.y; y++) for (let x = lo.x; x <= hi.x; x++) {
        const i = x + nx*y + stride*z;
        p.set(x,y,z).multiplyScalar(cell).add(this.origin);
        tri.closestPointToPoint(p,q);
        const ds = p.distanceToSquared(q);
        if (ds < d[i]) { d[i] = ds; px[i] = q.x; py[i] = q.y; pz[i] = q.z; this.face[i] = f; }
      }
    }
    const visit = (i: number, j: number) => {
      if (!Number.isFinite(d[j])) return;
      const ds = (p.x-px[j])**2 + (p.y-py[j])**2 + (p.z-pz[j])**2;
      if (ds < d[i]) { d[i] = ds; px[i] = px[j]; py[i] = py[j]; pz[i] = pz[j]; this.face[i] = this.face[j]; }
    };
    for (const step of [1,-1]) {
      for (let k = 0; k < count; k++) {
        const i = step > 0 ? k : count-1-k, x = i%nx, y = Math.floor(i/nx)%ny, z = Math.floor(i/stride);
        p.set(x,y,z).multiplyScalar(cell).add(this.origin);
        if (step > 0 ? x > 0 : x+1 < nx) visit(i,i-step);
        if (step > 0 ? y > 0 : y+1 < ny) visit(i,i-step*nx);
        if (step > 0 ? z > 0 : z+1 < nz) visit(i,i-step*stride);
      }
    }
    this.distances = d;
    for (let i = 0; i < count; i++) d[i] = Math.sqrt(d[i]);
  }

  private setTriangle(f: number) {
    const { points, indices } = this.surface;
    this.triangle.set(points[indices[f]], points[indices[f+1]], points[indices[f+2]]);
  }

  distanceTo(p: Vector3, refineAt?: number) {
    const x = (p.x-this.origin.x)/cell, y = (p.y-this.origin.y)/cell, z = (p.z-this.origin.z)/cell;
    const ix = MathUtils.clamp(Math.floor(x),0,this.nx-2), iy = MathUtils.clamp(Math.floor(y),0,this.ny-2);
    const iz = MathUtils.clamp(Math.floor(z),0,this.nz-2), stride = this.nx*this.ny;
    const i = ix+iy*this.nx+iz*stride, d = this.distances;
    const a = x-ix, b = y-iy, c = z-iz;
    if (a >= 0 && a <= 1 && b >= 0 && b <= 1 && c >= 0 && c <= 1) {
      const bottom = (1-b)*((1-a)*d[i]+a*d[i+1]) + b*((1-a)*d[i+this.nx]+a*d[i+this.nx+1]);
      const j = i+stride;
      const top = (1-b)*((1-a)*d[j]+a*d[j+1]) + b*((1-a)*d[j+this.nx]+a*d[j+this.nx+1]);
      const distance = (1-c)*bottom+c*top;
      if (refineAt === undefined || Math.abs(distance-refineAt) > cell) return distance;
    }
    if (refineAt !== undefined) return this.nearCutoff(p,refineAt + cell);
    // Outside the padded grid use the triangles recorded at
    // the eight surrounding nodes. No tree traversal or inside/outside assumption.
    let best = Infinity;
    for (let k = 0; k < 8; k++) {
      this.setTriangle(this.face[i+(k&1)+((k>>1)&1)*this.nx+(k>>2)*stride]);
      this.triangle.closestPointToPoint(p,this.projected);
      best = Math.min(best,p.distanceToSquared(this.projected));
    }
    return Math.sqrt(best);
  }

  // Resolve the cutoff against triangles in local 8 mm bricks. This keeps a
  // source's strict zero boundary even on very thin or sparsely sampled walls.
  private nearCutoff(p: Vector3, cutoff: number) {
    const brick = 4*cell;
    const key = (x: number,y: number,z: number) => x+this.nx*(y+this.ny*z);
    if (!this.bins) {
      this.bins = new Map();
      const box = new Box3();
      for (let f=0; f<this.surface.indices.length; f+=3) {
        this.setTriangle(f);
        const tri = this.triangle;
        box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
        const lo = box.min.sub(this.origin).divideScalar(brick).floor(), hi = box.max.sub(this.origin).divideScalar(brick).floor();
        for (let z=lo.z; z<=hi.z; z++) for (let y=lo.y; y<=hi.y; y++) for (let x=lo.x; x<=hi.x; x++) {
          const b = key(x,y,z), bin = this.bins.get(b);
          if (bin) bin.push(f); else this.bins.set(b,[f]);
        }
      }
    }
    const x = (p.x-this.origin.x)/brick, y = (p.y-this.origin.y)/brick, z = (p.z-this.origin.z)/brick;
    const r = cutoff/brick;
    let best = cutoff**2;
    for (let k=Math.floor(z-r); k<=z+r; k++) for (let j=Math.floor(y-r); j<=y+r; j++) for (let i=Math.floor(x-r); i<=x+r; i++) {
      const dx = Math.max(i-x,0,x-i-1), dy = Math.max(j-y,0,y-j-1), dz = Math.max(k-z,0,z-k-1);
      if ((dx*dx+dy*dy+dz*dz)*brick*brick >= best) continue;
      const bin = this.bins.get(key(i,j,k));
      if (!bin) continue;
      for (const f of bin) {
        this.setTriangle(f);
        this.triangle.closestPointToPoint(p,this.projected);
        best = Math.min(best,p.distanceToSquared(this.projected));
      }
    }
    return Math.sqrt(best);
  }
}

const fields = new WeakMap<Surface, ContactField>();
export function surfaceField(surface: Surface) {
  let field = fields.get(surface);
  if (!field) { field = new ContactField(surface); fields.set(surface, field); }
  return field;
}

const selections = new WeakMap<Anatomy, Map<string, {distanceTo(p: Vector3, limit?: number): number}>>();
export function contactField(anatomy: Anatomy, ids: readonly string[]) {
  let cached = selections.get(anatomy);
  if (!cached) selections.set(anatomy, cached = new Map());
  const key = [...ids].sort().join(",");
  let field = cached.get(key);
  if (!field) {
    const parts = ids.map(id => anatomy.parts[id]);
    const grids = parts.map(surfaceField);
    field = { distanceTo(p, limit = Infinity) {
      let distance = limit;
      for (let i=0; i<parts.length; i++) if (parts[i].bounds.distanceToPoint(p) < distance)
        distance = Math.min(distance, grids[i].distanceTo(p));
      return distance;
    } };
    cached.set(key, field);
  }
  return field;
}

// A cropped field for the stationary neighbours of a vessel or valve. The crop
// avoids building a separate whole-heart grid for each local lesion.
const neighbours = new WeakMap<Part, ContactField>();
const wallContacts = new WeakMap<Part, ContactField>();
export function neighbourField(model: HeartModel, target: Part, vesselJunctions?: ReadonlySet<string>) {
  const grids = vesselJunctions ? wallContacts : neighbours;
  let field = grids.get(target);
  if (field) return field;
  const bounds = target.surface.bounds, crop = bounds.clone().expandByScalar(padding);
  const points: Vector3[] = [], indices: number[] = [], box = new Box3();
  for (const part of model.parts.values()) {
    if (vesselJunctions && !vesselJunctions.has(part.entry.id) &&
      (part.entry.kind !== "mesh" || part.entry.category.endsWith("artery") || part.entry.category.endsWith("vein"))) continue;
    if (part === target || !crop.intersectsBox(part.surface.bounds)) continue;
    const surface = part.surface, offset = points.length;
    for (const p of surface.points) points.push(p);
    for (let f=0; f<surface.indices.length; f+=3) {
      const a = surface.indices[f], b = surface.indices[f+1], c = surface.indices[f+2];
      box.makeEmpty().expandByPoint(surface.points[a]).expandByPoint(surface.points[b]).expandByPoint(surface.points[c]);
      if (box.intersectsBox(crop)) indices.push(a+offset,b+offset,c+offset);
    }
  }
  field = new ContactField({bounds,points,indices});
  grids.set(target,field);
  return field;
}
