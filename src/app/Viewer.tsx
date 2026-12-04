import { effect } from "@preact/signals";
import { useEffect, useRef, useState } from "preact/hooks";
import { CATALOG_BY_ID } from "../data/catalog";
import { HeartEngine } from "../engine/HeartEngine";
import { displayState, drawer, onPullChange, pulledIds, select, selection, status, viewer, viewName } from "./state";
import { MODES } from "./modes";
import { route } from "./router";
import { Toolbar } from "./Toolbar";
import { Icon } from "./Icons";

export function Viewer() {
  const canvas = useRef<HTMLCanvasElement>(null), labels = useRef<HTMLDivElement>(null), tooltip = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  // HMR also disposes (and loses) the old context, so a replacement class needs a new canvas.
  const generation = useRef({ engine: HeartEngine, number: 0 });
  if (generation.current.engine !== HeartEngine) generation.current = { engine: HeartEngine, number: generation.current.number + 1 };
  useEffect(() => {
    const tip = tooltip.current!;
    const engine = HeartEngine.create(canvas.current!, labels.current!, displayState(), {
      onPick(id, pulling) {
        if (pulling || selection.peek()) select(id);
        else MODES.find(m => m.id === route.peek().mode)?.onPick?.(id);
      },
      onPullChange,
      onStatus: s => { status.value = s; }, onView: view => { viewName.value = view; },
      onHover(id, { x, y, width, height }) {
        tip.hidden = !id;
        if (id) {
          const entry = CATALOG_BY_ID[id];
          tip.textContent = entry.name + (entry.kind === "mesh" ? "" : " · " + entry.kind);
          // Anchor at the pointer and open inward near the right or lower edge of the canvas.
          tip.style.transform = `translate3d(${x}px,${y}px,0) translate(${x > width / 2 ? "calc(-100% - 12px)" : "12px"}, ${y > height - 80 ? "calc(-100% - 12px)" : "14px"})`;
        }
        canvas.current!.classList.toggle("over-structure", !!id);
      },
    });
    viewer.value = engine;
    const stop = effect(() => { const state = displayState(); engine?.setState(state); });
    return () => { stop(); viewer.value = undefined; engine?.dispose(); pulledIds.value = new Set(); };
  }, [attempt, HeartEngine]);
  const s = status.value;
  const [lostRetry, setLostRetry] = useState(false);
  useEffect(() => {
    setLostRetry(false);
    if (s !== "lost") return;
    const timer = window.setTimeout(() => setLostRetry(true), 5000);
    return () => clearTimeout(timer);
  }, [s, attempt]);
  const mode = MODES.find(m => m.id === route.value.mode)!;
  const Scene = mode.scene, Strip = mode.strip;
  return <main id="viewer" class="viewer" tabIndex={-1} aria-label="Heart anatomy viewer">
    <div class="model-stage">
    <canvas key={attempt + "-" + generation.current.number} ref={canvas} tabIndex={0} aria-label="3D heart. Use arrow keys to orbit, plus and minus to zoom, and zero to reset." />
    <div ref={labels} class="scene-labels" aria-hidden="true" hidden={s !== "ready"} />
    {Scene && s === "ready" && <Scene />}
    <div class="stage-head">
      <button class="drawer-button" onClick={() => { drawer.value = true; }}><Icon name="list" />{mode.browserLabel ?? "Structures"}</button>
      {s === "ready" && <span class="orientation"><Icon name="explore" size={16} />{viewName.value === "free" ? "Free view" : viewName.value[0].toUpperCase() + viewName.value.slice(1) + " view"}</span>}
    </div>
    <div class="hover-label" ref={tooltip} hidden />
    {s === "ready" ? <Toolbar /> : <div class="viewer-message" role="status">
      <span class="status-icon"><Icon name={s === "loading" ? "atlas" : "info"} size={26} /></span>
      <h2>{s === "loading" ? "Loading the model…" : s === "lost" ? "Graphics connection lost" : s === "model-error" ? "Model unavailable" : "3D view unavailable"}</h2>
      {s !== "loading" && <p>{s === "lost" ? "The viewer will resume when the graphics connection returns." : s === "model-error"
        ? "The heart model could not be loaded." : "This browser could not start WebGL."} {mode.id === "heartbeat" ? "The ECG and rhythm controls remain available." : mode.id === "conditions"
          ? "The condition library and clinical details remain available." : "You can still explore the structure list."}</p>}
      {(s === "model-error" || s === "unavailable" || (s === "lost" && lostRetry)) && <button class="text-button" onClick={() => setAttempt(n => n + 1)}>Try again</button>}
    </div>}
    </div>{Strip && <Strip />}
  </main>;
}
