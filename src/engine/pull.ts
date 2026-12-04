import { Plane, Ray, Vector3 } from "three";
import type { StructureId } from "../data/types";
import type { HeartModel } from "./model";

/** Keep the initial grab point under the pointer, including on subsequent drags of the same part. */
export class DragPlane {
  private plane = new Plane();
  private start = new Vector3();
  private initial = new Vector3();

  begin(center: Vector3, facing: Vector3, ray: Ray, offset?: Vector3) {
    this.plane.setFromNormalAndCoplanarPoint(facing, center);
    if (offset) this.initial.copy(offset); else this.initial.set(0, 0, 0);
    return !!ray.intersectPlane(this.plane, this.start);
  }
  offset(ray: Ray, target: Vector3) {
    return ray.intersectPlane(this.plane, target) && target.sub(this.start).add(this.initial);
  }
}

type Change = (ids: readonly StructureId[], pulled: boolean) => void;

/** Session-local world-space translations. The engine advances animations on its usual render frame. */
export class PartPulls {
  readonly offsets = new Map<StructureId, Vector3>();
  private flights = new Map<StructureId, { from: Vector3; to: Vector3; start: number }>();
  constructor(private model: HeartModel, private changed: Change) {}

  get animating() { return this.flights.size > 0; }
  hold(id: StructureId, now: number) {
    const flight = this.flights.get(id);
    if (!flight) return;
    this.flights.delete(id);
    return (released: number) => {
      flight.start += released - now;
      this.flights.set(id, flight);
    };
  }

  move(id: StructureId, offset: Vector3) {
    const current = this.offsets.get(id);
    if (offset.lengthSq() === 0) {
      if (this.offsets.delete(id)) this.changed([id], false);
    } else if (current) current.copy(offset);
    else if (this.model.parts.get(id)?.entry.kind === "mesh") {
      this.offsets.set(id, offset.clone());
      this.changed([id], true);
    }
  }
  pullOut(id: StructureId, now: number) {
    const part = this.model.parts.get(id);
    if (part?.entry.kind !== "mesh" || this.offsets.has(id)) return;
    const center = this.model.root.localToWorld(this.model.displayAnatomy.heart.clone());
    const to = part.worldBounds.getCenter(new Vector3()).sub(center);
    if (!to.lengthSq()) to.set(1, 0, 0);
    to.setLength(1.2 * this.model.radius);
    this.offsets.set(id, new Vector3());
    this.flights.set(id, { from: new Vector3(), to, start: now });
    this.changed([id], true);
    return to;
  }
  putBack(id: StructureId, now: number) {
    const current = this.offsets.get(id);
    if (current && this.flights.get(id)?.to.lengthSq() !== 0)
      this.flights.set(id, { from: current.clone(), to: new Vector3(), start: now });
  }
  reassemble(now: number) {
    for (const id of this.offsets.keys()) this.putBack(id, now);
  }
  advance(now: number) {
    const home: StructureId[] = [];
    for (const [id, flight] of this.flights) {
      const t = Math.min(1, Math.max(0, (now - flight.start) / 350));
      const offset = this.offsets.get(id)!;
      if (t < 1) offset.lerpVectors(flight.from, flight.to, 1 - (1 - t) ** 3);
      else {
        this.flights.delete(id);
        if (flight.to.lengthSq()) offset.copy(flight.to);
        else { this.offsets.delete(id); home.push(id); }
      }
    }
    if (home.length) this.changed(home, false);
  }
}
