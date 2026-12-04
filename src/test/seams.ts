import type { Vector3 } from "three";
import type { HeartModel, Part } from "../engine/model";

const tolerance = 0.0005;
interface Vertex { part: Part; i: number; p: Vector3 }
/** Build once per specimen. Search all 27 neighbouring cells, including duplicated
 * vertices, across scanned meshes, schematic overlays and landmark pins. */
export function restSeams(model: HeartModel) {
  const cells = new Map<string, Vertex[]>(), pairs: [Vertex, Vertex][] = [];
  for (const part of model.parts.values()) {
    const vertices = part.surface.points.map((p,i) => ({ part, i, p }));
    for (const v of vertices) {
      const x = Math.floor(v.p.x/tolerance), y = Math.floor(v.p.y/tolerance), z = Math.floor(v.p.z/tolerance);
      for (let dz=-1; dz<=1; dz++) for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) {
        const cell = cells.get([x+dx,y+dy,z+dz].join(","));
        if (cell) for (const u of cell) if (u.p.distanceToSquared(v.p) <= tolerance**2) pairs.push([u,v]);
      }
    }
    for (const v of vertices) {
      const key = [v.p.x,v.p.y,v.p.z].map(n => Math.floor(n/tolerance)).join(",");
      const cell = cells.get(key);
      if (cell) cell.push(v); else cells.set(key,[v]);
    }
  }
  return pairs;
}

/** Measures the actual deformed edges and pair distances, in atlas mm. Uses the
 * stricter 1 mm limit for every contact, including the leaflet free edges. */
export function measurePose(model: HeartModel, seams: ReturnType<typeof restSeams>, pose: (part: Part, i: number) => Vector3) {
  const positions = new Map<Part, Vector3[]>();
  let gap = 0, edge = 0, move = 0, gapParts = "", edgePart = "";
  for (const part of model.parts.values()) {
    const { points, indices } = part.surface;
    const after = points.map((p,i) => {
      const q = pose(part,i);
      move = Math.max(move,p.distanceTo(q)*1000);
      return q;
    });
    positions.set(part,after);
    for (let f=0; f<indices.length; f+=3) for (let j=0; j<3; j++) {
      const a = indices[f+j], b = indices[f+(j+1)%3], length = points[a].distanceTo(points[b]);
      const next = after[a].distanceTo(after[b]);
      const ratio = length ? next/length : next === 0 ? 1 : Infinity;
      if (ratio > edge) { edge = ratio; edgePart = part.entry.id; }
    }
  }
  for (const [a,b] of seams) {
    const d = positions.get(a.part)![a.i].distanceTo(positions.get(b.part)![b.i])*1000;
    if (d > gap) { gap = d; gapParts = a.part.entry.id+" / "+b.part.entry.id; }
  }
  return { gap, edge, move, gapParts, edgePart };
}

