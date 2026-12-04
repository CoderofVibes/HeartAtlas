import type { StructureContent } from "./types";
import { chambers } from "./structures/chambers";
import { valves } from "./structures/valves";
import { papillary } from "./structures/papillary";
import { greatArteries } from "./structures/greatArteries";
import { greatVeins } from "./structures/greatVeins";
import { coronaryArteries } from "./structures/coronaryArteries";
import { coronaryVeins } from "./structures/coronaryVeins";
import { conduction } from "./structures/conduction";
import { nerves } from "./structures/nerves";
import { landmarks } from "./structures/landmarks";

export const STRUCTURES: StructureContent[] = [
  ...chambers,
  ...valves,
  ...papillary,
  ...greatArteries,
  ...greatVeins,
  ...coronaryArteries,
  ...coronaryVeins,
  ...conduction,
  ...nerves,
  ...landmarks,
];

export const STRUCTURE_BY_ID: Record<string, StructureContent> =
  Object.fromEntries(STRUCTURES.map((entry) => [entry.id, entry]));
