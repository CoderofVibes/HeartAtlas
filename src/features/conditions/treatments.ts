import { CATALOG, CATALOG_BY_ID } from "../../data/catalog";
import type { Disease, StructureEffect, VisualChange } from "../../data/types";
import type { Tint } from "../../engine/model";

type Treatment = Tint & { growth?: number; thickness?: number; narrowing?: number; glyph?: "pinch" | "block" | "jet"; pattern?: "mottle" | "shimmer" };
type Recipe = (strength: number, amount: number) => Treatment;

// Strength blends the colour with the tissue token and scales both geometry and surface cues.
const recipes: Record<VisualChange["type"], Recipe> = {
  dilate: (s, a) => ({ growth: 0.2 * a * s, color: "#cc7272" }),
  congested: s => ({ growth: 0.18 * s, color: "#625079" }),
  hypertrophy: (s, a) => ({ thickness: 0.0035 * a * s, color: "#6e302b" }),
  narrow: (s, a) => ({ narrowing: Math.min(0.8, a * s), color: "#bd915d", glyph: "pinch" }),
  ischemia: () => ({ color: "#776979" }),
  infarct: () => ({ color: "#ccbaaa", pattern: "mottle" }),
  inflamed: s => ({ color: "#eb3436", emissive: s > 0.8 ? "#6e1616" : "#491010" }),
  calcified: () => ({ color: "#eeead7" }),
  regurgitant: () => ({ color: "#ad7087", glyph: "jet" }),
  fibrillating: () => ({ color: "#b474a3", pattern: "shimmer" }),
  blocked: () => ({ color: "#de673e", glyph: "block" }),
  hypokinetic: () => ({ color: "#817877" }),
};

export function treatment(effect: StructureEffect): Treatment {
  const strength = effect.severity / 3, change = effect.change;
  return { mix: 0.4 + 0.6 * strength, ...(change ? recipes[change.type](strength, "amount" in change ? change.amount : 1)
    : { color: "#d69277" }) };
}

export function conditionTints(disease: Disease) {
  const result = new Map<string, Treatment>(CATALOG.map(e => [e.id, { opacity: 0.49, desaturate: 0.78 }]));
  // Direct involvement takes precedence when two landmarks share a parent with its own effect.
  for (const effect of disease.affected) {
    const anchor = CATALOG_BY_ID[effect.structureId].anchor;
    if (anchor) result.set(anchor.structureId, treatment(effect));
  }
  for (const effect of disease.affected) result.set(effect.structureId, treatment(effect));
  return result;
}
