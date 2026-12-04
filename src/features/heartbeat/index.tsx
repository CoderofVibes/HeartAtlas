import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { RHYTHMS, RHYTHM_BY_ID } from "../../app/content";
import type { AtlasMode } from "../../app/modes";
import { InfoPanel } from "../../app/InfoPanel";
import { disease, drawer, selectedEntry, toggleLayer, viewer } from "../../app/state";
import type { Rhythm } from "../../data/types";
import { RhythmModel } from "./rhythmModel";
import { cardiacClock } from "./cardiacClock";
import { animateHeart } from "./heartScene";
import { interpretation, model, rateOverride, rhythm, showConduction } from "./state";
import { Strip } from "./Strip";
import "./styles.css";

function group(r: Rhythm) {
  if (r.id.startsWith("sinus-")) return "Sinus rhythms";
  if (r.id.includes("block") || r.id.includes("mobitz") || r.conduction.accessoryPathway) return "Conduction disorders";
  if (r.conduction.origin.startsWith("ventricular")) return "Ventricular rhythms";
  if (r.conduction.origin !== "sa-node") return "Supraventricular rhythms";
  return "Ischemia and other ECG patterns";
}
function togglePlay() { if (cardiacClock.playing) cardiacClock.pause(); else cardiacClock.play(); }
function Controls() {
  const [, refresh] = useState(0);
  useLayoutEffect(() => cardiacClock.subscribe(() => refresh(n => n + 1)), []);
  const r = rhythm.value, m = model.value;
  const [draft, setDraft] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    setDraft(null);
    return () => window.clearTimeout(timer.current);
  }, [r.id]);
  const adjustRate = (bpm: number) => {
    setDraft(bpm);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      rateOverride.value = model.peek().withSinusRate(bpm, cardiacClock.time());
      setDraft(null);
    },100);
  };
  const groups = new Map<string, Rhythm[]>();
  const associated = disease.value?.rhythmIds ?? [];
  if (associated.length) groups.set("Active condition", associated.map(id => RHYTHM_BY_ID[id]));
  for (const candidate of RHYTHMS) {
    if (associated.includes(candidate.id)) continue;
    const label = group(candidate);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(candidate);
  }
  return <div class="browser heartbeat-controls"><h2>Heartbeat</h2><label class="field">Rhythm
    <select value={r.id} onChange={e => { location.hash = "#/heartbeat/" + e.currentTarget.value; drawer.value = false; }}>
      {Array.from(groups, ([name, rows]) => <optgroup key={name} label={name}>{rows.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>)}
    </select></label>
    <button class="play-control" onClick={togglePlay} aria-keyshortcuts="Space">{cardiacClock.playing ? "Pause" : "Play"}</button>
    <label class="field">Playback speed<select value={String(cardiacClock.speed)} onChange={e => cardiacClock.setSpeed(Number(e.currentTarget.value) as 1 | 0.5 | 0.25)}>
      <option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select></label>
    {r.conduction.origin === "sa-node" && !r.atrialRate && <label class="field"><span class="spread">Sinus rate<output>{draft ?? m.rate} bpm</output></span>
      <input type="range" min="40" max="180" value={draft ?? m.rate} onInput={e => adjustRate(Number(e.currentTarget.value))} /></label>}
    <label class="overlay-check"><input type="checkbox" checked={showConduction.value} onChange={() => toggleLayer("conduction")} />
      Show conduction overlay</label>
    <small>Schematic conduction pathways</small>
    <button class="text-button" onClick={() => {
      if (rateOverride.peek()) rateOverride.value = new RhythmModel(r, m.seed, m.rate);
      cardiacClock.seek(0);
    }}>Restart strip</button>
  </div>;
}
function Panel() {
  const r = rhythm.value;
  if (selectedEntry.value) return <InfoPanel />;
  return <div class="info-scroll" key={r.id}><article class="details heartbeat-details"><span class="category-chip">Lead {r.lead ?? "II"}</span>
    <h2>{r.name}</h2><section class="content-section"><h3>Reading the strip</h3><ol>{interpretation().map(item => <li key={item}>{item}</li>)}</ol></section>
    {disease.value && <section class="content-section"><h3>Active condition</h3>
      <a class="inline-action" href={"#/conditions/" + disease.value.id}>{disease.value.name}</a></section>}</article></div>;
}
function Scene() {
  const engine = viewer.value, r = rhythm.value, d = disease.value;
  useLayoutEffect(() => {
    if (!engine?.specimen) return;
    const scene = animateHeart(engine, model.peek(), d);
    const paint = (timestamp?: number) => scene.update(cardiacClock.time(timestamp), showConduction.peek(), model.peek());
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.(); paint(); engine.requestDraw();
      if (cardiacClock.playing && !document.hidden) stop = engine.onFrame(paint);
    };
    const clockStop = cardiacClock.subscribe(sync), overlayStop = showConduction.subscribe(sync);
    const modelStop = model.subscribe(sync);
    document.addEventListener("visibilitychange", sync);
    return () => { stop?.(); clockStop(); overlayStop(); modelStop(); document.removeEventListener("visibilitychange", sync); scene.dispose(); };
  }, [engine, r, d]);
  return null;
}
function HeartbeatStrip() {
  const r = rhythm.value;
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => { if (motion.matches) cardiacClock.pause(); };
    if (motion.matches) cardiacClock.pause(); else cardiacClock.play();
    function key(e: KeyboardEvent) {
      if (e.code !== "Space" || e.repeat || e.altKey || e.ctrlKey || e.metaKey ||
        (e.target instanceof Element && e.target.closest("button, input, select, textarea, a, summary, dialog, [contenteditable=true]"))) return;
      e.preventDefault(); togglePlay();
    }
    window.addEventListener("keydown", key); motion.addEventListener("change", reduce);
    return () => { window.removeEventListener("keydown", key); motion.removeEventListener("change", reduce); cardiacClock.pause(); };
  }, []);
  useLayoutEffect(() => { cardiacClock.seek(0); rateOverride.value = null; }, [r.id]);
  return <Strip />;
}
export const heartbeat: AtlasMode = {
  id: "heartbeat", label: "Heartbeat", icon: "heart", browserLabel: "Rhythm controls", leftPanel: Controls, infoPanel: Panel, scene: Scene, strip: HeartbeatStrip,
  validate: s => !s.length || (s.length === 1 && Object.hasOwn(RHYTHM_BY_ID, s[0])),
};
