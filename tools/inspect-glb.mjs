#!/usr/bin/env node
// Print what is inside a .glb file: scene tree, meshes, triangle counts, bounding boxes, materials.
// Usage: node tools/inspect-glb.mjs public/models/3d-vh-f-heart.glb [--json]
// Pure Node, no dependencies. Reads only the JSON chunk (geometry bytes are not decoded).
import fs from "node:fs";

const file = process.argv[2];
const asJson = process.argv.includes("--json");
if (!file) { console.error("usage: inspect-glb.mjs <file.glb> [--json]"); process.exit(2); }

const buf = fs.readFileSync(file);
if (buf.toString("ascii", 0, 4) !== "glTF") { console.error("Not a GLB file"); process.exit(1); }
const jsonLen = buf.readUInt32LE(12);
if (buf.toString("ascii", 16, 20) !== "JSON") { console.error("First chunk is not JSON"); process.exit(1); }
const gltf = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));

const nodes = gltf.nodes ?? [], meshes = gltf.meshes ?? [], accessors = gltf.accessors ?? [], materials = gltf.materials ?? [];
const parent = new Map();
nodes.forEach((n, i) => (n.children ?? []).forEach((c) => parent.set(c, i)));

function meshStats(meshIndex) {
  const m = meshes[meshIndex];
  let tris = 0, verts = 0;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const mats = new Set(), attrs = new Set();
  for (const p of m.primitives) {
    const pos = accessors[p.attributes.POSITION];
    verts += pos.count;
    tris += (p.indices !== undefined ? accessors[p.indices].count : pos.count) / 3;
    for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], pos.min[k]); max[k] = Math.max(max[k], pos.max[k]); }
    if (p.material !== undefined) mats.add(materials[p.material]?.name ?? "#" + p.material);
    Object.keys(p.attributes).forEach((a) => attrs.add(a));
  }
  return { tris: Math.round(tris), verts, min, max, materials: [...mats], attributes: [...attrs], primitives: m.primitives.length };
}

const out = { file, asset: gltf.asset, extensionsUsed: gltf.extensionsUsed ?? [], scenes: gltf.scenes, nodeCount: nodes.length, meshCount: meshes.length,
  images: (gltf.images ?? []).length, textures: (gltf.textures ?? []).length, animations: (gltf.animations ?? []).length,
  materials: materials.map((m) => ({ name: m.name, baseColor: m.pbrMetallicRoughness?.baseColorFactor, alphaMode: m.alphaMode, doubleSided: m.doubleSided,
    metallic: m.pbrMetallicRoughness?.metallicFactor, roughness: m.pbrMetallicRoughness?.roughnessFactor, hasTexture: !!m.pbrMetallicRoughness?.baseColorTexture })),
  nodes: nodes.map((n, i) => ({ index: i, name: n.name, parent: parent.has(i) ? nodes[parent.get(i)].name : null, children: (n.children ?? []).length,
    translation: n.translation, rotation: n.rotation, scale: n.scale, matrix: n.matrix, mesh: n.mesh !== undefined ? meshStats(n.mesh) : null })) };

if (asJson) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }

const f = (v) => v.map((x) => x.toFixed(4)).join(", ");
console.log(`${file}\n  generator: ${gltf.asset?.generator}  nodes: ${out.nodeCount}  meshes: ${out.meshCount}  materials: ${materials.length}  textures: ${out.textures}  animations: ${out.animations}  extensions: ${out.extensionsUsed.join(",") || "none"}`);
let total = 0;
function walk(i, depth) {
  const n = out.nodes[i];
  const t = [n.translation && `T(${f(n.translation)})`, n.rotation && `R(${f(n.rotation)})`, n.scale && `S(${f(n.scale)})`, n.matrix && "matrix"].filter(Boolean).join(" ");
  if (n.mesh) {
    total += n.mesh.tris;
    console.log(`${"  ".repeat(depth)}- ${n.name}  [${n.mesh.tris} tris, ${n.mesh.primitives} prim, mat: ${n.mesh.materials.join("/")}, attrs: ${n.mesh.attributes.join("/")}]  bbox min(${f(n.mesh.min)}) max(${f(n.mesh.max)}) ${t}`);
  } else console.log(`${"  ".repeat(depth)}+ ${n.name} ${t}`);
  (nodes[i].children ?? []).forEach((c) => walk(c, depth + 1));
}
for (const s of gltf.scenes ?? []) for (const r of s.nodes ?? []) walk(r, 1);
console.log(`  total triangles: ${total}`);
console.log("  materials:");
for (const m of out.materials) console.log(`    ${m.name}: color ${m.baseColor ? f(m.baseColor) : "-"} alpha ${m.alphaMode ?? "OPAQUE"} doubleSided ${!!m.doubleSided} metal ${m.metallic ?? 1} rough ${m.roughness ?? 1} texture ${m.hasTexture}`);
