import { useEffect, useRef, useState } from "preact/hooks";
import { theme } from "../../app/state";
import { cardiacClock } from "./cardiacClock";
import { model, interpretation } from "./state";

const mm = 96 / 25.4, pixelsPerSecond = 25 * mm, pixelsPerMV = 10 * mm;
export function Strip() {
  const [playing, setPlaying] = useState(cardiacClock.playing);
  useEffect(() => {
    const sync = () => setPlaying(cardiacClock.playing);
    sync(); return cardiacClock.subscribe(sync);
  }, []);
  const canvas = useRef<HTMLCanvasElement>(null), phase = useRef<HTMLSpanElement>(null), valves = useRef<HTMLSpanElement>(null);
  const paper = useRef<{values: Float32Array; indices: Float64Array} | null>(null);
  const m = model.value, r = m.rhythm, palette = theme.value;
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d");
    if (!ctx) return;
    const css = getComputedStyle(el);
    const color = (token: string) => css.getPropertyValue(token).trim();
    const trace = color("--ecg-trace"), fine = color("--ecg-grid"), bold = color("--ecg-grid-bold");
    let unsubscribe: (() => void) | undefined, visible = false, width = 0, height = 0, density = 0;
    // Keep the paper samples as it scrolls. Evaluate each new 4 ms sample just once.
    const capacity = 16384;
    paper.current ??= { values: new Float32Array(capacity), indices: new Float64Array(capacity) };
    const {values, indices} = paper.current;
    indices.fill(NaN);
    function sample(index: number) {
      const slot = ((index % capacity) + capacity) % capacity;
      if (indices[slot] !== index) { values[slot] = m.voltage(index / 250); indices[slot] = index; }
      return values[slot];
    }
    function draw(t: number) {
      if (!visible || document.hidden || !ctx) return;
      const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      if (width !== w || height !== h || density !== dpr) {
        el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); width = w; height = h; density = dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const left = t - w / pixelsPerSecond, baseline = h * (r.voltage === "high" ? 0.73 : 0.56);
      // Align horizontal AND vertical major lines to physical units as the paper moves.
      for (const major of [false, true]) {
        const spacing = mm * (major ? 5 : 1);
        ctx.lineWidth = (major ? 1.6 : 1) / dpr; ctx.strokeStyle = major ? bold : fine; ctx.beginPath();
        const shift = ((-left * pixelsPerSecond % spacing) + spacing) % spacing;
        for (let x = shift; x <= w; x += spacing) { const xx = (Math.floor(x * dpr) + 0.5) / dpr; ctx.moveTo(xx, 0); ctx.lineTo(xx, h); }
        for (let y = baseline % spacing; y < h; y += spacing) { const yy = (Math.floor(y * dpr) + 0.5) / dpr; ctx.moveTo(0, yy); ctx.lineTo(w, yy); }
        ctx.stroke();
      }
      ctx.beginPath(); ctx.strokeStyle = trace; ctx.lineWidth = 1.65; ctx.lineJoin = "round";
      // Sample even a 90 ms complex several times on a low-DPI screen.
      for (let i = 0; i <= w * 2; i++) {
        const x = i * 0.5, at = (left + x / pixelsPerSecond) * 250, index = Math.floor(at);
        const y = baseline - pixelsPerMV * (sample(index) + (at - index) * (sample(index + 1) - sample(index)));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const cycle = m.cycle(t);
      if (phase.current?.textContent !== cycle.phase) phase.current!.textContent = cycle.phase;
      if (valves.current?.textContent !== cycle.valves) valves.current!.textContent = cycle.valves;
    }
    const invalidate = () => {
      unsubscribe?.(); unsubscribe = undefined;
      if (visible && !document.hidden) unsubscribe = cardiacClock.onFrame(draw);
    };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; invalidate(); });
    observer.observe(el);
    const resize = new ResizeObserver(invalidate); resize.observe(el);
    document.addEventListener("visibilitychange", invalidate);
    return () => { observer.disconnect(); resize.disconnect(); unsubscribe?.(); document.removeEventListener("visibilitychange", invalidate); };
  }, [m, palette]);
  return <section class="ecg-panel" aria-label="Electrocardiogram and cardiac cycle">
    <div class="cycle"><button class="mobile-play" aria-keyshortcuts="Space" onClick={() => playing ? cardiacClock.pause() : cardiacClock.play()}>
      {playing ? "Pause" : "Play"}</button><strong ref={phase}>{m.cycle(cardiacClock.time()).phase}</strong><span ref={valves}>{m.cycle(cardiacClock.time()).valves}</span></div>
    <div class="ecg-body"><div class={"ecg-paper" + (r.voltage === "high" || r.id === "torsades-de-pointes" ? " high-amplitude" : "")}><span>Lead {r.lead ?? "II"} · 25 mm/s · 10 mm/mV</span>
      <canvas ref={canvas} role="img" aria-label={interpretation().join(" ")} /></div>
      <div class="ecg-measures"><h3>{r.name}</h3><strong>{m.rate ? <>{m.rate} <small>bpm</small></> : "No organised rate"}</strong>
        {r.prInterval !== null && <span>PR {r.prInterval}{r.prIntervalMax && "–" + r.prIntervalMax} ms</span>}
        {r.qrsDuration > 0 && <span>QRS {r.qrsDuration} ms</span>}{r.qtc !== undefined && <span>QTc {r.qtc} ms</span>}</div></div>
  </section>;
}
