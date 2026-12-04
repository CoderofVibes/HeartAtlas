#!/usr/bin/env node
// Build public/models/heart.glb: the heart (chambers, septum, valves, papillary muscles) plus only the heart's own
// vessels cut out of the whole-body vasculature model. Pure Node, no dependencies.
//
//   node tools/build-model.mjs
//
// Sources (NIH HuBMAP Human Reference Atlas, CC BY 4.0, Visible Human Female), kept in source-models/ and not published:
//   source-models/3d-vh-f-heart.glb               https://cdn.humanatlas.io/digital-objects/ref-organ/heart-female/latest/assets/3d-vh-f-heart.glb
//   source-models/3d-vh-f-blood-vasculature.glb   https://cdn.humanatlas.io/digital-objects/ref-organ/blood-vasculature-female/latest/assets/3d-vh-f-blood-vasculature.glb
//
// Output: one flat list of mesh nodes under a root node "heart". Node names are the atlas names without the "VH_F_"
// prefix (for example "left_ventricle", "right_coronary_artery"). Each node has extras.source = "heart" | "vasculature"
// and extras.atlasName = the original name. Only POSITION, NORMAL and indices are kept; transforms are baked in.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HEART = path.join(root, "source-models", "3d-vh-f-heart.glb");
const VESSELS = path.join(root, "source-models", "3d-vh-f-blood-vasculature.glb");
const OUT = path.join(root, "public", "models", "heart.glb");

// Vessels to take from the vasculature model. Abdominal and neck segments (the "_b" pieces) are left out on purpose.
const VESSEL_NODES = [
  "VH_F_ascending_aorta", "VH_F_aortic_arch", "VH_F_descending_aorta_a",
  "VH_F_brachiocephalic_artery_a", "VH_F_left_common_carotid_artery_a", "VH_F_left_subclavian_artery_a",
  "VH_F_pulmonary_trunk", "VH_F_pulmonary_artery_L", "VH_F_pulmonary_artery_R",
  "VH_F_pulmonary_vein_L_sup", "VH_F_pulmonary_vein_L_inf", "VH_F_pulmonary_vein_R_sup", "VH_F_pulmonary_vein_R_inf",
  "VH_F_superior_vena_cava", "VH_F_inferior_vena_cava_a",
  "VH_F_left_coronary_artery", "VH_F_left_anterior_descending_artery", "VH_F_diagonal_branch_of_left_anterior_descending_artery",
  "VH_F_left_circumflex_artery", "VH_F_left_marginal_branch", "VH_F_posterior_left_ventricular_branch",
  "VH_F_left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery",
  "VH_F_right_coronary_artery", "VH_F_right_marginal_artery",
  "VH_F_coronary_sinus", "VH_F_great_cardiac_vein", "VH_F_middle_cardiac_vein", "VH_F_small_cardiac_vein",
  "VH_F_anterior_cardiac_vein", "VH_F_left_marginal_vein", "VH_F_posterior_vein_of_left_ventricle", "VH_F_oblique_vein_of_left_atrium",
];

function readGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB: " + file);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
  const binStart = 20 + jsonLen + 8;
  const binLen = buf.readUInt32LE(20 + jsonLen);
  return { json, bin: buf.subarray(binStart, binStart + binLen) };
}

const COMPONENTS = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const TYPE_SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

// Read an accessor into a plain typed array (handles byteStride and unaligned offsets).
function readAccessor({ json, bin }, index) {
  const acc = json.accessors[index];
  if (acc.sparse) throw new Error("Sparse accessors are not supported");
  const view = json.bufferViews[acc.bufferView];
  const [Ctor, bytes] = COMPONENTS[acc.componentType];
  const size = TYPE_SIZE[acc.type];
  const stride = view.byteStride || bytes * size;
  const start = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Ctor(acc.count * size);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const get = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[acc.componentType];
  for (let i = 0; i < acc.count; i++) for (let k = 0; k < size; k++) out[i * size + k] = dv[get](start + i * stride + k * bytes, true);
  return out;
}

// 4x4 column-major helpers, enough to bake node transforms.
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function local(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}
const isIdentity = (m) => m.every((v, i) => Math.abs(v - IDENTITY[i]) < 1e-9);

function collect(glb, wanted, source) {
  const { json } = glb;
  const parent = new Map();
  json.nodes.forEach((n, i) => (n.children || []).forEach((c) => parent.set(c, i)));
  const world = (i) => (parent.has(i) ? mul(world(parent.get(i)), local(json.nodes[i])) : local(json.nodes[i]));
  const parts = [];
  json.nodes.forEach((n, i) => {
    if (n.mesh === undefined || (wanted && !wanted.includes(n.name))) return;
    const m = world(i);
    const prims = json.meshes[n.mesh].primitives;
    if (prims.length !== 1 || (prims[0].mode !== undefined && prims[0].mode !== 4)) throw new Error("Unexpected primitive layout in " + n.name);
    const pos = Float32Array.from(readAccessor(glb, prims[0].attributes.POSITION));
    const nor = prims[0].attributes.NORMAL !== undefined ? Float32Array.from(readAccessor(glb, prims[0].attributes.NORMAL)) : null;
    const idx = prims[0].indices !== undefined ? Uint32Array.from(readAccessor(glb, prims[0].indices)) : Uint32Array.from({ length: pos.length / 3 }, (_, k) => k);
    if (!isIdentity(m)) {
      for (let v = 0; v < pos.length; v += 3) {
        const [x, y, z] = [pos[v], pos[v + 1], pos[v + 2]];
        pos[v] = m[0] * x + m[4] * y + m[8] * z + m[12]; pos[v + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; pos[v + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        if (nor) { // rotation and uniform scale only is assumed for normals; they are renormalised
          const [a, b, c] = [nor[v], nor[v + 1], nor[v + 2]];
          const nx = m[0] * a + m[4] * b + m[8] * c, ny = m[1] * a + m[5] * b + m[9] * c, nz = m[2] * a + m[6] * b + m[10] * c, len = Math.hypot(nx, ny, nz) || 1;
          nor[v] = nx / len; nor[v + 1] = ny / len; nor[v + 2] = nz / len;
        }
      }
    }
    parts.push({ name: n.name.replace(/^VH_F_/, ""), atlasName: n.name, source, pos, nor, idx, baked: !isIdentity(m) });
  });
  if (wanted) for (const w of wanted) if (!parts.some((p) => p.atlasName === w)) throw new Error("Vessel not found in source model: " + w);
  return parts;
}

const parts = [...collect(readGlb(HEART), null, "heart"), ...collect(readGlb(VESSELS), VESSEL_NODES, "vasculature")];
const names = parts.map((p) => p.name);
if (new Set(names).size !== names.length) throw new Error("Duplicate part names");

// Write one tightly packed buffer: per part positions, normals, indices (uint16 when it fits).
const chunks = [], bufferViews = [], accessors = [], meshes = [], nodes = [];
let offset = 0;
function push(typed, target) {
  const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
  const pad = (4 - (bytes.length % 4)) % 4;
  chunks.push(bytes, Buffer.alloc(pad));
  bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target });
  offset += bytes.length + pad;
  return bufferViews.length - 1;
}
let totalTris = 0;
for (const p of parts) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let v = 0; v < p.pos.length; v += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p.pos[v + k]); max[k] = Math.max(max[k], p.pos[v + k]); }
  const attributes = {};
  accessors.push({ bufferView: push(p.pos, 34962), componentType: 5126, count: p.pos.length / 3, type: "VEC3", min, max });
  attributes.POSITION = accessors.length - 1;
  if (p.nor) { accessors.push({ bufferView: push(p.nor, 34962), componentType: 5126, count: p.nor.length / 3, type: "VEC3" }); attributes.NORMAL = accessors.length - 1; }
  const small = p.pos.length / 3 <= 65535;
  accessors.push({ bufferView: push(small ? Uint16Array.from(p.idx) : p.idx, 34963), componentType: small ? 5123 : 5125, count: p.idx.length, type: "SCALAR" });
  meshes.push({ name: p.name, primitives: [{ attributes, indices: accessors.length - 1, material: 0, mode: 4 }] });
  nodes.push({ name: p.name, mesh: meshes.length - 1, extras: { source: p.source, atlasName: p.atlasName } });
  totalTris += p.idx.length / 3;
}
nodes.push({ name: "heart", children: nodes.map((_, i) => i) });

const gltf = {
  asset: { version: "2.0", generator: "heart-atlas tools/build-model.mjs",
    copyright: "Heart and vasculature models: HuBMAP Human Reference Atlas 3D Reference Object Library (Visible Human Female), CC BY 4.0" },
  scene: 0, scenes: [{ name: "heart", nodes: [nodes.length - 1] }], nodes, meshes, accessors, bufferViews,
  materials: [{ name: "tissue", pbrMetallicRoughness: { baseColorFactor: [0.59, 0.18, 0.16, 1], metallicFactor: 0, roughnessFactor: 0.5 } }],
  buffers: [{ byteLength: offset }],
};
let jsonBuf = Buffer.from(JSON.stringify(gltf), "utf8");
jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
const bin = Buffer.concat(chunks);
const header = Buffer.alloc(12); header.write("glTF", 0, "ascii"); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + bin.length, 8);
const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length, 0); jh.write("JSON", 4, "ascii");
const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.write("BIN\0", 4, "ascii");
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, Buffer.concat([header, jh, jsonBuf, bh, bin]));
console.log(`wrote ${path.relative(root, OUT)}: ${parts.length} parts, ${Math.round(totalTris)} triangles, ${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB` +
  (parts.some((p) => p.baked) ? ` (transforms baked for ${parts.filter((p) => p.baked).length} parts)` : ""));
