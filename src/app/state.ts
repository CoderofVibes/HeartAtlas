import { computed, effect, signal } from "@preact/signals";
import { CATALOG, CATALOG_BY_ID } from "../data/catalog";
import type { StructureCategory } from "../data/types";
import type { HeartEngine, DisplayState, Status } from "../engine/HeartEngine";
import type { View } from "../engine/camera";
import { tissueToken, type Quality } from "../engine/model";
import { DISEASE_BY_ID } from "./content";
import { route, type Route } from "./router";

function preference<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  if (typeof window === "undefined") return signal<T>(fallback);
  let value = fallback;
  try {
    const stored = window.localStorage.getItem("heart-atlas." + key) as T;
    if (allowed.includes(stored)) value = stored;
  } catch { /* Storage can be unavailable on a managed device. */ }
  const pref = signal<T>(value);
  effect(() => {
    const next = pref.value;
    try { window.localStorage.setItem("heart-atlas." + key, next); } catch { /* Keep the in-memory preference. */ }
  });
  return pref;
}

export const theme = preference("theme", "dark", ["dark", "light"] as const);
export const quality = preference<Quality>("quality", "high", ["high", "low"]);
export const labels = preference("labels", "off", ["on", "off"] as const);
export const activeCondition = signal<string | null>(null);
export const disease = computed(() => activeCondition.value ? DISEASE_BY_ID[activeCondition.value] : undefined);
effect(() => {
  const current = route.value;
  if (current.mode === "conditions") activeCondition.value = current.segments[0] ?? null;
});
export function clearCondition() {
  if (route.peek().mode === "conditions") location.hash = "#/conditions";
  activeCondition.value = null;
}
// Heartbeat and the condition library have no structure segment in their routes.
const inspected = signal<{ route: Route; id: string } | null>(null);
export const selection = computed(() => {
  const current = route.value, { mode, segments } = current;
  if (inspected.value?.route === current) return inspected.value.id;
  if (mode === "conditions") return segments[1] ?? null;
  return mode === "explore" ? segments[0] ?? null : null;
});
export const selectedEntry = computed(() => CATALOG_BY_ID[selection.value ?? ""]);
export const hidden = signal<ReadonlySet<StructureCategory>>(new Set());
export const xray = signal(false);
export const cut = signal<DisplayState["cut"]>({ plane: null, depth: 0, flip: false });
export const viewName = signal<View | "free">("anterior");
export const status = signal<Status>("loading");
export const viewer = signal<HeartEngine | undefined>(undefined);
export const pulledIds = signal<ReadonlySet<string>>(new Set());
export const pullAnnouncement = signal("");
effect(() => { route.value; selection.value; pullAnnouncement.value = ""; });
export function onPullChange(ids: readonly string[], pulled: boolean) {
  const next = new Set(pulledIds.peek());
  for (const id of ids) {
    if (pulled) next.add(id); else next.delete(id);
  }
  pulledIds.value = next;
  pullAnnouncement.value = ids.map(id => CATALOG_BY_ID[id].name + (pulled ? " pulled out." : " put back.")).join(" ");
}
export const drawer = signal(false);
export const sheet = signal(false);

export function toggleLayer(category: StructureCategory) {
  const next = new Set(hidden.value);
  if (next.has(category)) next.delete(category); else {
    next.add(category);
    const entry = selectedEntry.value;
    if (entry?.category === category || (entry?.anchor && CATALOG_BY_ID[entry.anchor.structureId].category === category)) select(null);
  }
  hidden.value = next;
}
export function select(id: string | null) {
  drawer.value = false;
  if (id) {
    sheet.value = true;
    const entry = CATALOG_BY_ID[id], category = entry?.category;
    if (entry?.anchor) {
      const parent = CATALOG_BY_ID[entry.anchor.structureId].category;
      if (hidden.value.has(parent)) toggleLayer(parent);
    }
    if (hidden.value.has(category)) toggleLayer(category);
  }
  const current = route.peek();
  if (current.mode === "heartbeat" || (current.mode === "conditions" && !current.segments.length)) {
    if (id && selection.peek() === id) viewer.value?.frameStructure(id);
    inspected.value = id ? { route: current, id } : null;
    return;
  }
  const base = route.value.mode === "conditions" && activeCondition.value ? "#/conditions/" + activeCondition.value : "#/explore";
  const hash = base + (id ? "/" + id : "");
  if (location.hash !== hash) location.hash = hash;
  else if (id) viewer.value?.frameStructure(id);
}
effect(() => {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme.value;
  const css = getComputedStyle(document.documentElement);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", css.getPropertyValue("--bg").trim() || (theme.value === "light" ? "#f4f6f9" : "#0b0f14"));
});
const palette = computed(() => {
  theme.value;
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries([...new Set(CATALOG.map(tissueToken))].map(key => [key, css.getPropertyValue("--" + key).trim()]));
});
export function displayState(): DisplayState {
  return { selection: selection.value, hidden: hidden.value, xray: xray.value, cut: cut.value,
    labels: labels.value === "on", quality: quality.value, palette: palette.value };
}
