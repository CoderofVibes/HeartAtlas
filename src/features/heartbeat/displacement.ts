import { MathUtils, type Vector3 } from "three";
import type { Vec3 } from "../../data/types";
import { CATALOG_BY_ID } from "../../data/catalog";
import { nearestOnLine, segments } from "../../engine/centreline";
import { type Anatomy, vec } from "../../engine/geometry";

import { attachment, chamberIds, contactField } from "../../engine/contact";

export interface Motion { atrial: number; ventricular: number; arterial: number; chaoticAtria?: number; chaoticVentricles?: number }
export const ENABLE_CARDIAC_MOTION = true;
// Smooth the endocardial normal signal in rest space. At a crease a raw vertex
// normal can flip across a micrometre-long edge. A shared field carries adjacent
// tissue with the inward-facing wall through the same thickening displacement.
function endocardialField(anatomy: Anatomy, groove: Vector3, axis: Vector3) {
  const cell = 0.004, origin = anatomy.parts.left_ventricle.bounds.min.clone().min(anatomy.parts.right_ventricle.bounds.min).addScalar(-cell);
  const extent = anatomy.parts.left_ventricle.bounds.max.clone().max(anatomy.parts.right_ventricle.bounds.max).sub(origin).divideScalar(cell).ceil().addScalar(2);
  const sum = new Float32Array(extent.x*extent.y*extent.z), mass = new Float32Array(sum.length);
  const cellPoint = vec(), radial = vec(), face = vec(), side = vec(), center = vec();
  const sample = (p: Vector3, contribution?: number, area = 0) => {
    cellPoint.subVectors(p,origin).divideScalar(cell);
    const x = Math.floor(cellPoint.x), y = Math.floor(cellPoint.y), z = Math.floor(cellPoint.z);
    if (x<0 || y<0 || z<0 || x+1>=extent.x || y+1>=extent.y || z+1>=extent.z) return 0;
    const a = cellPoint.x-x, b = cellPoint.y-y, c = cellPoint.z-z;
    let value = 0;
    for (let k=0; k<8; k++) {
      const i = x+(k&1)+extent.x*(y+((k>>1)&1)+extent.y*(z+(k>>2)));
      const w = (k&1 ? a : 1-a)*(k&2 ? b : 1-b)*(k&4 ? c : 1-c);
      if (contribution !== undefined) { sum[i] += w*area*contribution; mass[i] += w*area; }
      else value += w*sum[i];
    }
    return value;
  };
  for (const id of ["left_ventricle","right_ventricle"]) {
    const {points,indices} = anatomy.parts[id];
    for (let f=0; f<indices.length; f+=3) {
      const a = points[indices[f]], b = points[indices[f+1]], c = points[indices[f+2]];
      face.subVectors(b,a).cross(side.subVectors(c,a));
      const area = face.length();
      center.copy(a).add(b).add(c).divideScalar(3);
      radial.subVectors(center,groove);
      radial.addScaledVector(axis,-radial.dot(axis)).normalize();
      sample(center,Math.max(0,-face.normalize().dot(radial)),area);
    }
  }
  for (let i=0; i<sum.length; i++) if (mass[i]) sum[i] /= mass[i];
  return (p: Vector3) => sample(p);
}

export function motionAxes(anatomy: Anatomy) {
  const p = anatomy.parts, groove = p.mitral_valve.center.clone().lerp(p.tricuspid_valve.center, 0.5);
  const apex = anatomy.apex, atria = p.left_cardiac_atrium.center.clone().lerp(p.right_cardiac_atrium.center, 0.5);
  const axis = groove.clone().sub(apex), length = axis.length(), atrialAxis = atria.clone().sub(groove), atrialLength = atrialAxis.length();
  const contact = contactField(anatomy, chamberIds);
  const weight = (id: string, p: Vector3) => CATALOG_BY_ID[id]?.category === "chamber" ? 1 : attachment(contact.distanceTo(p, 0.020), 0.020);
  const roots = new Map(["ascending_aorta", "pulmonary_trunk"].map(id => [id, segments(anatomy.centreline(id))]));
  return { groove, apex, longAxis: axis.normalize(), length, atrialAxis: atrialAxis.normalize(), atrialLength,
    inner: endocardialField(anatomy,groove,axis), weight, roots };
}
export type Axes = ReturnType<typeof motionAxes>;
/** Radial dilation about each outflow's own centreline. Store this static term once. */
export function pulseOffset(p: Vector3, axes: Axes, id: string, out = vec()) {
  const line = axes.roots.get(CATALOG_BY_ID[id]?.anchor?.structureId ?? id);
  if (!line) return out.set(0,0,0);
  const hit = nearestOnLine(line,p,out);
  const weight = (1 - MathUtils.smoothstep(hit.distance, 0.009, 0.014)) * (1 - MathUtils.smoothstep(hit.along, 0.018, 0.034));
  return out.subVectors(p, hit.point).multiplyScalar(0.045 * weight);
}

/** Atlas metres. The GLSL below uses the same rest-space field for every animated surface. */
const delta = vec(), projection = vec(), radialV = vec(), radialA = vec(), rootPulse = vec();
export function displacePoint(p: Vector3, axes: Axes, phase: Motion, strength = 1, id = "left_ventricle", inner = axes.inner(p), weight = axes.weight(id,p)) {
  const { apex, groove, longAxis, atrialAxis, length, atrialLength } = axes;
  const d = delta.subVectors(p,groove), h = projection.subVectors(p,apex).dot(longAxis), u = d.dot(atrialAxis);
  const dv = p.distanceTo(projection.copy(apex).addScaledVector(longAxis,MathUtils.clamp(h,0,length)));
  const da = p.distanceTo(projection.copy(groove).addScaledVector(atrialAxis,MathUtils.clamp(u,0,atrialLength)));
  const atrium = MathUtils.smoothstep(dv-da,0.002,0.027);
  const wave = Math.sin((d.x*2.1+d.y+d.z*1.7)*140);
  const tissue = weight * strength;
  const v = tissue * (1-atrium) * phase.ventricular * MathUtils.lerp(1,wave,phase.chaoticVentricles ?? 0);
  const a = tissue * atrium * phase.atrial * MathUtils.lerp(1,wave,phase.chaoticAtria ?? 0);
  radialV.copy(d).addScaledVector(longAxis,-d.dot(longAxis)).clampLength(0,0.032);
  radialA.copy(d).addScaledVector(atrialAxis,-u).clampLength(0,0.029);
  const travel = MathUtils.clamp(h / length,0,1);
  const pulse = pulseOffset(p,axes,id,rootPulse);
  return p.addScaledVector(longAxis,-0.0065*travel*v)
    .addScaledVector(radialV,-(0.10+0.035*inner)*MathUtils.smoothstep(travel,0,0.25)*v)
    .addScaledVector(radialA,-0.075*a).addScaledVector(atrialAxis,-0.04*MathUtils.clamp(u,0,atrialLength)*a)
    .addScaledVector(pulse,weight*phase.arterial);
}

export function displace(position: Vec3, axes: Axes, phase: Motion, strength = 1, id = "left_ventricle", inner?: number): Vec3 {
  return displacePoint(vec(...position), axes, phase, strength, id, inner).toArray();
}

export const displacementGLSL = `
  vec3 d = position-groove;
  float h = dot(position-apex,longAxis), u = dot(d,atrialAxis);
  float dv = distance(position,apex+longAxis*clamp(h,0.,axisLength));
  float da = distance(position,groove+atrialAxis*clamp(u,0.,atrialLength));
  float atrium = smoothstep(.002,.027,dv-da);
  float wave = sin(dot(d,vec3(2.1,1.,1.7))*140.);
  float tissue = attachmentWeight*(1.-.8*weakWeight);
  float v = tissue*(1.-atrium)*phase.y*mix(1.,wave,chaos.y);
  float a = tissue*atrium*phase.x*mix(1.,wave,chaos.x);
  vec3 radialV = d-longAxis*dot(d,longAxis), radialA = d-atrialAxis*u;
  radialV *= min(1.,.032/max(.00001,length(radialV)));
  radialA *= min(1.,.029/max(.00001,length(radialA)));
  float travel = clamp(h/axisLength,0.,1.);
  transformed -= longAxis*.0065*travel*v;
  transformed -= radialV*(.10+.035*innerWeight)*smoothstep(0.,.25,travel)*v;
  transformed -= radialA*.075*a + atrialAxis*.04*clamp(u,0.,atrialLength)*a;
  transformed += rootPulse*attachmentWeight*phase.z;
`;
