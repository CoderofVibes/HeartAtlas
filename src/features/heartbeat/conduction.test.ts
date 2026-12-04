import { expect, it } from "vitest";
import { RHYTHM_BY_ID } from "../../app/content";
import { conductionAt, DARK } from "./conduction";
import { RhythmModel } from "./rhythmModel";
const model = (id: string) => new RhythmModel(RHYTHM_BY_ID[id]);
it("holds the impulse at the AV node during a prolonged PR", () => {
  const m = model("first-degree-av-block");
  expect(conductionAt(m, 0.21).heads.atrioventricular_node).toBe(0.5);
  expect(conductionAt(m, 0.249).heads.bundle_of_his).toBeCloseTo(0.467, 2);
});
it("stops nonconducted impulses at the authored site and keeps blocked branches dark", () => {
  const t = 3 * 0.75 + 0.12;
  expect(conductionAt(model("mobitz-type-1"), t).heads.atrioventricular_node).toBe(0.5);
  expect(conductionAt(model("mobitz-type-2"), t).heads.bundle_of_his).toBe(0.1);
  for (const id of ["mobitz-type-2", "right-bundle-branch-block"])
    expect(conductionAt(model(id), 0.18).heads.right_bundle_branch).toBe(DARK);
  expect(conductionAt(model("third-degree-av-block"), 0.12).heads.bundle_of_his).toBe(0.1);
});
it("starts the bypass before normal His conduction, and runs a continuous flutter circuit", () => {
  const wpw = model("wpw-preexcitation"), early = conductionAt(wpw, 0.07).heads;
  expect(early.accessory).toBeGreaterThan(0); expect(early.accessory).toBeLessThan(1);
  expect(early.bundle_of_his < 0 || early.bundle_of_his > 1).toBe(true);
  expect(conductionAt(model("atrial-flutter"), 0.05).heads.flutter).toBeCloseTo(0.25);
});

it("leaves sinus pathways dark and uses the same AV window on both flutter waves", () => {
  const m = model("atrial-flutter");
  let lit = 0;
  for (let ms=0;ms<200;ms++) {
    const a = conductionAt(m,ms/1000).heads, b = conductionAt(m,0.2+ms/1000).heads;
    for (const id of ["sinoatrial_node","internodal_pathways","bachmann_bundle"]) expect(a[id]).toBe(DARK);
    expect(a.atrioventricular_node).toBe(b.atrioventricular_node);
    if (a.atrioventricular_node !== DARK) lit++;
    for (const id of ["bundle_of_his","right_bundle_branch","left_bundle_branch"])
      expect(b[id]<0 || b[id]>1).toBe(true);
  }
  console.log("Flutter AV-node flash",lit,"lit samples at 1 ms spacing");
  expect(lit).toBeGreaterThanOrEqual(60);
});
