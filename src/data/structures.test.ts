import { describe, expect, it } from "vitest";
import { CATALOG, CATALOG_BY_ID } from "./catalog";
import { JOURNEY } from "./journey";
import { ANATOMY_SOURCES } from "./sources.anatomy";
import { STRUCTURES, STRUCTURE_BY_ID } from "./structures";

const fullVessels = new Set([
  "ascending_aorta", "aortic_arch", "descending_aorta_a", "pulmonary_trunk",
  "superior_vena_cava", "inferior_vena_cava_a", "left_coronary_artery",
  "left_anterior_descending_artery", "left_circumflex_artery", "right_coronary_artery",
  "left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery", "coronary_sinus",
]);

const catalogIds = new Set(CATALOG.map(({ id }) => id));
const sourceIds = new Set(ANATOMY_SOURCES.map(({ id }) => id));
const emptyAllowed = new Set(["receivesFrom", "sendsTo"]);

function checkContent(value: unknown, path: string, field?: string): void {
  if (typeof value === "string") {
    expect(value.trim(), path).not.toBe("");
    expect(value, path).not.toMatch(/\b(?:TODO|TBD|lorem)\b/i);
    expect(value.trim().split(/\s+/u).length, path).toBeLessThanOrEqual(90);
  } else if (Array.isArray(value)) {
    if (!emptyAllowed.has(field ?? "")) expect(value.length, path).toBeGreaterThan(0);
    value.forEach((item, index) => checkContent(item, `${path}[${index}]`));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) checkContent(item, `${path}.${key}`, key);
  }
}

function count(items: unknown[] | undefined, min: number, max: number, field: string) {
  expect(items?.length, field).toBeGreaterThanOrEqual(min);
  expect(items?.length, field).toBeLessThanOrEqual(max);
}

describe("anatomy content", () => {
  it("covers the 69 catalog IDs once each, with an identical lookup", () => {
    expect(STRUCTURES).toHaveLength(69);
    expect(STRUCTURES.map(({ id }) => id).sort()).toEqual([...catalogIds].sort());
    expect(Object.keys(STRUCTURE_BY_ID).sort()).toEqual([...catalogIds].sort());
    for (const entry of STRUCTURES) expect(STRUCTURE_BY_ID[entry.id]).toBe(entry);
  });

  it("has a unique, nonempty reference list", () => {
    count(ANATOMY_SOURCES, 8, 15, "anatomy sources");
    expect(sourceIds.size).toBe(ANATOMY_SOURCES.length);
    for (const source of ANATOMY_SOURCES) expect(typeof source.citation).toBe("string");
    expect(new Set(STRUCTURES.flatMap((entry) => entry.sourceIds))).toEqual(sourceIds);
  });

  it("contains short, finished text throughout the entries, sources and journey", () => {
    checkContent(STRUCTURES, "structures");
    checkContent(ANATOMY_SOURCES, "sources");
    checkContent(JOURNEY, "journey");
  });

  it.each(STRUCTURES)("$id has the required depth, model notes and reference IDs", (entry) => {
    const catalog = CATALOG_BY_ID[entry.id];
    const full = ["chamber", "septum", "valve", "conduction", "nerve", "landmark"].includes(catalog.category)
      || fullVessels.has(entry.id);
    expect(entry.summary.trim().length).toBeGreaterThan(0);
    count(entry.anatomy, full ? 2 : 1, full ? 4 : 2, "anatomy");
    count(entry.function, 1, full ? 3 : 1, "function");
    for (const paragraph of [...entry.anatomy, ...entry.function]) {
      expect(paragraph.trim().split(/\s+/u).length, paragraph).toBeLessThanOrEqual(60);
    }
    count(entry.facts, full ? 5 : 2, full ? 8 : 4, "facts");
    count(entry.clinical, full ? 4 : 2, full ? 6 : 3, "clinical");
    if (full) count(entry.examAndImaging, 2, 4, "examAndImaging");
    for (const fact of entry.facts) {
      expect(fact.label.trim().length).toBeGreaterThan(0);
      expect(fact.value.trim().length).toBeGreaterThan(0);
    }
    if (catalog.kind !== "mesh") expect(entry.modelNote?.trim().length).toBeGreaterThan(0);
    count(entry.related, 2, 6, "related");
    expect(entry.related).not.toContain(entry.id);
    expect(new Set(entry.related).size).toBe(entry.related.length);
    for (const id of entry.related) expect(catalogIds.has(id), id).toBe(true);
    expect(entry.sourceIds.length).toBeGreaterThan(0);
    for (const id of entry.sourceIds) expect(sourceIds.has(id), id).toBe(true);
  });

  it("has flow for each chamber, valve and vessel and reciprocal links in both directions", () => {
    const flowCategories = ["chamber", "valve", "great-artery", "great-vein", "coronary-artery", "coronary-vein"];
    for (const entry of STRUCTURES) {
      const flow = entry.bloodFlow;
      if (flowCategories.includes(CATALOG_BY_ID[entry.id].category)) expect(flow, entry.id).toBeDefined();
      if (!flow) continue;
      expect(["oxygenated", "deoxygenated", "mixed"]).toContain(flow.oxygenation);
      expect(flow.receivesFrom.length + flow.sendsTo.length, entry.id).toBeGreaterThan(0);
      if (!flow.receivesFrom.length || !flow.sendsTo.length) expect(flow.note?.trim().length, entry.id).toBeGreaterThan(0);

      const verifyLinks = (ids: string[], inverse: "receivesFrom" | "sendsTo") => {
        expect(new Set(ids).size, entry.id).toBe(ids.length);
        for (const id of ids) {
          expect(catalogIds.has(id), id).toBe(true);
          expect(id).not.toBe(entry.id);
          expect(STRUCTURE_BY_ID[id].bloodFlow?.[inverse], `${entry.id} ↔ ${id}`).toContain(entry.id);
        }
      };
      verifyLinks(flow.receivesFrom, "sendsTo");
      verifyLinks(flow.sendsTo, "receivesFrom");
    }
  });

  it("follows the model's geometry for the posterior descending artery (right coronary origin) and the direct anterior cardiac venous return", () => {
    // In heart.glb this mesh is welded to the right coronary artery, whatever its atlas name says.
    const pda = STRUCTURE_BY_ID.left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery;
    expect(pda.bloodFlow?.receivesFrom).toEqual(["right_coronary_artery"]);
    expect(STRUCTURE_BY_ID.anterior_cardiac_vein.bloodFlow?.sendsTo).toEqual(["right_cardiac_atrium"]);
  });
});

describe("red blood cell journey", () => {
  it("has a catalog anchor, pressure, saturation and second-person narration at every stop", () => {
    count(JOURNEY, 14, 18, "journey");
    expect(new Set(JOURNEY.map(({ id }) => id)).size).toBe(JOURNEY.length);
    for (const stop of JOURNEY) {
      expect(catalogIds.has(stop.structureId), stop.id).toBe(true);
      expect(stop.pressure, stop.id).toMatch(/\d.*mmHg/);
      expect(stop.saturation, stop.id).toMatch(/\d.*%/);
      expect(stop.narration, stop.id).toMatch(/\byou(?:r)?\b/i);
      if (!stop.offModel) {
        expect(STRUCTURE_BY_ID[stop.structureId].bloodFlow?.oxygenation, stop.id).toBe(stop.oxygenation);
      }
    }
  });

  it("takes the caval, pulmonary and aortic route and crosses one lung bed", () => {
    const lungIndex = JOURNEY.findIndex((stop) => stop.offModel);
    expect(JOURNEY.filter((stop) => stop.offModel)).toHaveLength(1);
    const artery = JOURNEY[lungIndex - 1]?.structureId;
    const vein = JOURNEY[lungIndex + 1]?.structureId;
    const sameLung: Record<string, string[]> = {
      pulmonary_artery_R: ["pulmonary_vein_R_sup", "pulmonary_vein_R_inf"],
      pulmonary_artery_L: ["pulmonary_vein_L_sup", "pulmonary_vein_L_inf"],
    };
    expect(sameLung[artery], "pulmonary artery and vein on the same side").toContain(vein);
    for (const [pulmonaryArtery, pulmonaryVeins] of Object.entries(sameLung)) {
      expect(STRUCTURE_BY_ID[pulmonaryArtery].bloodFlow?.sendsTo).toEqual([]);
      for (const pulmonaryVein of pulmonaryVeins) {
        expect(STRUCTURE_BY_ID[pulmonaryVein].bloodFlow?.receivesFrom).toEqual([]);
      }
    }
    expect(JOURNEY[lungIndex].structureId).toBe(artery);
    expect(JOURNEY.map((stop) => stop.offModel ? "lung capillaries" : stop.structureId)).toEqual([
      "superior_vena_cava", "right_cardiac_atrium", "tricuspid_valve", "right_ventricle",
      "pulmonary_valve", "pulmonary_trunk", artery, "lung capillaries", vein, "left_cardiac_atrium",
      "mitral_valve", "left_ventricle", "aortic_valve", "ascending_aorta", "aortic_arch", "descending_aorta_a",
    ]);

    for (let i = 1; i < JOURNEY.length; i++) {
      const previous = JOURNEY[i - 1];
      const current = JOURNEY[i];
      if (previous.offModel || current.offModel) continue;
      const upstream = STRUCTURE_BY_ID[previous.structureId];
      expect(upstream.bloodFlow?.sendsTo, current.id).toContain(current.structureId);
    }
  });
});
