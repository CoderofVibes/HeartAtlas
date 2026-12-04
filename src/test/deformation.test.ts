import { Group, Mesh, PerspectiveCamera, ShaderLib, type Material, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from "three";
import { afterAll, beforeAll, expect, it } from "vitest";
import { DISEASES, DISEASE_BY_ID, RHYTHM_BY_ID } from "../app/content";
import { chamberIds } from "../engine/contact";
import { nearestOnLine, segments } from "../engine/centreline";
import { valveAnchor } from "../engine/dilation";
import { vec } from "../engine/geometry";
import { HeartEngine } from "../engine/HeartEngine";
import type { HeartModel, Part } from "../engine/model";
import { narrowingOffsets } from "../features/conditions/narrowing";
import { conditionPose } from "../features/conditions/pose";
import { territory } from "../features/conditions/territory";
import { decorateSurfaces } from "../features/conditions/surfaces";
import { conditionTints, treatment } from "../features/conditions/treatments";
import { displacePoint, motionAxes } from "../features/heartbeat/displacement";
import { weakness } from "../features/heartbeat/weakness";
import { animateHeart } from "../features/heartbeat/heartScene";
import { RhythmModel } from "../features/heartbeat/rhythmModel";
import { loadTestHeart } from "./heartFixture";
import { measurePose, restSeams } from "./seams";

let model: HeartModel, seams: ReturnType<typeof restSeams>;
const distalVertices = new Map<Part,boolean[]>();
const contact = new Map<string,{i:number; distance:number}[]>();
beforeAll(async () => {
  model = await loadTestHeart();
  seams = restSeams(model);
  for (const id of chamberIds) for (const part of model.parts.values()) {
    if (part.entry.category !== "coronary-artery") continue;
    const chamber = model.anatomy.parts[id];
    const attached = part.surface.points.map((p,i) => ({i,distance:chamber.nearest(p).distanceTo(p)})).filter(v => v.distance <= 0.003);
    if (attached.length) contact.set(id+part.entry.id,attached);
  }
  for (const part of model.parts.values()) {
    const far = part.surface.points.map(p => chamberIds.every(id => {
      const surface = model.anatomy.parts[id];
      return surface.bounds.distanceToPoint(p)>0.020 || surface.nearest(p).distanceTo(p)>0.020;
    }));
    distalVertices.set(part,far);
  }
  const distalCount = [...distalVertices.values()].reduce((sum,far) => sum+far.filter(Boolean).length,0);
  console.log("Rest contact pairs",seams.length,"distal vertices",distalCount);
  expect(distalCount).toBeGreaterThan(1000);
});
afterAll(() => model?.dispose());
function condition(id: string) {
  const pose = conditionPose(model,DISEASE_BY_ID[id]);
  model.setPose(pose);
  const metrics = measurePose(model,seams,(part,i) => (part.posedSurface ?? part.surface).points[i]);
  return {pose,metrics};
}

const dilations = DISEASES.filter(d => d.affected.some(e => chamberIds.includes(e.structureId) && treatment(e).growth));
it.each(dilations)("anchors chamber enlargement and coronary attachments in $id", disease => {
  const {metrics,pose} = condition(disease.id);
  let max = 0, coronary = 0, coronarySamples = 0;
  for (const id of chamberIds) {
    const effect = disease.affected.find(e => e.structureId === id);
    const gain = effect && treatment(effect).growth;
    const chamber = model.parts.get(id)!;
    if (!gain) {
      if (effect?.change?.type !== "hypertrophy") expect(pose.get(chamber)?.some(n => n !== 0) ?? false,id).toBe(false);
      continue;
    }
    const pivot = valveAnchor(model.anatomy,id), surface = chamber.posedSurface!;
    max = Math.max(max,1000*gain*chamber.surface.farthest(pivot).distanceTo(pivot));
    for (const part of model.parts.values()) {
      const samples = contact.get(id+part.entry.id);
      if (!samples) continue;
      let sum = 0;
      for (const {i,distance} of samples) {
        const point = (part.posedSurface ?? part.surface).points[i];
        sum += surface.nearest(point).distanceTo(point)-distance;
      }
      coronary = Math.max(coronary,Math.abs(sum)*1000/samples.length);
      coronarySamples += samples.length;
    }
  }
  const movement = (id: string) => {
    const part = model.parts.get(id)!, rest = part.surface.points;
    return Math.max(...(part.posedSurface ?? part.surface).points.map((p,i) => 1000*p.distanceTo(rest[i])));
  };
  console.log(disease.id,{...metrics,limit:max+2,coronary,coronarySamples,
    smallVein:movement("small_cardiac_vein"),sinus:movement("coronary_sinus")});
  expect(coronarySamples).toBeGreaterThan(0);
  expect(coronary).toBeLessThan(1);
  expect(metrics.move).toBeLessThanOrEqual(max+2);
  expect(metrics.gap,metrics.gapParts).toBeLessThanOrEqual(1);
  expect(metrics.edge,metrics.edgePart).toBeLessThanOrEqual(2);
});

it("widens the ascending aorta at the aneurysm marker, preserving both ends and centreline length", () => {
  const id = "thoracic-aortic-aneurysm", disease = DISEASE_BY_ID[id], {metrics} = condition(id);
  const part = model.parts.get("ascending_aorta")!, line = segments(model.anatomy.centreline(part.entry.id));
  const last = line.at(-1)!, length = last.offset+last.length, marker = disease.markers[0].anchor.t!*length;
  let before = 0, after = 0, end = 0, n = 0;
  const rings = Array.from({length:16},() => ({before:vec(),after:vec(),n:0}));
  part.surface.points.forEach((p,i) => {
    const q = part.posedSurface!.points[i], hit = nearestOnLine(line,p);
    if (Math.abs(hit.along-marker)<0.003) { before += hit.distance; after += nearestOnLine(line,q).distance; n++; }
    if (Math.min(hit.along,length-hit.along)<=0.010) end = Math.max(end,p.distanceTo(q)*1000);
    const ring = rings[Math.min(15,Math.floor(16*hit.along/length))];
    ring.before.add(p); ring.after.add(q); ring.n++;
  });
  const occupied = rings.filter(r => r.n);
  occupied.forEach(r => {r.before.divideScalar(r.n); r.after.divideScalar(r.n);});
  const arc = (key: "before"|"after") => occupied.slice(1).reduce((sum,r,i) => sum+r[key].distanceTo(occupied[i][key]),0);
  const lengthChange = 100*(arc("after")/arc("before")-1), growth = 100*(after/before-1);
  const posedLine = segments(model.displayAnatomy.centreline(part.entry.id)).at(-1)!;
  const measuredLengthChange = 100*((posedLine.offset+posedLine.length)/length-1);
  expect(Math.abs(measuredLengthChange)).toBeLessThan(2);
  console.log(id,{...metrics,measuredLengthChange,n,before:1000*before/n,after:1000*after/n,growth,end,lengthChange});
  for (const joint of ["aortic_valve","aortic_arch"]) {
    let rim = 0;
    for (const [a,b] of seams) {
      const v = a.part===part && b.part.entry.id===joint ? a : b.part===part && a.part.entry.id===joint ? b : undefined;
      if (v) rim = Math.max(rim,part.posedSurface!.points[v.i].distanceTo(v.p)*1000);
    }
    console.log(joint,"contact rim",rim);
    expect(rim).toBeLessThan(0.5);
  }
  expect(territory(model.anatomy,disease).applied.size).toBe(0);
  expect(n).toBeGreaterThan(20); expect(growth).toBeGreaterThanOrEqual(30);
  expect(end).toBeLessThan(0.5); expect(Math.abs(lengthChange)).toBeLessThan(2);
  expect(metrics.move).toBeLessThanOrEqual(1000*0.45*Math.max(...part.surface.points.map(p => nearestOnLine(line,p).distance)));
  expect(metrics.gap,metrics.gapParts).toBeLessThanOrEqual(1); expect(metrics.edge,metrics.edgePart).toBeLessThanOrEqual(2);
});

it.each(["atrial","ventricular","ventricular with peak pulse"] as const)("keeps all contacts closed at peak %s contraction", peak => {
  model.setPose();
  const axes = motionAxes(model.anatomy);
  const rhythm = new RhythmModel(RHYTHM_BY_ID["sinus-rhythm"]), beat = rhythm.events(0,1);
  const t = peak==="atrial" ? (beat.atria[0].systole+beat.atria[0].end)/2 : beat.ventricles[0].s2;
  const phase = rhythm.cycle(t);
  if (peak==="ventricular with peak pulse") phase.arterial = 1;
  const engine = {specimen:model,setLabelDisplacement() {},warmFeatureMaterials:() => () => {},requestDraw() {}};
  const scene = animateHeart(engine as unknown as HeartEngine,rhythm,undefined);
  let distal = 0, avMin = Infinity, avMax = 0, apex = 0, descentMin = Infinity, descentMax = 0;
  const metrics = measurePose(model,seams,(part,i) => {
    const p = part.surface.points[i], id = part.entry.id;
    const geometry = part.mesh.geometry;
    const inner = geometry.getAttribute("innerWeight").getX(i), weight = geometry.getAttribute("attachmentWeight").getX(i);
    const q = displacePoint(p.clone(),axes,phase,1,id,inner,weight);
    const d = 1000*p.distanceTo(q);
    if (distalVertices.get(part)![i]) distal = Math.max(distal,d);
    if (id.endsWith("ventricle") && p.distanceTo(axes.groove)<0.018) {
      avMin = Math.min(avMin,d); avMax = Math.max(avMax,d);
      const descent = 1000*(p.dot(axes.longAxis)-q.dot(axes.longAxis));
      descentMin = Math.min(descentMin,descent); descentMax = Math.max(descentMax,descent);
    }
    if (id==="left_ventricle" && p.distanceTo(axes.apex)<0.010) apex = Math.max(apex,d);
    return q;
  });
  scene.dispose();
  console.log(peak,{...metrics,t,distal,avMin,avMax,apex,descentMin,descentMax});
  expect(metrics.move).toBeLessThan(13);
  expect(metrics.gap,metrics.gapParts).toBeLessThanOrEqual(1); expect(metrics.edge,metrics.edgePart).toBeLessThanOrEqual(2);
  expect(distal).toBeLessThan(0.5); expect(apex).toBeLessThan(2);
  if (peak!=="atrial") {
    expect(avMin).toBeGreaterThan(5); expect(avMax).toBeLessThan(9);
    expect(descentMin).toBeGreaterThan(5); expect(descentMax).toBeLessThan(9);
  }
});

const stenoses = DISEASES.filter(d => d.affected.some(e => e.change?.type === "narrow"));
it.each(stenoses)("preserves vessel and valve contacts during narrowing in $id", disease => {
  const {metrics} = condition(disease.id);
  let minimumRadius = 1, maxNarrowing = 0, tightest = 1;
  for (const effect of disease.affected) {
    if (effect.change?.type !== "narrow") continue;
    const part = model.parts.get(effect.structureId)!;
    const t = disease.markers.find(m => m.anchor.structureId === part.entry.id)?.anchor.t ?? (part.entry.category === "coronary-artery" ? 0 : 0.35);
    const amount = treatment(effect).narrowing!;
    expect(amount).toBe(Math.min(0.8,effect.change.amount*(effect.severity/3)));
    const offsets = narrowingOffsets(model.anatomy,part,t);
    const line = part.entry.category === "valve" ? undefined : segments(model.anatomy.centreline(part.entry.id));
    const ventricle = ["mitral_valve","aortic_valve"].includes(part.entry.id) ? "left_ventricle" : "right_ventricle";
    const axis = part.surface.center.clone().sub(model.anatomy.parts[ventricle].center).normalize(), radial = vec();
    const radiusAt = (p: typeof radial) => {
      if (line) return nearestOnLine(line,p).distance;
      radial.subVectors(p,part.surface.center);
      return radial.addScaledVector(axis,-radial.dot(axis)).length();
    };
    // Isolate the stenosis from coexisting chamber motion. Use the same render
    // adapter and the same contact constraints as the full condition above.
    const only = conditionPose(model,{...disease,affected:[effect]}).get(part)!;
    part.surface.points.forEach((p,i) => {
      const radius = radiusAt(p);
      const q = vec().fromArray(only,3*i).add(p), moved = q.distanceTo(p);
      if (radius>0) minimumRadius = Math.min(minimumRadius,radiusAt(q)/radius);
      maxNarrowing = Math.max(maxNarrowing,moved*1000);
      // Test even where the contact guard could otherwise mask an excessive gain.
      const raw = vec().fromBufferAttribute(offsets,i).multiplyScalar(amount).add(p);
      if (radius>0) tightest = Math.min(tightest,radiusAt(raw)/radius);
      if (moved > radius*0.8+1e-8) throw Error(part.entry.id+" exceeds its radial travel");
    });
  }
  console.log("narrow",disease.id,{...metrics,minimumRadius,tightest,maxNarrowing});
  expect(maxNarrowing).toBeGreaterThan(0);
  expect(minimumRadius).toBeGreaterThanOrEqual(0.2); expect(tightest).toBeGreaterThanOrEqual(0.2);
  expect(metrics.gap,metrics.gapParts).toBeLessThanOrEqual(1); expect(metrics.edge,metrics.edgePart).toBeLessThanOrEqual(2);
});

it.each(["anterior-stemi","inferior-stemi","takotsubo-cardiomyopathy","heart-failure-reduced-ef"])("keeps regional shortening continuous in %s", id => {
  model.setPose();
  const axes = motionAxes(model.anatomy), weak = weakness(model,DISEASE_BY_ID[id]);
  const rhythm = new RhythmModel(RHYTHM_BY_ID["sinus-rhythm"]);
  const phase = rhythm.cycle(rhythm.events(0,1).ventricles[0].s2);
  const metrics = measurePose(model,seams,(part,i) => {
    const p = part.surface.points[i], strength = 1-0.8*weak.attribute(part.entry.id).getX(i);
    return displacePoint(p.clone(),axes,phase,strength,part.entry.id);
  });
  expect(metrics.gap,metrics.gapParts).toBeLessThanOrEqual(1); expect(metrics.edge,metrics.edgePart).toBeLessThanOrEqual(2);
  expect(metrics.move).toBeLessThan(13);
});

it("reuses displacement buffers, restores rest geometry, and evicts old condition poses", () => {
  const part = model.parts.get("left_ventricle")!, geometry = part.mesh.geometry;
  const first = conditionPose(model,DISEASE_BY_ID["dilated-cardiomyopathy"]);
  model.setPose(first);
  const offset = geometry.getAttribute("conditionOffset");
  expect(offset.array.some(n => n !== 0)).toBe(true);
  expect(conditionPose(model,DISEASE_BY_ID["dilated-cardiomyopathy"])).toBe(first);
  for (const id of ["atrial-septal-defect","tricuspid-regurgitation","right-heart-failure","pulmonary-embolism"]) {
    model.setPose(conditionPose(model,DISEASE_BY_ID[id]));
    expect(geometry.getAttribute("conditionOffset")).toBe(offset);
  }
  expect(conditionPose(model,DISEASE_BY_ID["dilated-cardiomyopathy"])).not.toBe(first);
  model.setPose();
  for (const part of model.parts.values()) {
    expect(part.posedSurface).toBeUndefined();
    expect(part.group.position.distanceTo(part.surface.center)).toBeLessThan(1e-7);
    expect(part.mesh.geometry.getAttribute("conditionOffset")?.array.some(n => n !== 0) ?? false).toBe(false);
  }
});

it("keeps the regional infarct and rim on ghosts and releases current-quality warm-up clones", () => {
  const lv = model.parts.get("left_ventricle")!, ghost = lv.ghost;
  const disease = DISEASE_BY_ID["anterior-stemi"], tints = conditionTints(disease);
  const feature = decorateSurfaces(model,disease,tints);
  const shader = {...ShaderLib.phong,uniforms:{}} as WebGLProgramParametersWithUniforms;
  lv.ghost.onBeforeCompile(shader,{} as WebGLRenderer);
  expect(shader.fragmentShader).toContain("mix(diffuseColor.rgb, regionalColor");
  expect(shader.fragmentShader).toContain("rim * rim");
  expect(shader.uniforms.regionalColor.value.getHexString()).toBe(tints.get("left_ventricle")!.color!.slice(1));
  expect(lv.ghost.customProgramCacheKey()).toContain("mottle");
  for (const slot of ["physical","simple","ghost"] as const) {
    for (const part of model.parts.values()) part.mesh.material = part[slot];
    const materials: Material[] = [], camera = new PerspectiveCamera();
    const renderer = {async compileAsync(samples: Group) {
      for (const obj of samples.children) materials.push((obj as Mesh).material as Material);
    }};
    const engine = {model,scene:model.root,camera,renderer};
    const release = HeartEngine.prototype.warmFeatureMaterials.call(engine as unknown as HeartEngine);
    expect(materials.length).toBeGreaterThan(0);
    let disposed = 0;
    for (const mat of materials) {
      expect(mat.type).toBe(lv[slot].type);
      mat.addEventListener("dispose",() => disposed++);
    }
    release();
    expect(disposed).toBe(materials.length);
  }
  feature.dispose();
  expect(lv.ghost).toBe(ghost);
});

it("honours an isolated aortic-root landmark while anchoring the proximal rim", () => {
  const disease = DISEASE_BY_ID["thoracic-aortic-aneurysm"], part = model.parts.get("ascending_aorta")!;
  const onlyRoot = {...disease,markers:[],affected:disease.affected.filter(e => e.structureId==="aortic_root")};
  const pose = conditionPose(model,onlyRoot), line = segments(model.anatomy.centreline(part.entry.id));
  const values = pose.get(part)!;
  let growth = 0, proximal = 0, distal = 0;
  part.surface.points.forEach((p,i) => {
    const hit = nearestOnLine(line,p), delta = vec().fromArray(values,3*i);
    if (hit.along<=0.010) proximal = Math.max(proximal,delta.length());
    if (hit.along>=0.040) distal = Math.max(distal,delta.length());
    growth = Math.max(growth,delta.dot(p.clone().sub(hit.point)));
  });
  expect(proximal).toBe(0); expect(distal).toBe(0); expect(growth).toBeGreaterThan(0);
});
