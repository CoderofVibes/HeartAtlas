import { afterAll, beforeAll, expect, it } from "vitest";
import { CATALOG } from "../../data/catalog";
import { conditionTints } from "./treatments";
import { DISEASE_BY_ID } from "../../app/content";
import { vec } from "../../engine/geometry";
import { tissueToken, type HeartModel } from "../../engine/model";
import { loadTestHeart } from "../../test/heartFixture";
import { culprit, territory } from "./territory";
import { narrowingOffsets } from "./narrowing";
import { nearestOnLine, segments } from "../../engine/centreline";

let model: HeartModel;
beforeAll(async () => { model = await loadTestHeart(); });
afterAll(() => model?.dispose());
it("separates the anterior-apical and inferior coronary territories on the LV and reaches the inferior RV", () => {
  const lv = model.anatomy.parts.left_ventricle, masks: boolean[][] = [], softEdges: boolean[][] = [];
  for (const id of ["anterior-stemi","inferior-stemi"]) {
    const region = territory(model.anatomy, DISEASE_BY_ID[id]);
    expect(territory(model.anatomy, DISEASE_BY_ID[id])).toBe(region);
    for (const attr of region.weights.values()) expect(attr.array.every(w => Number.isFinite(w) && w >= 0 && w <= 1)).toBe(true);
    const weights = region.weights.get("left_ventricle")!.array;
    const center = vec();
    let mass = 0;
    lv.points.forEach((p,i) => { center.addScaledVector(p,weights[i]); mass += weights[i]; });
    center.divideScalar(mass);
    const mask = Array.from(weights, w => w >= 0.5);
    masks.push(mask);
    softEdges.push(Array.from(weights, w => w > 0));
    if (id === "anterior-stemi") {
      expect(center.z).toBeGreaterThan(lv.center.z);
      expect(center.distanceTo(model.anatomy.apex)).toBeLessThan(lv.center.distanceTo(model.anatomy.apex));
    } else {
      expect(center.y).toBeLessThan(lv.center.y);
      expect(region.weights.get("right_ventricle")!.array.some(w => w === 1)).toBe(true);
    }
  }
  for (const masksAtThreshold of [masks, softEdges]) {
    for (const mask of masksAtThreshold) {
      const coverage = mask.filter(Boolean).length / lv.points.length;
      expect(coverage).toBeGreaterThan(0.15); expect(coverage).toBeLessThan(0.60);
    }
    expect(masksAtThreshold[0].filter((inside, i) => inside && masksAtThreshold[1][i]).length / lv.points.length).toBeLessThan(0.20);
  }
});
it("restricts Takotsubo to the apical end of the mitral-to-apex axis", () => {
  const region = territory(model.anatomy, DISEASE_BY_ID["takotsubo-cardiomyopathy"]);
  const field = region.fields.get("left_ventricle")!, base = model.anatomy.parts.mitral_valve.center;
  for (const [t,w] of [[0,0],[0.49,0],[0.55,0.5],[0.61,1],[1,1]]) expect(field(base.clone().lerp(model.anatomy.apex,t))).toBeCloseTo(w);
  expect(region.weights.get("left_ventricle")!.array.every(w => Number.isFinite(w) && w >= 0 && w <= 1)).toBe(true);
});
it.each(["anterior-stemi","inferior-stemi","coarctation-of-the-aorta"])("narrows only the lesion and preserves both vessel rims in %s", id => {
  const disease = DISEASE_BY_ID[id], anchor = disease.markers[0].anchor, part = model.parts.get(anchor.structureId)!;
  const offsets = narrowingOffsets(model.anatomy,part,anchor.t!), line = segments(model.anatomy.centreline(part.entry.id));
  const end = line.at(-1)!, length = end.offset + end.length;
  let proximal = 0, distal = 0, peak = 0;
  part.surface.points.forEach((p,i) => {
    const hit = nearestOnLine(line,p), shift = vec().fromBufferAttribute(offsets,i);
    if (hit.along < 0.002 || hit.along > length-0.002) {
      if (hit.along < 0.002) proximal++; else distal++;
      expect(shift.length()).toBe(0);
    }
    peak = Math.max(peak,shift.length());
  });
  expect(proximal).toBeGreaterThan(0); expect(distal).toBeGreaterThan(0); expect(peak).toBeGreaterThan(0.0005);
});

it("follows the left main bifurcation from the authored fallback and caches the same regional mask", () => {
  const leftMain = {...DISEASE_BY_ID["anterior-stemi"], markers: [],
    affected: DISEASE_BY_ID["anterior-stemi"].affected.map(e => e.change?.type === "narrow" ? {...e,structureId:"left_coronary_artery"} : e)};
  expect(culprit(leftMain)).toEqual({id:"left_coronary_artery",t:0});
  const field = territory(model.anatomy,leftMain).coronaryWeight!;
  for (const id of ["left_anterior_descending_artery","left_circumflex_artery","left_marginal_branch","diagonal_branch_of_left_anterior_descending_artery"]) {
    expect(model.anatomy.centreline(id).every(p => field(p) === 1)).toBe(true);
  }
});

const palette = Object.fromEntries(CATALOG.map(e => [tissueToken(e),"#999999"]));
it("keeps narrow vessels and valve annuli fixed in the production appearance path", () => {
  for (const id of ["anterior-stemi","inferior-stemi","coarctation-of-the-aorta","mitral-stenosis","pulmonic-stenosis"]) {
    const disease = DISEASE_BY_ID[id], e = disease.affected.find(e => e.change?.type === "narrow")!;
    model.style(null,null,new Set(),false,"high",palette,conditionTints(disease),[]);
    const part = model.parts.get(e.structureId)!;
    expect(part.group.scale.toArray()).toEqual([1,1,1]);
    if (part.entry.category === "valve") {
      const offsets = narrowingOffsets(model.anatomy,part,0), size = part.surface.points.length;
      const moves = Array.from({length:size},(_,i) => vec().fromBufferAttribute(offsets,i).length());
      expect(Math.max(...moves)).toBeGreaterThan(0.0001);
      expect(Math.max(...moves)).toBeLessThan(0.003);
      expect(moves.filter(m => m === 0).length).toBeGreaterThan(size*0.10);
    }
  }
  model.style(null,null,new Set(),false,"high",palette,new Map(),[]);
});
