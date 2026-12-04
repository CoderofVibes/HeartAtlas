import type { Rhythm } from "../../data/types";

// All public times are seconds on the shared clock. P and QRS times denote onset.
export interface AtrialEvent {
  index: number; p: number; qrs: number | null; systole: number; end: number;
}
export interface VentricularEvent {
  index: number; qrs: number; qrsEnd: number; p: number | null; s1: number; s2: number; rr: number;
}
export interface Timeline { atria: AtrialEvent[]; ventricles: VentricularEvent[] }
export interface Cycle {
  phase: string; valves: string; atrial: number; ventricular: number; arterial: number;
}
const tau = 2 * Math.PI;
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
function random(seed: number, i: number) {
  let x = Math.imul(seed ^ i, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
// A finite-support smooth component with exactly zero voltage and slope at its ends.
function lobe(t: number, start: number, end: number) {
  if (t <= start || t >= end) return 0;
  return 0.5 - 0.5 * Math.cos(tau * (t - start) / (end - start));
}
interface SinusTempo { start: number; index: number; period: number }
type Knot = readonly [number, number];
const normal: Knot[] = [[0, 0], [0.13, -0.12], [0.4, 1.05], [0.73, -0.23], [1, 0]];
const shapes: Record<string, Knot[]> = {
  II: normal, V1: [[0, 0], [0.22, 0.26], [0.65, -0.94], [1, 0]],
  V3: [[0, 0], [0.09, -0.06], [0.32, 0.79], [0.7, -0.73], [1, 0]],
  V5: [[0, 0], [0.13, -0.1], [0.43, 1.32], [0.78, -0.08], [1, 0]],
  rbbb: [[0, 0], [0.18, 0.35], [0.39, -0.56], [0.73, 1], [1, 0]],
  rbbbII: [[0, 0], [0.19, -0.1], [0.39, 0.88], [0.72, -0.38], [1, 0]],
  lbbb: [[0, 0], [0.38, 1.02], [0.52, 0.76], [0.69, 1.12], [1, 0]],
  delta: [[0, 0], [0.3, 0.22], [0.53, 1.04], [0.83, -0.21], [1, 0]],
  ventricular: [[0, 0], [0.25, 0.54], [0.51, 1.22], [0.83, -0.55], [1, 0]],
};
function complex(x: number, knots: Knot[]) {
  for (let i = 1; i < knots.length; i++) {
    const [b, y] = knots[i], [a, v] = knots[i - 1];
    if (x <= b) return v + (y - v) * (0.5 - 0.5 * Math.cos(Math.PI * (x - a) / (b - a)));
  }
  return 0;
}

export function lastAt<T>(events: T[], predicate: (e: T) => boolean) {
  for (let i = events.length - 1; i >= 0; i--) if (predicate(events[i])) return events[i];
  return undefined;
}

export class RhythmModel {
  readonly rate: number;
  private readonly atrialPeriod: number;
  private readonly period: number;
  private readonly knots: Knot[];
  private tempo?: SinusTempo[];
  private readonly minutes = new Map<number, number[]>();
  private cachedBin = NaN;
  private cached: Timeline = { atria: [], ventricles: [] };
  constructor(readonly rhythm: Rhythm, readonly seed = 412, rate = rhythm.rate) {
    const ratio = rhythm.conductionRatio ?? 1;
    this.rate = rhythm.atrialRate && ratio > 1 ? rhythm.atrialRate * (ratio - 1) / ratio : rate;
    this.period = this.rate ? 60 / this.rate : Infinity;
    this.atrialPeriod = 60 / (rhythm.atrialRate ?? this.rate);
    const lead = rhythm.lead ?? "II", morphology = rhythm.qrsMorphology;
    this.knots = morphology === "narrow" ? shapes[lead === "V6" ? "V5" : lead]
      : shapes[morphology === "rbbb" && lead !== "V1" ? "rbbbII" : morphology] ?? normal;
  }
  // Independent seeded one-minute blocks bound random access and preserve the stated mean rate.
  private irregularMinute(minute: number) {
    const cached = this.minutes.get(minute);
    if (cached) return cached;
    const count = Math.round(this.rate), af = this.rhythm.pWave === "fibrillatory";
    const floor = af ? 0.30 : 0;
    const intervals = Array.from({ length: count }, (_, i) => {
      if (af) return ((i + 0.5) / count) ** 1.12;
      return 1 + 0.16 * (2 * random(this.seed, minute * count + i) - 1);
    });
    // Shuffle the quantiles so every minute has the same refractory floor and ~25% CV.
    if (af) for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(random(this.seed, minute * count + i) * (i + 1));
      [intervals[i], intervals[j]] = [intervals[j], intervals[i]];
    }
    const sum = intervals.reduce((a, b) => a + b, 0);
    let time = minute * 60;
    const starts = intervals.map(rr => { const start = time; time += floor + rr * (60 - count*floor) / sum; return start; });
    if (this.minutes.size >= 4) this.minutes.delete(this.minutes.keys().next().value!);
    this.minutes.set(minute, starts);
    return starts;
  }
  events(from: number, to: number): Timeline {
    const result: Timeline = { atria: [], ventricles: [] };
    const r = this.rhythm, independent = r.pWave === "dissociated";
    if (!this.rate || to <= from) return result;
    const addV = (index: number, qrs: number, p: number | null, rr = this.period, previousRR = rr) => {
      if (qrs < from || qrs >= to) return;
      const s1 = qrs + 0.035;
      result.ventricles.push({ index, qrs, qrsEnd: qrs + r.qrsDuration / 1000, p, s1, rr,
        s2: s1 + Math.min(previousRR * 0.64, 0.32 * Math.sqrt(previousRR / 0.8), rr - 0.075) });
    };
    const addA = (index: number, p: number, qrs: number | null, period = this.atrialPeriod) => {
      if (p >= from && p < to) result.atria.push({ index, p, qrs, systole: p + 0.025, end: p + 0.025 + Math.min(0.12, period * 0.48) });
    };
    if (this.tempo) {
      const pr = (r.prInterval ?? 0) / 1000;
      for (const [i, segment] of this.tempo.entries()) {
        const end = Math.min(to, this.tempo[i + 1]?.start ?? Infinity);
        let first = Math.floor((from - pr - segment.start) / segment.period);
        if (i > 0) first = Math.max(0, first);
        for (let j = first; ; j++) {
          const p = segment.start + j * segment.period;
          if (p >= end - 1e-10) break;
          const index = segment.index + j;
          addA(index, p, p + pr, segment.period);
          addV(index, p + pr, p, segment.period);
        }
      }
      return result;
    }
    const hasAtria = !["absent", "fibrillatory", "hidden", "retrograde"].includes(r.pWave);
    if (hasAtria) {
      const ratio = r.conductionRatio ?? 1;
      for (let i = Math.floor((from - 1) / this.atrialPeriod); i * this.atrialPeriod < to; i++) {
        const p = i * this.atrialPeriod, slot = ((i % ratio) + ratio) % ratio;
        const startPR = r.prInterval ?? 100;
        const lastSlot = Math.max(1,ratio-2);
        const fraction = slot * (2*lastSlot + 1-slot) / (lastSlot * (lastSlot+1));
        const pr = startPR + ((r.prIntervalMax ?? startPR) - startPR) * fraction;
        const conducts = !independent && (ratio === 1 || slot < ratio - 1);
        const qrs = conducts ? p + pr / 1000 : null;
        addA(i, p, qrs);
        if (qrs !== null) addV(ratio > 1 ? i - Math.floor(i / ratio) : i, qrs, p);
      }
    }
    if (independent || !hasAtria) {
      const addIndependent = (i: number, qrs: number, rr = this.period, previousRR = rr) => {
        addV(i, qrs, null, rr, previousRR);
        if (r.pWave === "retrograde" || r.conduction.origin === "av-node-reentry" || r.conduction.origin === "av-junction")
          addA(i, qrs + (r.pWave === "retrograde" ? 0.1 : 0.018), null);
      };
      if (r.regularity === "irregularly-irregular") {
        for (let minute = Math.floor((from - 0.15) / 60); minute <= Math.floor(to / 60); minute++) {
          const previous = this.irregularMinute(minute - 1).at(-1)!;
          this.irregularMinute(minute).forEach((qrs, i, starts) => {
            const rr = (starts[i + 1] ?? (minute + 1) * 60) - qrs;
            addIndependent(minute * Math.round(this.rate) + i, qrs, rr, qrs - (starts[i - 1] ?? previous));
          });
        }
      } else {
        const offset = independent ? 0.31 : 0.06;
        for (let i = Math.floor((from - offset - 0.15) / this.period); i * this.period + offset < to; i++)
          addIndependent(i, i * this.period + offset);
      }
    }
    return result;
  }
  /** A small shared window amortizes event generation across hundreds of ECG pixels and the scene. */
  near(t: number) {
    const bin = Math.floor(t / 2);
    if (bin !== this.cachedBin) { this.cachedBin = bin; this.cached = this.events(bin * 2 - 3, bin * 2 + 3); }
    return this.cached;
  }
  voltage(t: number) {
    const r = this.rhythm, jitter = random(this.seed, 0) * tau;
    if (!this.rate) return 0.58 * Math.sin(t * 32 + Math.sin(t * 4.3 + jitter)) + 0.32 * Math.sin(t * 47.1 + jitter) + 0.16 * Math.sin(t * 74.3);
    const events = this.near(t);
    let v = 0;
    if (r.pWave === "fibrillatory") v += 0.044 * Math.sin(43 * t + Math.sin(8.2 * t + jitter)) + 0.025 * Math.sin(69 * t + jitter);
    if (r.pWave === "flutter") {
      const phase = ((t / this.atrialPeriod) % 1 + 1) % 1;
      v += 0.22 * (phase < 0.83 ? 0.5 - phase / 0.83 : (phase - 0.83) / 0.17 - 0.5);
    }
    for (const a of events.atria) {
      const width = Math.min(0.095, (r.prInterval ?? 160) / 1000 * 0.8);
      if (["normal", "dissociated", "retrograde"].includes(r.pWave)) v += (r.pWave === "retrograde" ? -0.13 : 0.13) * lobe(t, a.p, a.p + width);
      if (r.st === "diffuse-elevation" && a.qrs !== null) v -= 0.055 * lobe(t, a.p + width, a.qrs);
    }
    for (const beat of events.ventricles) {
      const dt = t - beat.qrs, width = r.qrsDuration / 1000;
      const qt = r.qtc ? r.qtc / 1000 * Math.sqrt(beat.rr) : Math.min(beat.rr * 0.87, 0.40 * Math.sqrt(beat.rr));
      if (dt <= 0 || dt >= qt) continue;
      const twisting = r.id === "torsades-de-pointes" ? 1.45 * Math.sin(2.3 * beat.qrs + jitter) : 1;
      const gain = r.voltage === "high" ? 2.12 : r.voltage === "low" ? 0.45 : r.voltage === "alternans" && beat.index % 2 !== 0 ? 0.53 : 1;
      if (dt <= width) v += twisting * gain * complex(dt / width, this.knots);
      else {
        const tStart = width + (qt - width) * 0.28;
        const strain = r.voltage === "high" ? -0.07 - 0.15 * clamp((dt-width)/(tStart-width),0,1) : -0.13;
        const st = r.st === "depression" ? strain : r.st === "diffuse-elevation" ? 0.12 : r.st === "elevation" ? 0.21 : 0;
        const plateau = Math.min(1, (dt - width) / 0.009) * clamp((qt - dt) / (qt - tStart), 0, 1);
        const height = r.tWave === "flat" ? 0.045 : r.tWave === "inverted" || r.qrsMorphology === "ventricular" ? -0.27 : r.tWave === "peaked" ? 0.54 : 0.25;
        v += twisting * (st * plateau + height * lobe(dt, tStart, qt));
      }
    }
    return clamp(v, -3, 3);
  }
  /** Schedule the new sinus tempo at the next P. The current beat and strip history retain their timing. */
  withSinusRate(bpm: number, t: number) {
    const schedule = this.tempo ?? [{ start: 0, index: 0, period: this.period }];
    const current = lastAt(schedule, segment => segment.start <= t) ?? schedule[0];
    const offset = Math.floor((t - current.start) / current.period) + 1;
    const start = current.start + offset * current.period;
    const next = new RhythmModel(this.rhythm, this.seed, bpm);
    next.tempo = [...schedule.filter(segment => segment.start < start - 1e-10),
      { start, index: current.index + offset, period: next.period }];
    return next;
  }
  cycle(t: number): Cycle {
    if (!this.rate) return { phase: "Ventricular fibrillation", valves: "No coordinated valve cycle", atrial: 0, ventricular: 0.065 * Math.sin(47 * t), arterial: 0 };
    const events = this.near(t), a = events.atria.find(e => e.systole <= t && e.end > t);
    const b = lastAt(events.ventricles, e => e.s1 <= t);
    const atrial = a ? lobe(t, a.systole, a.end) : this.rhythm.pWave === "fibrillatory" ? 0.07 * Math.sin(41 * t) : 0;
    // Shorten during ejection, with peak shortening at S2 and recoil during relaxation.
    const shortening = b ? clamp((t - b.s1) / (b.s2 - b.s1), 0, 1) : 0;
    const recoil = b ? clamp((t - b.s2) / 0.075, 0, 1) : 0;
    const ventricular = shortening * shortening * (3 - 2 * shortening) * (1 - recoil * recoil * (3 - 2 * recoil));
    const arterial = b ? lobe(t, b.s1 + 0.06, b.s2 + 0.03) : 0;
    let phase = a ? "Atrial systole" : "Ventricular filling", valves = "Mitral and tricuspid open";
    if (b && t < b.s2 + 0.055) {
      if (t < b.s1 + 0.045) { phase = "Isovolumetric contraction"; valves = "All valves closed"; }
      else if (t < b.s2) { phase = "Ejection"; valves = "Aortic and pulmonary open"; }
      else { phase = "Isovolumetric relaxation"; valves = "All valves closed"; }
    }
    return { phase, valves, atrial, ventricular, arterial };
  }
}
