import { signal } from "@preact/signals";
import { CATALOG_BY_ID } from "../data/catalog";

export interface Route { mode: string; segments: string[] }
export interface RouteDefinition { id: string; validate?: (segments: string[]) => boolean; enter?: () => void; leave?: () => void }
export const route = signal<Route>({ mode: "explore", segments: [] });
export const validExplore = (segments: string[]) => !segments.length || (segments.length === 1 && Object.hasOwn(CATALOG_BY_ID, segments[0]));
export function parseHash(hash: string, modes: RouteDefinition[]): Route {
  const [id, ...segments] = hash.replace(/^#\/?/, "").split("/");
  const mode = modes.find(m => m.id === id);
  if (!mode) return { mode: "explore", segments: [] };
  return { mode: mode.id, segments: segments.every(Boolean) && (!mode.validate || mode.validate(segments)) ? segments : [] };
}
export function startRouter(modes: RouteDefinition[]) {
  let current: RouteDefinition | undefined;
  const read = () => {
    const next = parseHash(location.hash, modes);
    const canonical = "#/" + [next.mode, ...next.segments].join("/");
    if (location.hash !== canonical) history.replaceState(history.state, "", canonical);
    const mode = modes.find(m => m.id === next.mode)!;
    if (mode !== current) current?.leave?.();
    route.value = next;
    if (mode !== current) mode.enter?.();
    current = mode;
  };
  read();
  window.addEventListener("hashchange", read);
  return () => { window.removeEventListener("hashchange", read); current?.leave?.(); };
}
