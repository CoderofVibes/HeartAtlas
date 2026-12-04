import type { Fact, StructureContent } from "../types";

export function fact(label: string, value: string): Fact {
  return { label, value };
}

type Flow = NonNullable<StructureContent["bloodFlow"]>;

export function flow(oxygenation: Flow["oxygenation"], receivesFrom: string[], sendsTo: string[], note?: string): Flow {
  return { oxygenation, receivesFrom, sendsTo, note };
}

export const schematicNote = "The scan cannot resolve this tissue. Its path is a schematic illustration placed using anatomical landmarks.";
export const pinNote = "The pin marks an approximate location. The feature itself is not separately modeled.";
export const pda = "left_posterior_descending_branch_of_circumflex_branch_of_left_coronary_artery";
export const diagonal = "diagonal_branch_of_left_anterior_descending_artery";
