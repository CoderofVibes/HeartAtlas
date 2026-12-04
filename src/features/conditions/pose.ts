import { getStructureContent } from "../../app/content";
import { CATALOG_BY_ID } from "../../data/catalog";
import type { Disease } from "../../data/types";
import { chamberDilation, type ConditionPose } from "../../engine/dilation";
import { attachment, neighbourField, surfaceField } from "../../engine/contact";
import { vec } from "../../engine/geometry";
import type { HeartModel, Part } from "../../engine/model";
import { narrowingOffsets, wideningField } from "./narrowing";
import { territory } from "./territory";
import { treatment } from "./treatments";

/** Taper normal travel at sharp folds on the scan. Limit both the change of
 * normal direction and the change of thickness over a triangle edge. */
function limitWallStrain(part: Part, offsets: Float32Array) {
  const {points,indices} = part.surface, normals = part.mesh.geometry.getAttribute("normal");
  const a = vec(), b = vec();
  const travel = Float64Array.from(points,(_,i) => a.fromArray(offsets,3*i).length());
  for (let f=0; f<indices.length; f+=3) for (let k=0; k<3; k++) {
    const i = indices[f+k], j = indices[f+(k+1)%3], length = points[i].distanceTo(points[j]);
    const turn = a.fromBufferAttribute(normals,i).distanceTo(b.fromBufferAttribute(normals,j));
    if (!turn) continue;
    const cap = 0.45*length/turn;
    travel[i] = Math.min(travel[i],cap); travel[j] = Math.min(travel[j],cap);
  }
  let changed: boolean;
  do {
    changed = false;
    for (let f=0; f<indices.length; f+=3) for (let k=0; k<3; k++) {
      const i = indices[f+k], j = indices[f+(k+1)%3], step = 0.45*points[i].distanceTo(points[j]);
      if (travel[i]>travel[j]+step) { travel[i] = travel[j]+step; changed = true; }
      if (travel[j]>travel[i]+step) { travel[j] = travel[i]+step; changed = true; }
    }
  } while (changed);
  points.forEach((_,i) => a.fromBufferAttribute(normals,i).multiplyScalar(travel[i]).toArray(offsets,3*i));
}

const cache = new WeakMap<HeartModel, Map<Disease,ConditionPose>>();

/** Offsets always refer to the immutable atlas positions, even on consecutive selections. */
export function conditionPose(model: HeartModel, disease: Disease) {
  let entries = cache.get(model);
  if (!entries) cache.set(model,entries = new Map());
  const cached = entries.get(disease);
  if (cached) { entries.delete(disease); entries.set(disease,cached); return cached; }
  const gains = new Map<string,number>(), vessels = new Map<Part,{gain:number; t?:number}[]>();
  const pose: ConditionPose = new Map(), thickened = new Set<Part>();
  for (const effect of disease.affected) {
    const {growth,narrowing,thickness} = treatment(effect), anchor = CATALOG_BY_ID[effect.structureId].anchor;
    const id = anchor?.structureId ?? effect.structureId, part = model.parts.get(id)!;
    if (growth && part.entry.category === "chamber") gains.set(id,growth);
    if (growth && (part.entry.category.endsWith("artery") || part.entry.category.endsWith("vein"))) {
      const marker = disease.markers.find(m => m.kind === "aneurysm" && m.anchor.structureId === id);
      const t = anchor?.t ?? marker?.anchor.t;
      const lesions = vessels.get(part) ?? [];
      const focalGain = effect.change?.type === "dilate" ? 0.53*effect.change.amount*(effect.severity/3) : growth;
      lesions.push({gain:t === undefined ? growth : focalGain,t});
      vessels.set(part,lesions);
    }
    if (thickness && !pose.has(part)) {
      thickened.add(part);
      const region = territory(model.anatomy,disease), weights = region.applied.has(id) ? region.weights.get(id) : undefined;
      const normal = part.mesh.geometry.getAttribute("normal"), direction = vec();
      const offsets = new Float32Array(part.surface.points.length*3);
      part.surface.points.forEach((_,i) => direction.fromBufferAttribute(normal,i)
        .multiplyScalar(thickness*(weights?.getX(i) ?? 1)).toArray(offsets,3*i));
      pose.set(part,offsets);
    }
    if (narrowing) {
      const t = disease.markers.find(m => m.anchor.structureId === id)?.anchor.t ?? (part.entry.category === "coronary-artery" ? 0 : 0.35);
      pose.set(part,Float32Array.from(narrowingOffsets(model.anatomy,part,t).array,n => n*narrowing));
    }
  }
  // Oblique rims and lateral junctions can lie well beyond the nominal
  // centreline end. Limit radial travel by the clearance to stationary tissue.
  for (const [part,values] of pose) {
    const contact = neighbourField(model,part), radial = vec();
    part.surface.points.forEach((p,i) => {
      radial.fromArray(values,3*i);
      if (radial.lengthSq()) radial.clampLength(0,Math.max(0,contact.distanceTo(p,0.0015)-0.0005)*0.85).toArray(values,3*i);
    });
    if (thickened.has(part)) limitWallStrain(part,values);
  }
  for (const [source,lesions] of vessels) {
    const flow = getStructureContent(source.entry.id)?.bloodFlow;
    const junctions = new Set([...(flow?.receivesFrom ?? []), ...(flow?.sendsTo ?? [])]);
    const field = wideningField(model.anatomy,source,lesions), wall = neighbourField(model,source,junctions);
    const surface = surfaceField(source.surface), delta = vec(), bounds = source.surface.bounds.clone().expandByScalar(0.015);
    for (const part of model.parts.values()) {
      if (!bounds.intersectsBox(part.surface.bounds)) continue;
      if (part.entry.kind === "mesh" && !part.entry.category.endsWith("artery") && !part.entry.category.endsWith("vein")) continue;
      let values = pose.get(part);
      part.surface.points.forEach((p,i) => {
        if (!bounds.containsPoint(p)) return;
        const weight = part === source ? 1 : attachment(surface.distanceTo(p),0.015);
        if (!weight) return;
        field(p,delta).clampLength(0,0.8*Math.max(0,wall.distanceTo(p)-0.0018)).multiplyScalar(weight);
        if (!delta.lengthSq()) return;
        values ??= new Float32Array(3*part.surface.points.length);
        values[3*i] += delta.x; values[3*i+1] += delta.y; values[3*i+2] += delta.z;
      });
      if (values) pose.set(part,values);
    }
  }
  if (gains.size) {
    const displace = chamberDilation(model.anatomy,gains), delta = vec();
    for (const part of model.parts.values()) {
      let values = pose.get(part);
      part.surface.points.forEach((p,i) => {
        displace(p,delta);
        if (!delta.lengthSq()) return;
        values ??= new Float32Array(3*part.surface.points.length);
        values[3*i] += delta.x; values[3*i+1] += delta.y; values[3*i+2] += delta.z;
      });
      if (values) pose.set(part,values);
    }
  }
  if (!pose.size) return pose;
  entries.set(disease,pose);
  if (entries.size > 4) entries.delete(entries.keys().next().value!);
  return pose;
}
