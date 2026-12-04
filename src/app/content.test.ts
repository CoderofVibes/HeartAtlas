import { describe, expect, it } from "vitest";
import { CATALOG } from "../data/catalog";
import { DISEASES } from "../data/diseases";
import { ANATOMY_SOURCES } from "../data/sources.anatomy";
import { CLINICAL_SOURCES } from "../data/sources.clinical";
import { getSource, getStructureContent } from "./content";

describe("content lookups", () => {
  it("finds a write-up for every catalog structure", () => {
    for (const entry of CATALOG) expect(getStructureContent(entry.id)?.id, entry.id).toBe(entry.id);
  });

  it("resolves every source id used by structures and conditions; an id in both lists is the same reference", () => {
    const clinical = new Map(CLINICAL_SOURCES.map((s) => [s.id, s]));
    for (const s of ANATOMY_SOURCES) if (clinical.has(s.id)) expect(clinical.get(s.id), s.id).toEqual(s);
    const used = [...CATALOG.flatMap((e) => getStructureContent(e.id)!.sourceIds), ...DISEASES.flatMap((d) => d.sourceIds)];
    for (const id of used) expect(getSource(id), id).toBeDefined();
  });

  it("returns undefined for unknown or inherited keys", () => {
    expect(getStructureContent("constructor")).toBeUndefined();
    expect(getSource("toString")).toBeUndefined();
  });
});
