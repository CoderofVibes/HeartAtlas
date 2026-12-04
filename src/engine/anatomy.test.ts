import { readFileSync } from "node:fs";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Ray, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CATALOG } from "../data/catalog";
import { Anatomy, Surface, cutPlane, vec } from "./geometry";
import { generateSchematics } from "./overlays/schematics";

// The production GLB has one indexed primitive per named node and uses baked transforms.
function readAnatomy() {
  const bytes = readFileSync(new URL("../../public/models/heart.glb", import.meta.url));
  const jsonEnd = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.toString("utf8", 20, jsonEnd));
  function attribute(index: number) {
    const accessor = doc.accessors[index], view = doc.bufferViews[accessor.bufferView];
    const offset = bytes.byteOffset + jsonEnd + 8 + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    const size = accessor.type === "VEC3" ? 3 : 1;
    const ArrayType = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[accessor.componentType as number]!;
    return new BufferAttribute(new ArrayType(bytes.buffer, offset, accessor.count * size), size);
  }
  const parts: Record<string, Surface> = {};
  for (const node of doc.nodes) {
    if (node.mesh === undefined) continue;
    const primitive = doc.meshes[node.mesh].primitives[0];
    const g = new BufferGeometry().setAttribute("position", attribute(primitive.attributes.POSITION)).setIndex(attribute(primitive.indices));
    parts[node.name] = new Surface(g);
  }
  return new Anatomy(parts);
}
const anatomy = readAnatomy(), shapes = generateSchematics(anatomy);
function distanceMM(point: Vector3, id: string) { return point.distanceTo(anatomy.parts[id].nearest(point)) * 1000; }
describe("schematics on the HuBMAP specimen", () => {
  it("covers every schematic and produces deterministic finite coordinates", () => {
    expect(Object.keys(shapes).sort()).toEqual(CATALOG.filter(e => e.kind === "schematic").map(e => e.id).sort());
    expect(generateSchematics(anatomy)).toEqual(shapes);
    for (const shape of Object.values(shapes)) {
      const points = [...shape.nodes.flatMap(n => [n.center, n.radii]), ...shape.fibers.flatMap(f => f.points)];
      expect(points.length).toBeGreaterThan(0);
      expect(points.every(p => p.toArray().every(Number.isFinite))).toBe(true);
    }
  });
  it("places nodes at their atrial junctions", () => {
    const sa = shapes.sinoatrial_node.nodes[0].center, av = shapes.atrioventricular_node.nodes[0].center;
    for (const id of ["right_cardiac_atrium", "superior_vena_cava"]) expect(distanceMM(sa, id), id).toBeLessThan(6);
    for (const id of ["tricuspid_valve", "coronary_sinus"]) expect(distanceMM(av, id), id).toBeLessThan(10);
  });
  it("tracks the septum and terminates at each LV papillary muscle", () => {
    for (const id of ["right_bundle_branch", "left_bundle_branch"]) {
      const curve = new CatmullRomCurve3(shapes[id].fibers[0].points);
      expect(Math.max(...curve.getPoints(80).map(p => distanceMM(p, "interventricular_septum")))).toBeLessThan(4);
    }
    for (const [id, pap] of [["left_anterior_fascicle", "antlat"], ["left_posterior_fascicle", "posmed"]]) {
      expect(distanceMM(shapes[id].fibers[0].points.at(-1)!, "papillary_muscle_of_heart_" + pap)).toBeLessThan(8);
    }
  });
  it("runs forward and inferiorly to the septal crest, with both branches at the bifurcation", () => {
    const his = shapes.bundle_of_his.fibers[0].points;
    const [av, , crest, bifurcation] = his;
    expect(crest.z).toBeGreaterThan(av.z);
    expect(crest.y).toBeLessThan(av.y);
    expect(crest.distanceTo(bifurcation) * 1000).toBeCloseTo(10, 0);
    for (const id of ["right_bundle_branch", "left_bundle_branch"])
      expect(shapes[id].fibers[0].points[0]).toEqual(bifurcation);
  });
  it("grounds the vagal and sympathetic paths in the arch, nodes and coronary courses", () => {
    const vagus = shapes.vagus_cardiac_branches.fibers, sympathetic = shapes.sympathetic_cardiac_nerves.fibers;
    for (const f of [...vagus.slice(0, 2), ...sympathetic.slice(0, 2)])
      expect(f.points[0].y - anatomy.parts.aortic_arch.bounds.max.y).toBeCloseTo(0.04, 6);
    for (const path of [vagus, sympathetic]) {
      expect(path[2].points.at(-1)).toEqual(shapes.sinoatrial_node.nodes[0].center);
      expect(path[3].points.at(-1)).toEqual(shapes.atrioventricular_node.nodes[0].center);
    }
    const vessels = ["right_coronary_artery", "left_anterior_descending_artery", "left_circumflex_artery"];
    vessels.forEach((id, i) => {
      expect(Math.max(...sympathetic[4 + i].points.slice(2).map(p => distanceMM(p, id)))).toBeLessThan(2);
    });
  });
  it("keeps the rendered Purkinje network below its triangle budget", () => {
    const total = shapes.purkinje_fibers.fibers.reduce((sum, f) => sum + Math.max(8, f.points.length * 2) * 6 * 2, 0);
    expect(total).toBeLessThan(30000);
  });
});
describe("anatomical planes and anchors", () => {
  it("constructs the cardiac planes from the valve centers and true LV apex", () => {
    const four = cutPlane(anatomy, "four-chamber"), short = cutPlane(anatomy, "short axis"), long = cutPlane(anatomy, "long axis");
    for (const p of [anatomy.apex, anatomy.parts.mitral_valve.center, anatomy.parts.tricuspid_valve.center])
      expect(four.distanceToPoint(p)).toBeCloseTo(0, 8);
    expect(short.normal.dot(long.normal)).toBeCloseTo(0, 8);
    expect(long.normal.dot(four.normal)).toBeCloseTo(0, 8);
    expect(long.distanceToPoint(anatomy.apex)).toBeCloseTo(0, 8);
  });
  it("resolves catalog direction anchors to the last forward intersection", () => {
    for (const { anchor } of CATALOG) {
      if (!anchor?.dir) continue;
      const p = anatomy.resolveAnchor(anchor), part = anatomy.parts[anchor.structureId];
      const dir = vec(...anchor.dir).normalize(), ray = new Ray(part.center, dir);
      expect(ray.distanceToPoint(p)).toBeLessThan(1e-6);
      expect(distanceMM(p, anchor.structureId)).toBeLessThan(0.001);
      expect(part.hit(new Ray(p.clone().addScaledVector(dir, 1e-6), dir))).toBeUndefined();
    }
  });
  it("orients vessel centrelines proximally and clamps endpoint fractions", () => {
    for (const id of ["ascending_aorta", "superior_vena_cava", "pulmonary_vein_L_inf"]) {
      const first = anatomy.resolveAnchor({ structureId: id, t: -1 }), last = anatomy.resolveAnchor({ structureId: id, t: 2 });
      expect(first.distanceTo(anatomy.heart)).toBeLessThan(last.distanceTo(anatomy.heart));
      expect(first.distanceTo(last)).toBeGreaterThan(0.01);
    }
  });
});
