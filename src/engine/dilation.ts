import { MathUtils, type Vector3 } from "three";
import { chamberIds, contactField } from "./contact";
import { mean, vec, type Anatomy } from "./geometry";
import type { Part } from "./model";

/** The outer annular rim, sampled evenly in angle so a densely tessellated
 * leaflet does not pull the scale origin off the AV plane. */
export function valveAnchor(anatomy: Anatomy, chamber: string) {
  const left = chamber.startsWith("left"), valve = anatomy.parts[left ? "mitral_valve" : "tricuspid_valve"];
  const axis = valve.center.clone().sub(anatomy.parts[left ? "left_ventricle" : "right_ventricle"].center).normalize();
  const x = vec(1).cross(axis).normalize(), y = axis.clone().cross(x);
  const rim: Vector3[] = [], radii = new Float64Array(32), d = vec();
  for (const p of valve.points) {
    d.subVectors(p,valve.center);
    const u = d.dot(x), v = d.dot(y);
    const sector = Math.floor((Math.atan2(v,u)/(2*Math.PI)+1)%1*radii.length);
    if (u*u+v*v > radii[sector]) { radii[sector] = u*u+v*v; rim[sector] = p; }
  }
  return mean(rim.filter(Boolean));
}

// Ease the first and last millimetre of an otherwise linear 12 mm falloff.
function chamberAttachment(distance: number) {
  if (distance <= 0.003) return 1;
  const t = (0.015-distance)/0.012, ease = 1/12;
  if (t <= ease) return t*t/(2*ease*(1-ease));
  if (t >= 1-ease) return 1-(1-t)**2/(2*ease*(1-ease));
  return (t-ease/2)/(1-ease);
}

export function chamberDilation(anatomy: Anatomy, gains: Map<string,number>) {
  const chambers = [...gains].map(([id,gain]) => {
    const anchor = valveAnchor(anatomy,id);
    const radius = anatomy.parts[id].farthest(anchor).distanceTo(anchor);
    return { gain, anchor, radius, field: contactField(anatomy,[id]) };
  });
  const fixed = contactField(anatomy,chamberIds.filter(id => !gains.has(id)));
  const delta = vec(), maximum = Math.max(...chambers.map(c => c.radius*c.gain));
  return (p: Vector3, out: Vector3) => {
    out.set(0,0,0);
    for (const c of chambers) {
      const w = chamberAttachment(c.field.distanceTo(p,0.015));
      out.addScaledVector(delta.subVectors(p,c.anchor),w*c.gain);
    }
    if (out.lengthSq() === 0) return out;
    // All parts sample the same field. Pin the interface on the stationary
    // chamber, including the facing side of the expanding wall and the septum.
    return out.clampLength(0,maximum).multiplyScalar(MathUtils.smoothstep(fixed.distanceTo(p,0.027),0.003,0.027));
  };
}

export type ConditionPose = Map<Part, Float32Array>;
