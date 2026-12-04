import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HeartModel } from "../engine/model";

/** Node fixture using the production GLB, mesh transforms, and schematic geometry. */
export async function loadTestHeart() {
  const bytes = readFileSync(new URL("../../public/models/heart.glb", import.meta.url));
  const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  return new HeartModel(gltf.scene);
}
