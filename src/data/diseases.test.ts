import { describe, expect, it } from "vitest";
import { CATALOG_BY_ID } from "./catalog";
import { DISEASE_BY_ID, DISEASES } from "./diseases";
import { RHYTHMS } from "./rhythms";
import { CLINICAL_SOURCES } from "./sources.clinical";
import type { Anchor, DiseaseCategory } from "./types";

const required: Record<DiseaseCategory, string[]> = {
  coronary: ["chronic-coronary-disease", "unstable-angina-nstemi", "anterior-stemi", "inferior-stemi", "vasospastic-angina"],
  "heart-failure-cardiomyopathy": [
    "heart-failure-reduced-ef", "heart-failure-preserved-ef", "right-heart-failure", "dilated-cardiomyopathy",
    "hypertrophic-cardiomyopathy", "restrictive-cardiomyopathy", "takotsubo-cardiomyopathy", "hypertensive-heart-disease",
  ],
  valvular: [
    "aortic-stenosis", "aortic-regurgitation", "mitral-stenosis", "mitral-regurgitation", "mitral-valve-prolapse",
    "tricuspid-regurgitation", "pulmonic-stenosis",
  ],
  "arrhythmia-conduction": [
    "atrial-fibrillation", "atrial-flutter", "paroxysmal-svt", "wolff-parkinson-white", "ventricular-tachycardia",
    "ventricular-fibrillation", "sick-sinus-syndrome", "atrioventricular-block", "bundle-branch-block",
  ],
  congenital: ["atrial-septal-defect", "ventricular-septal-defect", "patent-ductus-arteriosus", "tetralogy-of-fallot", "coarctation-of-the-aorta"],
  "pericardial-inflammatory": ["acute-pericarditis", "cardiac-tamponade", "infective-endocarditis", "myocarditis"],
  vascular: ["aortic-dissection", "thoracic-aortic-aneurysm", "pulmonary-embolism", "pulmonary-hypertension"],
};

function expectUnique(ids: string[]) {
  expect(new Set(ids).size).toBe(ids.length);
}

function checkContent(value: unknown, path: string) {
  if (typeof value === "string") {
    expect(value.trim().length, path).toBeGreaterThan(0);
    expect(value, path).not.toMatch(/\b(?:TBD|TODO|FIXME|placeholder|lorem ipsum|coming soon|insert (?:text|content) here)\b/i);
    expect(value.trim().split(/\s+/u).length, path).toBeLessThanOrEqual(60);
  } else if (Array.isArray(value)) {
    if (!path.endsWith(".extraSounds") && !path.endsWith(".murmurs")) {
      expect(value.length, path).toBeGreaterThan(0);
    }
    value.forEach((item, i) => checkContent(item, `${path}[${i}]`));
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) checkContent(item, `${path}.${key}`);
  }
}

function checkAnchor(anchor: Anchor) {
  const entry = CATALOG_BY_ID[anchor.structureId];
  expect(["mesh", "schematic"], anchor.structureId).toContain(entry?.kind);
  expect(Number(anchor.t !== undefined) + Number(anchor.dir !== undefined)).toBe(1);
  if (anchor.t !== undefined) {
    expect(anchor.t).toBeGreaterThanOrEqual(0);
    expect(anchor.t).toBeLessThanOrEqual(1);
    expect(["great-artery", "great-vein", "coronary-artery", "coronary-vein"]).toContain(entry.category);
  }
  if (anchor.dir) {
    expect(anchor.dir).toHaveLength(3);
    expect(anchor.dir.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...anchor.dir)).toBeGreaterThan(0);
  }
}

describe("clinical library", () => {
  it("indexes each condition exactly once and contains each requested category assignment", () => {
    expectUnique(DISEASES.map((d) => d.id));
    expect(Object.keys(DISEASE_BY_ID)).toHaveLength(DISEASES.length);
    for (const d of DISEASES) {
      expect(d.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(DISEASE_BY_ID[d.id]).toBe(d);
    }
    for (const [category, ids] of Object.entries(required)) {
      for (const id of ids) expect(DISEASE_BY_ID[id]?.category, id).toBe(category);
    }
  });

  it("supplies 10–20 distinct clinical sources with complete entries", () => {
    expect(CLINICAL_SOURCES.length).toBeGreaterThanOrEqual(10);
    expect(CLINICAL_SOURCES.length).toBeLessThanOrEqual(20);
    expectUnique(CLINICAL_SOURCES.map((source) => source.id));
    for (const source of CLINICAL_SOURCES) {
      expect(source.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(source.citation.trim().length).toBeGreaterThan(0);
      if (source.url) expect(new URL(source.url).protocol).toBe("https:");
      checkContent(source, source.id);
    }
  });

  it.each(DISEASES)("$id contains concise clinical content and resolves its references", (d) => {
    checkContent(d, d.id);
    expect(d.pathophysiology.length).toBeGreaterThanOrEqual(2);
    expect(d.pathophysiology.length).toBeLessThanOrEqual(3);
    expect(d.pearls.length).toBeGreaterThanOrEqual(3);
    expect(d.pearls.length).toBeLessThanOrEqual(5);
    for (const id of d.rhythmIds) expect(RHYTHMS.some((r) => r.id === id), id).toBe(true);
    for (const id of d.sourceIds) expect(CLINICAL_SOURCES.some((s) => s.id === id), id).toBe(true);
    expectUnique(d.rhythmIds);
    expectUnique(d.sourceIds);
    expectUnique(d.treatment.map((t) => t.category));
  });

  it.each(DISEASES)("$id has selectable anatomy, bounded visual changes and valid marker geometry", (d) => {
    expect(d.affected.length).toBeGreaterThanOrEqual(3);
    expect(d.affected.length).toBeLessThanOrEqual(8);
    expectUnique(d.affected.map((effect) => effect.structureId));
    expect(d.affected.some((effect) => effect.role === "primary")).toBe(true);
    for (const effect of d.affected) {
      expect(Object.hasOwn(CATALOG_BY_ID, effect.structureId), effect.structureId).toBe(true);
      expect([1, 2, 3]).toContain(effect.severity);
      if (effect.change && "amount" in effect.change) {
        expect(effect.change.amount).toBeGreaterThanOrEqual(0);
        expect(effect.change.amount).toBeLessThanOrEqual(1);
      }
    }
    expect(d.markers.length).toBeGreaterThanOrEqual(1);
    expect(d.markers.length).toBeLessThanOrEqual(4);
    expectUnique(d.markers.map((marker) => marker.id));
    for (const marker of d.markers) {
      checkAnchor(marker.anchor);
      if (["jet", "shunt", "defect"].includes(marker.kind)) expect(marker.toward).toBeDefined();
      if (marker.toward) checkAnchor(marker.toward);
    }
    for (const murmur of d.auscultation.murmurs) {
      expect([1, 2, 3, 4, 5, 6]).toContain(murmur.grade);
    }
  });

  it("exposes the requested electrophysiologic variants", () => {
    expect(DISEASE_BY_ID["ventricular-tachycardia"].rhythmIds.slice(0, 2)).toEqual(["ventricular-tachycardia", "torsades-de-pointes"]);
    expect(DISEASE_BY_ID["atrioventricular-block"].rhythmIds).toEqual(expect.arrayContaining([
      "first-degree-av-block", "mobitz-type-1", "mobitz-type-2", "third-degree-av-block",
    ]));
    expect(DISEASE_BY_ID["bundle-branch-block"].rhythmIds).toEqual(expect.arrayContaining([
      "right-bundle-branch-block", "left-bundle-branch-block",
    ]));
  });

  it("places the inferior STEMI occlusion on the RCA and explains dominance (the model is right-dominant)", () => {
    const inferior = DISEASE_BY_ID["inferior-stemi"];
    expect(inferior.markers.some((m) => m.kind === "occlusion" && m.anchor.structureId === "right_coronary_artery")).toBe(true);
    expect(inferior.pathophysiology.join(" ")).toMatch(/right dominance|right-dominant/i);
    expect(inferior.pathophysiology.join(" ")).toMatch(/circumflex/i);
  });

  it("never describes this model as left-dominant", () => {
    const text = JSON.stringify(DISEASES);
    expect(text).not.toMatch(/(this|the) (left-dominant )?(specimen|model)[^.]*left-dominant/i);
    expect(text).not.toMatch(/left-dominant (specimen|model)/i);
    expect(text).not.toMatch(/circumflex-derived posterior descending/i);
  });

  it("directs valve regurgitation and ductal flow into their receiving structures", () => {
    const paths = [
      ["aortic-regurgitation", "aortic_valve", "left_ventricle"],
      ["mitral-regurgitation", "mitral_valve", "left_cardiac_atrium"],
      ["tricuspid-regurgitation", "tricuspid_valve", "right_cardiac_atrium"],
      ["patent-ductus-arteriosus", "descending_aorta_a", "pulmonary_artery_L"],
      ["ventricular-septal-defect", "interventricular_septum", "right_ventricle"],
    ];
    for (const [id, from, to] of paths) {
      expect(DISEASE_BY_ID[id].markers.some((m) => m.anchor.structureId === from && m.toward?.structureId === to), id).toBe(true);
    }
  });

  it("preserves bedside distinctions in the sounds used by Listen mode", () => {
    const listeningExamples = [
      ["aortic-stenosis", "aortic", "systolic", "crescendo-decrescendo"],
      ["aortic-regurgitation", "erbs-point", "diastolic", "decrescendo"],
      ["mitral-stenosis", "mitral", "diastolic", "rumble"],
      ["mitral-regurgitation", "mitral", "systolic", "plateau"],
      ["tricuspid-regurgitation", "tricuspid", "systolic", "plateau"],
      ["patent-ductus-arteriosus", "pulmonic", "continuous", "crescendo-decrescendo"],
    ];
    for (const [id, bestHeardAt, timing, shape] of listeningExamples) {
      expect(DISEASE_BY_ID[id].auscultation.murmurs, id).toContainEqual(expect.objectContaining({ bestHeardAt, timing, shape }));
    }
    expect(DISEASE_BY_ID["atrial-septal-defect"].auscultation.s2).toBe("fixed-split");
    expect(DISEASE_BY_ID["mitral-stenosis"].auscultation.extraSounds).toContain("opening-snap");
    expect(DISEASE_BY_ID["mitral-valve-prolapse"].auscultation.extraSounds).toContain("midsystolic-click");
    expect(DISEASE_BY_ID["acute-pericarditis"].auscultation.extraSounds).toContain("friction-rub");
    expect(DISEASE_BY_ID["chronic-coronary-disease"].auscultation).toMatchObject({
      s1: "normal", s2: "normal", extraSounds: [], murmurs: [],
    });
  });
});
