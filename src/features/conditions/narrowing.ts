import { BufferAttribute, MathUtils, type Vector3 } from "three";
import { nearestOnLine, segments } from "../../engine/centreline";
import { vec, type Anatomy } from "../../engine/geometry";
import type { Part } from "../../engine/model";

// A point in a cross-section has one continuous axial coordinate, including
// the far wall of a broad tube where nearest-segment projections can jump.
function vesselCoordinates(anatomy: Anatomy, id: string) {
  const points = anatomy.centreline(id), line = segments(points);
  const axis = points.at(-1)!.clone().sub(points[0]).normalize();
  const heights = points.map(p => p.dot(axis));
  const monotone = heights.every((h,i) => i===0 || h>heights[i-1]);
  const length = line.at(-1)!.offset+line.at(-1)!.length;
  function sample(p: Vector3) {
    if (!monotone) return nearestOnLine(line,p);
    const h = p.dot(axis);
    let i = 0;
    while (i+2<points.length && heights[i+1]<h) i++;
    const t = MathUtils.clamp((h-heights[i])/(heights[i+1]-heights[i]),0,1);
    const point = points[i].clone().lerp(points[i+1],t);
    return {point, along:line[i].offset+t*line[i].length};
  }
  return {sample,line,length};
}

const cache = new WeakMap<Part, Map<number, BufferAttribute>>();

/** Unit-strength radial offsets with fixed rims. The condition pose applies the authored severity. */
export function narrowingOffsets(anatomy: Anatomy, part: Part, t: number) {
  let entries = cache.get(part);
  if (!entries) cache.set(part, entries = new Map());
  const cached = entries.get(t);
  if (cached) return cached;
  const { surface, entry } = part;
  const offsets = new Float32Array(surface.points.length * 3);
  if (entry.category === "valve") {
    const ventricle = entry.id === "mitral_valve" || entry.id === "aortic_valve" ? "left_ventricle" : "right_ventricle";
    const axis = surface.center.clone().sub(anatomy.parts[ventricle].center).normalize();
    const radial = surface.points.map(p => surface.center.clone().sub(p));
    for (const r of radial) r.addScaledVector(axis, -axis.dot(r));
    // Measure the rim separately in each angular sector of the asymmetric annulus.
    const x = vec(1).cross(axis).normalize(), y = axis.clone().cross(x);
    const sectors = 32;
    const angle = radial.map(r => (Math.atan2(r.dot(y), r.dot(x)) / (2*Math.PI) + 1) % 1 * sectors);
    const rim = new Float64Array(sectors);
    radial.forEach((r, i) => {
      const sector = Math.floor(angle[i]);
      rim[sector] = Math.max(rim[sector], r.length());
    });
    radial.forEach((r, i) => {
      const sector = Math.floor(angle[i]), radius = rim[sector];
      const weight = radius ? 1 - MathUtils.smoothstep(r.length() / radius, 0.30, 0.73) : 0;
      r.multiplyScalar(0.35 * weight).toArray(offsets, i*3);
    });
  } else {
    const {line,sample,length} = vesselCoordinates(anatomy,entry.id);
    surface.points.forEach((p,i) => {
      const hit = sample(p), nearest = nearestOnLine(line,p);
      const edge = Math.min(nearest.along,length-nearest.along,hit.along,length-hit.along);
      const weight = (1 - MathUtils.smoothstep(Math.abs(hit.along - t * length), 0.002, 0.010))
        * MathUtils.smoothstep(edge, 0.002, 0.002 + Math.max(0.003,nearest.distance*1.4));
      // Leave one part per million for rounding the radial vector into a Float32 attribute.
      hit.point.sub(p).clampLength(0,nearest.distance*(1-1e-6)).multiplyScalar(weight).toArray(offsets, i*3);
    });
  }
  const attribute = new BufferAttribute(offsets, 3);
  entries.set(t, attribute);
  return attribute;
}

/** Widen in the transverse plane of the same curved centreline used for
 * narrowing. Overlapping landmark and vessel prescriptions use the larger gain. */
export function wideningField(anatomy: Anatomy, part: Part, lesions: {gain: number; t?: number}[]) {
  const {line,sample,length} = vesselCoordinates(anatomy,part.entry.id);
  return (p: Vector3,radial: Vector3) => {
    const hit = sample(p);
    let growth = 0;
    for (const {gain,t} of lesions) {
      const weight = t === undefined ? 1 : 1-MathUtils.smoothstep(Math.abs(hit.along-t*length),0,0.025);
      growth = Math.max(growth,gain*weight);
    }
    const nearest = nearestOnLine(line,p).along;
    const edge = Math.min(nearest,length-nearest,hit.along,length-hit.along);
    return radial.subVectors(p,hit.point).multiplyScalar(growth*MathUtils.smoothstep(edge,0.010,0.022));
  };
}
