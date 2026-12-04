import { computed, signal } from "@preact/signals";
import { RHYTHM_BY_ID } from "../../app/content";
import { route } from "../../app/router";
import { disease, hidden } from "../../app/state";
import { RhythmModel } from "./rhythmModel";

export const rhythm = computed(() => {
  const id = route.value.mode === "heartbeat" && route.value.segments[0] || disease.value?.rhythmIds[0] || "sinus-rhythm";
  return RHYTHM_BY_ID[id];
});
export const rateOverride = signal<RhythmModel | null>(null);
export const model = computed(() => {
  const r = rhythm.value, override = rateOverride.value;
  return override?.rhythm === r ? override : new RhythmModel(r);
});
export const showConduction = computed(() => !hidden.value.has("conduction"));
export function interpretation() {
  const m = model.value;
  if (m.rate === m.rhythm.rate) return m.rhythm.interpretation;
  // The supplied interpretation describes the representative strip. Identify its original rate explicitly.
  return [`The adjusted sinus rate is ${m.rate} bpm. The following steps describe the reference strip at ${m.rhythm.rate} bpm.`, ...m.rhythm.interpretation];
}
