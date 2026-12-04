import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOG, CATALOG_BY_ID, CATEGORY_ORDER } from "./catalog";

/** Node names of every mesh in public/models/heart.glb (reads the JSON chunk only). */
function glbMeshNames(): string[] {
  const buf = fs.readFileSync(path.resolve(__dirname, "../../public/models/heart.glb"));
  const json = JSON.parse(buf.toString("utf8", 20, 20 + buf.readUInt32LE(12)));
  return json.nodes.filter((n: { mesh?: number }) => n.mesh !== undefined).map((n: { name: string }) => n.name);
}

describe("catalog", () => {
  it("has unique ids", () => {
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
  });

  it("covers every mesh in heart.glb exactly once, and nothing that is not there", () => {
    const inModel = glbMeshNames().sort();
    const inCatalog = CATALOG.flatMap((e) => e.meshes).sort();
    expect(inCatalog).toEqual(inModel);
  });

  it("gives mesh entries one mesh named after the id, and the others none", () => {
    for (const e of CATALOG) {
      if (e.kind === "mesh") expect(e.meshes).toEqual([e.id]);
      else expect(e.meshes).toEqual([]);
    }
  });

  it("anchors every landmark on a mesh structure", () => {
    for (const e of CATALOG.filter((x) => x.kind === "landmark")) {
      expect(e.anchor, e.id).toBeDefined();
      expect(CATALOG_BY_ID[e.anchor!.structureId]?.kind, e.id).toBe("mesh");
      expect(e.anchor!.dir !== undefined || e.anchor!.t !== undefined, e.id).toBe(true);
    }
  });

  it("uses only known categories", () => {
    for (const e of CATALOG) expect(CATEGORY_ORDER).toContain(e.category);
  });
});
