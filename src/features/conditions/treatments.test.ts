import { describe, expect, it } from "vitest";
import { CATALOG, CATALOG_BY_ID } from "../../data/catalog";
import { DISEASES, DISEASE_BY_ID } from "../../app/content";
import { conditionTints } from "./treatments";
describe("condition appearance", () => {
  it("keeps every affected structure and landmark parent solid and dims unrelated tissue", () => {
    for (const d of DISEASES) {
      const tints = conditionTints(d);
      const involved = new Set(d.affected.flatMap(e => [e.structureId, CATALOG_BY_ID[e.structureId].anchor?.structureId]));
      for (const entry of CATALOG) {
        const tint = tints.get(entry.id)!;
        if (involved.has(entry.id)) expect(tint.opacity ?? 1).toBe(1);
        else { expect(tint.opacity).toBeGreaterThan(0.14); expect(tint.opacity).toBeLessThan(1); }
      }
    }
  });
  it("preserves the parent lesion when a landmark has another change", () => {
    const map = conditionTints(DISEASE_BY_ID["anterior-stemi"]);
    expect(map.get("left_ventricle")?.pattern).toBe("mottle");
    expect(map.get("cardiac_apex")?.color).toBeDefined();
  });
});
