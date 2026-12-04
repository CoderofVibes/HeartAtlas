import { describe, expect, it } from "vitest";
import { MODES } from "./modes";
import { parseHash, validExplore, type RouteDefinition } from "./router";

const modes: RouteDefinition[] = [{ id: "explore", validate: validExplore }];
describe("clinical routes", () => {
  it("opens condition, structure and rhythm deep links and rejects inherited keys", () => {
    for (const hash of ["#/conditions/anterior-stemi", "#/conditions/anterior-stemi/cardiac_apex", "#/heartbeat/mobitz-type-1"])
      expect(parseHash(hash, MODES).segments).toEqual(hash.split("/").slice(2));
    for (const hash of ["#/conditions/constructor", "#/conditions/anterior-stemi/constructor", "#/heartbeat/toString", "#/heartbeat/sinus-rhythm/extra"])
      expect(parseHash(hash, MODES).segments).toEqual([]);
  });
});
describe("Explore routes", () => {
  it("supports direct links including case-sensitive vessel IDs", () => {
    expect(parseHash("#/explore/pulmonary_artery_R", modes)).toEqual({ mode: "explore", segments: ["pulmonary_artery_R"] });
  });
  it("falls back for unknown IDs, inherited object keys and malformed segments", () => {
    for (const hash of ["", "#/explore/", "#/missing", "#/explore/constructor", "#/explore/missing", "#/explore/mitral_valve/extra"])
      expect(parseHash(hash, modes)).toEqual({ mode: "explore", segments: [] });
  });
  it("accepts registered modes with their own segment contract", () => {
    const extra = { id: "example", validate: (segments: string[]) => segments.length === 2 };
    expect(parseHash("#/example/one/two", [...modes, extra]).segments).toEqual(["one", "two"]);
  });
});
