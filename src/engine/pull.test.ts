import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { Box3, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from "three";
import { DISEASE_BY_ID } from "../app/content";
import { conditionPose } from "../features/conditions/pose";
import { loadTestHeart } from "../test/heartFixture";
import { HeartModel, tissueToken } from "./model";
import { DragPlane, PartPulls } from "./pull";

let model: HeartModel, pulls: PartPulls;
const changed = vi.fn();
const plane = [new Plane(new Vector3(1, 0, 0))];
const rest = new Map<string, Box3>();
const palette: Record<string, string> = {};
const lv = "left_ventricle", valve = "mitral_valve";
function style(selection: string | null = null) {
  model.style(selection, null, new Set(), false, "high", palette, new Map(), plane, pulls.offsets);
}
function expectBox(box: Box3, expected: Box3) {
  expect(box.min.distanceTo(expected.min)).toBeLessThan(1e-12);
  expect(box.max.distanceTo(expected.max)).toBeLessThan(1e-12);
}
beforeAll(async () => {
  model = await loadTestHeart();
  for (const part of model.parts.values()) palette[tissueToken(part.entry)] = "#999999";
  pulls = new PartPulls(model, changed);
  style();
  for (const [id, part] of model.parts) rest.set(id, part.worldBounds.clone());
});
beforeEach(() => {
  model.setPose();
  pulls = new PartPulls(model, changed);
  changed.mockClear(); style();
});
afterAll(() => model?.dispose());

it("translates only the dragged mesh and its anchored pins in world space", () => {
  const offset = new Vector3(0.73, -0.19, 0.45);
  const wall = model.parts.get(lv)!, pin = model.parts.get("cardiac_apex")!;
  const pinTip = pin.mesh.localToWorld(pin.pin!.clone());
  const homeMatrix = wall.mesh.matrixWorld.clone();
  pulls.move(lv, offset);
  style(valve);
  for (const [id, part] of model.parts) {
    const box = rest.get(id)!;
    if (id === lv || part.entry.anchor?.structureId === lv) expectBox(part.worldBounds, box.clone().translate(offset));
    else expect(part.worldBounds.equals(box), id).toBe(true);
  }
  expect(pin.mesh.localToWorld(pin.pin!.clone()).distanceTo(pinTip.add(offset))).toBeLessThan(1e-12);
  expect(wall.mesh.material).toBe(wall.ghost);
  expect(wall.mesh.material.clippingPlanes).toBeNull();
  const home = wall.homeGhost!;
  expect(home.visible).toBe(true);
  expect(home.material.opacity).toBeLessThan(wall.ghost.opacity);
  expectBox(home.geometry.boundingBox!.clone().applyMatrix4(home.matrixWorld),
    wall.surface.bounds.clone().applyMatrix4(homeMatrix));
  expect(new Raycaster().intersectObject(home)).toHaveLength(0);
  expect(changed.mock.calls).toEqual([[[lv], true]]);
});

it("pulls radially, eases home in 350 ms, and reassembles interrupted flights exactly", () => {
  const wall = model.parts.get(lv)!;
  const direction = wall.worldBounds.getCenter(new Vector3()).sub(model.root.localToWorld(model.anatomy.heart.clone())).normalize();
  pulls.pullOut(lv, 0);
  pulls.advance(350); style();
  const travel = direction.multiplyScalar(1.2 * model.radius);
  expectBox(wall.worldBounds, rest.get(lv)!.clone().translate(travel));
  pulls.putBack(lv, 400); pulls.advance(575); style();
  expectBox(wall.worldBounds, rest.get(lv)!.clone().translate(travel.multiplyScalar(0.125)));
  pulls.advance(750); style();
  expect(wall.worldBounds.equals(rest.get(lv)!)).toBe(true);
  expect(wall.homeGhost!.visible).toBe(false);
  pulls.pullOut(lv, 800); pulls.pullOut(valve, 800);
  pulls.advance(920); style();
  pulls.reassemble(920); pulls.advance(Infinity); style();
  for (const [id, part] of model.parts) expect(part.worldBounds.equals(rest.get(id)!)).toBe(true);
  expect(pulls.offsets.size).toBe(0);
  expect(pulls.animating).toBe(false);
  expect(changed.mock.lastCall).toEqual([[lv, valve], false]);
});

it("limits pulling to scanned mesh structures", () => {
  for (const part of model.parts.values()) {
    const id = part.entry.id;
    pulls.pullOut(id, 0);
    pulls.move(id, new Vector3(1, 0, 0));
    expect(pulls.offsets.has(id), id).toBe(part.entry.kind === "mesh");
  }
  expect(pulls.offsets.size).toBe(46);
});

it("holds an in-flight part under the pointer and resumes only a stationary press", () => {
  pulls.pullOut(lv, 0); pulls.advance(100);
  const held = pulls.offsets.get(lv)!.clone();
  const resume = pulls.hold(lv, 100)!;
  pulls.advance(600);
  expect(pulls.offsets.get(lv)!.equals(held)).toBe(true);
  resume(600); pulls.advance(600);
  expect(pulls.offsets.get(lv)!.equals(held)).toBe(true);
  pulls.advance(650);
  expect(pulls.offsets.get(lv)!.length()).toBeGreaterThan(held.length());
  pulls.hold(lv, 650);
  const drop = new Vector3(-0.6, -0.1, 0.4);
  pulls.move(lv, drop); pulls.advance(1000);
  expect(pulls.offsets.get(lv)!.equals(drop)).toBe(true);
  expect(pulls.animating).toBe(false);
});

it("maps off-centre pointer motion exactly into an oblique camera-facing plane on a second drag", () => {
  const camera = new PerspectiveCamera(34, 1.6, 0.01, 80);
  const center = rest.get(lv)!.getCenter(new Vector3()), initial = new Vector3(0.25, 0.3, -0.05);
  center.add(initial);
  camera.position.set(2, 1.8, -3); camera.lookAt(center); camera.updateMatrixWorld();
  const facing = camera.getWorldDirection(new Vector3()), raycaster = new Raycaster(), drag = new DragPlane();
  const from = new Vector2(0.13, -0.08), to = new Vector2(-0.42, 0.31);
  raycaster.setFromCamera(from, camera);
  const grab = raycaster.ray.intersectPlane(new Plane().setFromNormalAndCoplanarPoint(facing, center), new Vector3())!;
  expect(drag.begin(center, facing, raycaster.ray, initial)).toBe(true);
  raycaster.setFromCamera(to, camera);
  const delta = drag.offset(raycaster.ray, new Vector3())!.sub(initial);
  expect(Math.abs(delta.dot(facing))).toBeLessThan(1e-12);
  const screen = grab.add(delta).project(camera);
  expect(screen.x).toBeCloseTo(to.x, 12);
  expect(screen.y).toBeCloseTo(to.y, 12);
});

it("adds pull translation to the posed geometry and preserves it when the condition clears", () => {
  const wall = model.parts.get(lv)!;
  model.setPose(conditionPose(model, DISEASE_BY_ID["dilated-cardiomyopathy"]));
  style();
  const posed = wall.worldBounds.clone(), offset = new Vector3(-0.4, 0.6, 0.2);
  expect(posed.equals(rest.get(lv)!)).toBe(false);
  const point = wall.posedSurface!.points[0], before = wall.mesh.localToWorld(point.clone());
  pulls.move(lv, offset); style();
  expectBox(wall.worldBounds, posed.clone().translate(offset));
  expect(wall.mesh.localToWorld(point.clone()).distanceTo(before.add(offset))).toBeLessThan(1e-12);
  model.setPose(); style();
  expectBox(wall.worldBounds, rest.get(lv)!.clone().translate(offset));
});
