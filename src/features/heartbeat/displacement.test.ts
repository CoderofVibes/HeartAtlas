import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Vector3 } from "three";
import { RHYTHMS } from "../../data/rhythms";
import { RhythmModel } from "./rhythmModel";
import { DISEASE_BY_ID } from "../../app/content";
import { vec } from "../../engine/geometry";
import type { HeartModel } from "../../engine/model";
import { loadTestHeart } from "../../test/heartFixture";
import { displace, motionAxes, pulseOffset, type Axes } from "./displacement";
import { weakness } from "./weakness";
import { territory } from "../conditions/territory";

let model: HeartModel, axes: Axes;
const rest = { atrial: 0, ventricular: 0, arterial: 0 }, peak = { atrial: 1, ventricular: 1, arterial: 1 };
beforeAll(async () => { model = await loadTestHeart(); axes = motionAxes(model.anatomy); });
afterAll(() => model?.dispose());
const moved = (p: Vector3, id: string, strength = 1, inner?: number) => vec(...displace(p.toArray(), axes, peak, strength, id, inner));
describe("motion on the HuBMAP specimen", () => {
  it("is zero at rest, finite and bounded on each structure", () => {
    for (const [id,part] of model.parts) {
      let max = 0;
      for (const p of part.surface.points) {
        if (vec(...displace(p.toArray(),axes,rest,1,id)).distanceToSquared(p) !== 0) throw Error(id+" moved at rest");
        const distance = moved(p, id).distanceTo(p);
        max = Math.max(max, distance);
        if (axes.weight(id,p) === 0 && distance >= 0.0005) throw Error(id+" moved away from the heart");
      }
      expect(max,id).toBeLessThan(0.013);
    }
  });
  it("descends 5 to 9 mm at the ventricular AV plane, with inward wall motion and a nearly fixed apex", () => {
    for (const id of ["left_ventricle","right_ventricle"]) {
      const part = model.parts.get(id)!;
      const points = [...part.surface.points.entries()].filter(([,p]) => p.distanceTo(axes.groove) < 0.018);
      expect(points.length).toBeGreaterThan(50);
      for (const [, p] of points) {
        const delta = moved(p, id).sub(p), radial = p.clone().sub(axes.groove);
        radial.addScaledVector(axes.longAxis,-radial.dot(axes.longAxis));
        expect(delta.length()).toBeGreaterThan(0.005); expect(delta.length()).toBeLessThan(0.009);
        expect(delta.dot(axes.longAxis)).toBeLessThan(0);
        expect(delta.dot(radial)).toBeLessThan(0);
      }
    }
    const tip = model.parts.get("left_ventricle")!.surface.points.filter(p => p.distanceTo(axes.apex)<0.010);
    expect(tip.length).toBeGreaterThan(0);
    expect(Math.max(...tip.map(p => moved(p,"left_ventricle").distanceTo(p)))).toBeLessThan(0.002);
  });
  it("thickens inward on endocardial faces of the LV", () => {
    const wall = model.parts.get("left_ventricle")!;
    let innerFaces = 0;
    wall.surface.points.forEach((p, i) => {
      const normal = vec().fromBufferAttribute(wall.mesh.geometry.getAttribute("normal"), i);
      const radial = p.clone().sub(axes.groove);
      radial.addScaledVector(axes.longAxis, -radial.dot(axes.longAxis)).normalize();
      if (normal.dot(radial) > -0.7 || p.distanceTo(axes.apex) < 0.030) return;
      const extra = moved(p, wall.entry.id).sub(moved(p, wall.entry.id, 1, 0));
      if (extra.dot(radial) < -0.0002) innerFaces++;
    });
    expect(innerFaces).toBeGreaterThan(50);
  });
  it("blends continuously across the valve plane and confines the pulse to its vessel root", () => {
    const side = axes.longAxis.clone().multiplyScalar(1e-7);
    for (const p of model.parts.get("mitral_valve")!.surface.points) {
      const a = moved(p.clone().add(side),"mitral_valve"), b = moved(p.clone().sub(side),"mitral_valve");
      expect(a.distanceTo(b)).toBeLessThan(4e-7);
    }
    for (const id of ["ascending_aorta","pulmonary_trunk"]) {
      const part = model.parts.get(id)!;
      const offsets = part.surface.points.map(p => pulseOffset(p,axes,id).length());
      expect(Math.max(...offsets)).toBeGreaterThan(0.0002);
      expect(Math.min(...offsets)).toBe(0);
      expect(pulseOffset(part.surface.center,axes,"aortic_arch").length()).toBe(0);
    }
  });
  it.each(["anterior-stemi","inferior-stemi","takotsubo-cardiomyopathy"])("preserves normal shortening outside the %s region", id => {
    const disease = DISEASE_BY_ID[id], weak = weakness(model,disease), wall = "left_ventricle";
    const mask = territory(model.anatomy,disease).weights.get(wall)!;
    let spared = 0, stunned = 0;
    model.parts.get(wall)!.surface.points.forEach((p,i) => {
      const w = weak.at(wall,p);
      expect(w).toBeCloseTo(mask.getX(i),5);
      const normal = moved(p,wall).distanceTo(p);
      if (normal < 1e-6) return;
      const ratio = moved(p,wall,1-0.8*w).distanceTo(p)/normal;
      if (w === 0) { spared++; expect(ratio).toBeCloseTo(1); }
      if (w === 1) { stunned++; expect(ratio).toBeCloseTo(0.2); }
    });
    expect(spared).toBeGreaterThan(50); expect(stunned).toBeGreaterThan(50);
  });
  it("limits global LV hypokinesis to the LV and its immediate surface neighbours", () => {
    const weak = weakness(model,DISEASE_BY_ID["heart-failure-reduced-ef"]), lv = model.parts.get("left_ventricle")!.surface;
    expect(lv.points.every(p => weak.at("left_ventricle",p) === 1)).toBe(true);
    for (const id of ["right_ventricle","interventricular_septum"]) {
      let spared = 0, transition = 0;
      for (const p of model.parts.get(id)!.surface.points) {
        const d = lv.nearest(p).distanceTo(p), w = weak.at(id,p);
        if (d >= 0.011) { expect(w).toBe(0); spared++; }
        if (d > 0.001 && d < 0.011) { expect(w).toBeGreaterThan(0); expect(w).toBeLessThan(1); transition++; }
      }
      expect(spared).toBeGreaterThan(0); expect(transition).toBeGreaterThan(0);
    }
  });
});

it.each(RHYTHMS)("keeps 1 ms steps in ventricular shortening continuous in $name", r => {
  const rhythm = new RhythmModel(r);
  let max = 0, previous = rhythm.cycle(-0.001).ventricular;
  for (let ms=0; ms<=120000; ms++) {
    const v = rhythm.cycle(ms/1000).ventricular;
    max = Math.max(max,Math.abs(v-previous)); previous = v;
  }
  expect(max).toBeLessThan(0.021);
});

it("preserves the strip and both mechanical phases while applying slider changes at the next P", () => {
  let old = new RhythmModel(RHYTHMS.find(r => r.id === "sinus-rhythm")!);
  const point = model.parts.get("left_ventricle")!.surface.nearest(axes.groove);
  for (const [time, rate] of [[0.06,40],[0.08,120],[1.31,180],[3.275,75]]) {
    const next = old.withSinusRate(rate,time);
    for (let ms = -2000; ms <= time * 1000; ms += 7) {
      const t = ms / 1000;
      expect(next.voltage(t)).toBeCloseTo(old.voltage(t), 8);
      expect(next.cycle(t)).toEqual(old.cycle(t));
      expect(displace(point.toArray(), axes, next.cycle(t))).toEqual(displace(point.toArray(), axes, old.cycle(t)));
    }
    const beats = next.events(time+2,time+6).ventricles;
    expect(beats[1].qrs - beats[0].qrs).toBeCloseTo(60/rate, 8);
    old = next;
  }
});
