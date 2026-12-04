import { describe, expect, it } from "vitest";
import { CATALOG_BY_ID } from "./catalog";
import { RHYTHMS, RHYTHM_BY_ID } from "./rhythms";

const requiredIds = [
  "sinus-rhythm", "sinus-tachycardia", "sinus-bradycardia", "atrial-fibrillation", "atrial-flutter", "avnrt",
  "wpw-preexcitation", "ventricular-tachycardia", "torsades-de-pointes", "ventricular-fibrillation",
  "first-degree-av-block", "mobitz-type-1", "mobitz-type-2", "third-degree-av-block", "right-bundle-branch-block",
  "left-bundle-branch-block", "anterior-stemi", "inferior-stemi", "ischemic-st-depression", "pericarditis",
  "lv-hypertrophy-strain", "electrical-alternans",
];

describe("ECG strips", () => {
  it("indexes unique strips including every requested pattern", () => {
    const ids = RHYTHMS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(RHYTHM_BY_ID)).toHaveLength(ids.length);
    expect(ids).toEqual(expect.arrayContaining(requiredIds));
    for (const r of RHYTHMS) expect(RHYTHM_BY_ID[r.id]).toBe(r);
  });

  it.each(RHYTHMS)("$id provides readable content and valid conduction targets", (r) => {
    expect(r.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(r.interpretation.length).toBeGreaterThan(0);
    for (const line of [r.name, ...r.interpretation]) {
      expect(line.trim().length).toBeGreaterThan(0);
      expect(line.trim().split(/\s+/u).length).toBeLessThanOrEqual(60);
      expect(line).not.toMatch(/\b(?:TODO|TBD|FIXME|lorem ipsum|placeholder|coming soon)\b/i);
    }
    for (const site of [r.conduction.blockedAt, r.conduction.delayedAt, r.conduction.bundleBlock]) {
      if (site !== undefined) expect(CATALOG_BY_ID[site]?.category, site).toBe("conduction");
    }
    if (r.conduction.bundleBlock !== undefined) {
      expect(["right_bundle_branch", "left_bundle_branch"]).toContain(r.conduction.bundleBlock);
      expect(["rbbb", "lbbb"]).toContain(r.qrsMorphology);
    }
    // A strip shown in a lead other than II says so, so the student knows which lead they are reading.
    if (r.lead !== undefined && r.lead !== "II") expect(r.interpretation[0]).toMatch(new RegExp(`lead ${r.lead}\\b`));
  });

  it.each(RHYTHMS)("$id has rates, durations and PR values compatible with the depicted activation", (r) => {
    if (r.qrsMorphology === "fibrillation") {
      expect(r).toMatchObject({ rate: 0, qrsDuration: 0, pWave: "absent", prInterval: null, regularity: "chaotic" });
      expect(r.qtc).toBeUndefined();
      return;
    }

    expect(r.rate).toBeGreaterThanOrEqual(20);
    expect(r.rate).toBeLessThanOrEqual(300);
    expect(r.qrsDuration).toBeGreaterThanOrEqual(r.qrsMorphology === "narrow" ? 60 : 120);
    expect(r.qrsDuration).toBeLessThanOrEqual(r.qrsMorphology === "narrow" ? 119 : 240);
    expect(r.qrsDuration).toBeLessThan(60_000 / r.rate);
    if (r.atrialRate !== undefined) {
      expect(r.atrialRate).toBeGreaterThanOrEqual(30);
      expect(r.atrialRate).toBeLessThanOrEqual(400);
      expect(r.atrialRate).not.toBe(r.rate);
    }
    if (r.qtc !== undefined) {
      expect(r.qtc).toBeGreaterThanOrEqual(250);
      expect(r.qtc).toBeLessThanOrEqual(700);
    }

    // Mobitz I has measurable conducted PRs. The contract stores their starting and maximum values.
    expect(r.prInterval !== null).toBe(r.pWave === "normal");
    if (r.prInterval !== null) {
      expect(r.prInterval).toBeGreaterThanOrEqual(r.qrsMorphology === "delta" ? 60 : 120);
      expect(r.prInterval).toBeLessThanOrEqual(400);
      expect(r.prInterval + r.qrsDuration).toBeLessThan(60_000 / r.rate);
    }

    if (r.conductionRatio !== undefined) {
      const ratio = r.conductionRatio;
      expect(Number.isInteger(ratio)).toBe(true);
      expect(ratio).toBeGreaterThanOrEqual(2);
      expect(r.atrialRate).toBeDefined();
      expect(r.rate).toBeCloseTo(r.atrialRate! * (ratio - 1) / ratio);
    }
    expect(r.prIntervalMax !== undefined).toBe(r.id === "mobitz-type-1");
    if (r.prIntervalMax !== undefined) {
      expect(r.prIntervalMax).toBeGreaterThan(r.prInterval!);
      expect(r.prIntervalMax).toBeLessThan(60_000 / r.atrialRate! - r.qrsDuration);
    }
  });

  it("distinguishes sinus rates, atrial reentry, chaotic atrial activity and AV nodal reentry", () => {
    expect(RHYTHM_BY_ID["sinus-rhythm"].rate).toBeGreaterThanOrEqual(60);
    expect(RHYTHM_BY_ID["sinus-rhythm"].rate).toBeLessThanOrEqual(100);
    expect(RHYTHM_BY_ID["sinus-tachycardia"].rate).toBeGreaterThan(100);
    expect(RHYTHM_BY_ID["sinus-bradycardia"].rate).toBeLessThan(60);
    for (const id of ["sinus-rhythm", "sinus-tachycardia", "sinus-bradycardia"]) {
      expect(RHYTHM_BY_ID[id]).toMatchObject({ pWave: "normal", regularity: "regular", conduction: { origin: "sa-node" } });
    }
    expect(RHYTHM_BY_ID["atrial-flutter"]).toMatchObject({
      atrialRate: 300, rate: 150, conductionRatio: 2, pWave: "flutter", prInterval: null, regularity: "regular",
      conduction: { origin: "atrial-reentry" },
    });
    expect(RHYTHM_BY_ID["atrial-fibrillation"]).toMatchObject({
      pWave: "fibrillatory", regularity: "irregularly-irregular", conduction: { origin: "atrial-chaotic" },
    });
    expect(RHYTHM_BY_ID.avnrt).toMatchObject({ qrsMorphology: "narrow", regularity: "regular", conduction: { origin: "av-node-reentry" } });
    expect(RHYTHM_BY_ID.avnrt.rate).toBeGreaterThan(100);
  });

  it("distinguishes preexcitation, successive degrees of block and the two bundle branches", () => {
    const wpw = RHYTHM_BY_ID["wpw-preexcitation"];
    expect(wpw.conduction).toMatchObject({ origin: "sa-node", accessoryPathway: true });
    expect(wpw.qrsMorphology).toBe("delta");
    expect(wpw.prInterval).toBeLessThan(120);
    const firstDegree = RHYTHM_BY_ID["first-degree-av-block"];
    expect(firstDegree.prInterval).toBeGreaterThan(200);
    expect(firstDegree.conduction.blockedAt).toBeUndefined();
    expect(firstDegree.conductionRatio).toBeUndefined();
    for (const id of ["mobitz-type-1", "mobitz-type-2"]) {
      const r = RHYTHM_BY_ID[id];
      expect(r.conductionRatio).toBeGreaterThan(2);
      expect(r.regularity).toBe("regularly-irregular");
      expect(r.conduction.blockedAt).toBeDefined();
    }
    const complete = RHYTHM_BY_ID["third-degree-av-block"];
    expect(complete.atrialRate).toBeGreaterThan(complete.rate);
    expect(complete).toMatchObject({ pWave: "dissociated", prInterval: null });
    expect(complete.conduction.blockedAt).toBeDefined();
    expect(RHYTHM_BY_ID["right-bundle-branch-block"]).toMatchObject({
      qrsMorphology: "rbbb", lead: "V1", conduction: { bundleBlock: "right_bundle_branch" },
    });
    expect(RHYTHM_BY_ID["left-bundle-branch-block"]).toMatchObject({
      qrsMorphology: "lbbb", lead: "V6", conduction: { bundleBlock: "left_bundle_branch" },
    });
    // Mobitz II: intermittent block below the node, with a fixed right bundle branch block on conducted beats.
    expect(RHYTHM_BY_ID["mobitz-type-2"].conduction).toMatchObject({ blockedAt: "bundle_of_his", bundleBlock: "right_bundle_branch" });
    expect(RHYTHM_BY_ID["mobitz-type-2"].conduction.delayedAt).toBeUndefined();
  });

  it("distinguishes ventricular tachyarrhythmias from a slow ventricular escape", () => {
    for (const id of ["ventricular-tachycardia", "torsades-de-pointes"]) {
      expect(RHYTHM_BY_ID[id]).toMatchObject({ qrsMorphology: "ventricular", conduction: { origin: "ventricular" } });
      expect(RHYTHM_BY_ID[id].rate).toBeGreaterThan(100);
    }
    expect(RHYTHM_BY_ID["ventricular-tachycardia"].regularity).toBe("regular");
    expect(RHYTHM_BY_ID["torsades-de-pointes"].regularity).not.toBe("regular");
    expect(RHYTHM_BY_ID["torsades-de-pointes"].interpretation.join(" ")).toMatch(/prolonged QT/i);
    expect(RHYTHM_BY_ID["prolonged-qt"].qtc).toBeGreaterThan(500);
    expect(RHYTHM_BY_ID["torsades-de-pointes"].qtc).toBeUndefined();
    expect(RHYTHM_BY_ID["ventricular-fibrillation"]).toMatchObject({
      regularity: "chaotic", qrsMorphology: "fibrillation", conduction: { origin: "ventricular-chaotic" },
    });
    expect(RHYTHM_BY_ID["third-degree-av-block"].rate).toBeLessThan(60);
  });

  it("encodes repolarization and voltage for the illustrated lead", () => {
    expect(RHYTHM_BY_ID["inferior-stemi"].st).toBe("elevation");
    // A strip named for ST elevation must show ST elevation.
    expect(RHYTHM_BY_ID["anterior-stemi"]).toMatchObject({ lead: "V3", st: "elevation" });
    expect(RHYTHM_BY_ID["anterior-stemi"].interpretation.join(" ")).toMatch(/V2–V4/);
    expect(RHYTHM_BY_ID["ischemic-st-depression"].st).toBe("depression");
    expect(RHYTHM_BY_ID.pericarditis.st).toBe("diffuse-elevation");
    expect(RHYTHM_BY_ID["lv-hypertrophy-strain"]).toMatchObject({ voltage: "high", st: "depression", tWave: "inverted" });
    expect(RHYTHM_BY_ID["electrical-alternans"].voltage).toBe("alternans");
  });
});
