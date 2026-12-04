import { BufferAttribute, MathUtils, type Vector3 } from "three";
import type { Disease } from "../../data/types";
import { CATALOG_BY_ID } from "../../data/catalog";
import type { HeartModel } from "../../engine/model";
import { landmarkField, territory, walls } from "../conditions/territory";

import { surfaceField } from "../../engine/contact";

const zeroAttributes = new WeakMap<HeartModel,BufferAttribute>();
function zeroAttribute(model: HeartModel) {
  let zero = zeroAttributes.get(model);
  if (!zero) {
    const largest = Math.max(...[...model.parts.values()].map(part => part.surface.points.length));
    zero = new BufferAttribute(new Float32Array(largest),1);
    zeroAttributes.set(model,zero);
  }
  return zero;
}

function buildWeakness(model: HeartModel, disease?: Disease) {
  const region = disease && territory(model.anatomy,disease);
  const affected = disease?.affected.filter(e => e.change?.type === "hypokinetic" ||
    (region?.coronaryWeight && walls.includes(e.structureId) && ["ischemia","infarct"].includes(e.change?.type ?? ""))) ?? [];
  const sources = affected.flatMap(e => {
    const id = e.structureId, parent = CATALOG_BY_ID[id].anchor?.structureId;
    if (parent && affected.some(other => other.structureId === parent)) return [];
    const surface = model.parts.get(parent ?? id)!.surface;
    const field = region?.fields.get(parent ?? id) ?? (parent ? landmarkField(model.anatomy,id) : undefined);
    const bounds = surface.bounds.clone().expandByScalar(0.011);
    return [{ id: parent ?? id, field, distance: surfaceField(surface), bounds, severity: e.severity / 3 }];
  });
  const at = (id: string, p: Vector3) => {
    let weight = 0;
    for (const source of sources) {
      if (!source.bounds.containsPoint(p)) continue;
      const w = source.field?.(p) ?? source.severity;
      if (w <= weight) continue;
      if (source.id === id) weight = w;
      else {
        const d = source.distance.distanceTo(p, 0.011);
        weight = Math.max(weight, w * (1 - MathUtils.smoothstep(d,0,0.011)));
      }
    }
    return weight;
  };

  const attributes = new Map<string, BufferAttribute>();
  function attribute(id: string) {
    let weights = attributes.get(id);
    if (weights) return weights;
    const part = model.parts.get(id)!;
    if (!sources.some(s => s.bounds.intersectsBox(part.surface.bounds))) {
      return zeroAttribute(model);
    }
    if (sources.some(s => s.id === id)) weights = region?.weights.get(id);
    weights ??= new BufferAttribute(Float32Array.from(model.parts.get(id)!.surface.points, p => at(id, p)), 1);
    attributes.set(id, weights);
    return weights;
  }
  return { at, attribute, isZero: (attr: BufferAttribute) => attr === zeroAttributes.get(model) };
}

const cache = new WeakMap<HeartModel, Map<Disease | undefined, ReturnType<typeof buildWeakness>>>();
export function weakness(model: HeartModel, disease?: Disease) {
  const involved = disease?.affected.some(e => e.change?.type === "hypokinetic" ||
    (walls.includes(e.structureId) && ["ischemia","infarct"].includes(e.change?.type ?? "")));
  const key = involved ? disease : undefined;
  let entries = cache.get(model);
  if (!entries) cache.set(model, entries = new Map());
  let field = entries.get(key);
  if (!field) { field = buildWeakness(model, key); entries.set(key, field); }
  return field;
}
