import { CLINICAL_SOURCES } from "../data/sources.clinical";
import { ANATOMY_SOURCES } from "../data/sources.anatomy";
import { STRUCTURE_BY_ID } from "../data/structures";
import type { Source, SourceId, StructureContent, StructureId } from "../data/types";

export { DISEASES, DISEASE_BY_ID } from "../data/diseases";
export { RHYTHMS, RHYTHM_BY_ID } from "../data/rhythms";

/** The one place the UI reads written content from. */
const SOURCES: Record<SourceId, Source> = Object.fromEntries([...ANATOMY_SOURCES, ...CLINICAL_SOURCES].map((s) => [s.id, s]));

export function getStructureContent(id: StructureId): StructureContent | undefined {
  return Object.hasOwn(STRUCTURE_BY_ID, id) ? STRUCTURE_BY_ID[id] : undefined;
}
export function getSource(id: SourceId): Source | undefined {
  return Object.hasOwn(SOURCES, id) ? SOURCES[id] : undefined;
}
