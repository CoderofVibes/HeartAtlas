import { loadTestHeart } from "../test/heartFixture";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DoubleSide, NotEqualStencilFunc, Plane } from "three";
import { CATALOG } from "../data/catalog";
import { HeartModel, tissueToken } from "./model";
import { vec } from "./geometry";

describe("scene assembled through the production GLTF loader", () => {
  let model: HeartModel;
  const palette = Object.fromEntries(CATALOG.map(e => [tissueToken(e), "#999999"]));
  beforeAll(async () => {
    model = await loadTestHeart();
  });
  afterAll(() => model?.dispose());
  it("builds finite, selectable geometry for every entry and centers the specimen", () => {
    expect([...model.parts.keys()].sort()).toEqual(CATALOG.map(e => e.id).sort());
    expect(model.bounds.getCenter(vec()).length()).toBeLessThan(1e-6);
    for (const p of model.parts.values()) {
      expect(p.mesh.geometry.hasAttribute("conditionOffset")).toBe(false);
      expect(p.mesh.geometry.hasAttribute("attachmentWeight")).toBe(false);
      expect(p.physical.side).toBe(DoubleSide);
      expect(!!p.proxy).toBe(p.entry.kind === "schematic");
      for (const mesh of [p.mesh, ...(p.proxy ? [p.proxy] : [])]) {
        for (const attr of ["position", "normal"]) expect(mesh.geometry.attributes[attr].array.every(Number.isFinite), p.entry.id).toBe(true);
      }
      if (p.entry.kind === "landmark") expect(p.pin).toBeDefined();
    }
    const purkinje = model.parts.get("purkinje_fibers")!;
    expect(purkinje.mesh.geometry.index!.count / 3).toBeLessThan(30000);
  });
  it("protects the selected pixels, clips the other parts, and restores original materials", () => {
    const selected = model.parts.get("mitral_valve")!, wall = model.parts.get("left_ventricle")!;
    const plane = [new Plane(vec(1), 0)];
    model.style(selected.entry.id, null, new Set(), false, "high", palette, new Map(), plane);
    expect(selected.mesh.material).toBe(selected.physical);
    expect(selected.mesh.material.clippingPlanes).toBeNull();
    expect(selected.mesh.material.opacity).toBe(1);
    expect(wall.mesh.material).toBe(wall.ghost);
    expect(wall.ghost.clippingPlanes).toBe(plane);
    expect(wall.ghost.stencilFunc).toBe(NotEqualStencilFunc);
    expect(wall.ghost.depthWrite).toBe(false);
    model.style(null, null, new Set(["nerve"]), true, "low", palette, new Map(), []);
    expect(selected.mesh.material).toBe(selected.simple);
    expect(wall.mesh.material).toBe(wall.ghost);
    expect(model.parts.get("cardiac_plexus")!.group.visible).toBe(false);
    model.style(null, null, new Set(), false, "high", palette, new Map(), []);
    expect(wall.mesh.material).toBe(wall.physical);
    expect(wall.physical.stencilWrite).toBe(false);
  });
  it("keeps pins attached to resized parents and honors parent visibility and selection", () => {
    const apex = model.parts.get("cardiac_apex")!, lv = model.parts.get("left_ventricle")!;
    const initial = apex.surface.center.clone(), delta = initial.clone().sub(lv.surface.center);
    model.style(null, null, new Set(), false, "high", palette, new Map([["left_ventricle", { scale: 1.2 }]]), []);
    expect(apex.group.position.distanceTo(initial.clone().addScaledVector(delta, 0.2))).toBeLessThan(1e-7);
    model.style("mitral_valve", null, new Set(), false, "high", palette, new Map(), []);
    expect(apex.group.visible).toBe(false);
    model.style("left_ventricle", null, new Set(), false, "high", palette, new Map(), []);
    expect(apex.group.visible).toBe(true); expect(apex.group.position.distanceTo(initial)).toBeLessThan(1e-7);
    model.style(null, null, new Set(["chamber"]), false, "high", palette, new Map(), []);
    expect(apex.group.visible).toBe(false);
  });
  it("applies and clears tints about each structure's own centroid", () => {
    const wall = model.parts.get("left_ventricle")!;
    const center = wall.mesh.localToWorld(wall.surface.center.clone());
    model.style(null, null, new Set(), false, "high", palette, new Map([[wall.entry.id, { color: "#aa5500", scale: 1.2, opacity: 0.6 }]]), []);
    expect(wall.physical.color.getHexString()).toBe("aa5500");
    expect(wall.physical.opacity).toBe(0.6);
    expect(wall.mesh.localToWorld(wall.surface.center.clone()).distanceTo(center)).toBeLessThan(1e-7);
    model.style(null, null, new Set(), false, "high", palette, new Map(), []);
    expect(wall.physical.opacity).toBe(1);
    expect(wall.group.scale.toArray()).toEqual([1, 1, 1]);
  });
});

it("keeps the Node fixture out of browser source imports", () => {
  const modules = import.meta.glob<string>("/src/**/*.{ts,tsx}", {query:"?raw",import:"default",eager:true});
  for (const [path,source] of Object.entries(modules)) {
    if (path.startsWith("/src/test/") || /\.test\.tsx?$/.test(path)) continue;
    expect(source,path).not.toMatch(/(?:from\s*|import\s*\(?\s*)["'](?:node:|[^"']*\/test\/)/);
  }
});
