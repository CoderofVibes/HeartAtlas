import { BufferAttribute, MathUtils, type Vector3 } from "three";
import { getStructureContent } from "../../app/content";
import { CATALOG_BY_ID } from "../../data/catalog";
import type { Disease } from "../../data/types";
import { Segment, segments, distanceField } from "../../engine/centreline";
import { Anatomy, vec } from "../../engine/geometry";

export const walls = ["left_ventricle", "right_ventricle", "interventricular_septum"];
const coronary = (id: string) => CATALOG_BY_ID[id]?.category === "coronary-artery";
export function culprit(disease: Disease) {
  const marker = disease.markers.find(m => coronary(m.anchor.structureId) && ["occlusion","plaque","thrombus","focus"].includes(m.kind));
  if (marker) return { id: marker.anchor.structureId, t: marker.anchor.t ?? 0 };
  const lesion = disease.affected.find(e => coronary(e.structureId) && e.change?.type === "narrow");
  return lesion && { id: lesion.structureId, t: 0 };
}

function coronaryField(anatomy: Anatomy, lesion: {id: string; t: number}) {
  const downstream: Segment[] = [], visited = new Set<string>();
  function visit(id: string, t: number) {
    if (visited.has(id) || !coronary(id)) return;
    visited.add(id);
    const line = segments(anatomy.centreline(id)), last = line[line.length-1];
    const start = MathUtils.clamp(t, 0, 1) * (last.offset + last.length);
    if (t >= 1) downstream.push(new Segment(last.end, last.end, start));
    for (const s of line) {
      if (s.offset >= start) downstream.push(s);
      else if (s.offset + s.length > start) {
        const cut = s.start.clone().addScaledVector(s.delta, (start - s.offset) / s.length);
        downstream.push(new Segment(cut, s.end, start));
      }
    }
    for (const next of getStructureContent(id)?.bloodFlow?.sendsTo ?? []) visit(next, 0);
  }
  visit(lesion.id, lesion.t);
  const distance = distanceField(downstream, 0.024);
  return (p: Vector3) => 1 - MathUtils.smoothstep(distance(p), 0.016, 0.024);
}

export function landmarkField(anatomy: Anatomy, id: string) {
  if (id === "cardiac_apex") {
    const base = anatomy.parts.mitral_valve.center, axis = anatomy.apex.clone().sub(base);
    axis.divideScalar(axis.lengthSq());
    const origin = base.dot(axis);
    return (p: Vector3) => MathUtils.smoothstep(p.dot(axis) - origin, 0.50, 0.60);
  }
  const center = anatomy.resolveAnchor(CATALOG_BY_ID[id].anchor!);
  return (p: Vector3) => 1 - MathUtils.smoothstep(p.distanceTo(center), 0.012, 0.024);
}

type Field = (p: Vector3) => number;
function compute(anatomy: Anatomy, disease: Disease) {
  const lesion = culprit(disease), coronaryWeight = lesion && coronaryField(anatomy, lesion);
  const fields = new Map<string, Field>(), weights = new Map<string, BufferAttribute>();
  if (coronaryWeight) for (const id of walls) fields.set(id, coronaryWeight);
  for (const e of disease.affected) {
    const parent = CATALOG_BY_ID[e.structureId].anchor?.structureId;
    if (!parent || !walls.includes(parent) || !["hypokinetic","ischemia","infarct"].includes(e.change?.type ?? "")) continue;
    if (!disease.affected.some(other => other.structureId === parent && other.change?.type === e.change?.type)) continue;
    const local = landmarkField(anatomy, e.structureId), previous = fields.get(parent);
    fields.set(parent, previous ? p => Math.max(previous(p), local(p)) : local);
  }
  const applied = new Set<string>();
  let sum = 0;
  const center = vec();
  for (const [id, field] of fields) {
    const effect = disease.affected.find(e => e.structureId === id)?.change?.type;
    const visible = !coronaryWeight || (effect && ["ischemia","infarct","hypokinetic"].includes(effect));
    if (visible) applied.add(id);
    const values = Float32Array.from(anatomy.parts[id].points, p => {
      const w = field(p);
      if (visible) { center.addScaledVector(p, w); sum += w; }
      return w;
    });
    weights.set(id, new BufferAttribute(values, 1));
  }
  return { weights, fields, applied, coronaryWeight, centroid: sum ? center.divideScalar(sum) : undefined };
}
const cache = new WeakMap<Anatomy, WeakMap<Disease, ReturnType<typeof compute>>>();
export function territory(anatomy: Anatomy, disease: Disease) {
  let entries = cache.get(anatomy);
  if (!entries) cache.set(anatomy, entries = new WeakMap());
  let region = entries.get(disease);
  if (!region) { region = compute(anatomy, disease); entries.set(disease, region); }
  return region;
}
