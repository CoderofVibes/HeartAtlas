import { describe, expect, it } from "vitest";
import { RHYTHMS, RHYTHM_BY_ID } from "../../data/rhythms";
import { RhythmModel } from "./rhythmModel";
import { CardiacClock } from "./cardiacClock";
const model = (id: string) => new RhythmModel(RHYTHM_BY_ID[id]);
describe("electrical and mechanical timelines", () => {
  it.each(RHYTHMS)("$name produces the specified number of ventricular complexes per minute", r => {
    const m = new RhythmModel(r);
    const beats = m.events(0, 60).ventricles;
    expect(beats.length).toBe(r.rate);
    for (const b of beats) {
      expect((b.qrsEnd - b.qrs) * 1000).toBeCloseTo(r.qrsDuration, 6);
      if (r.prInterval && !r.prIntervalMax && b.p !== null) expect((b.qrs - b.p) * 1000).toBeCloseTo(r.prInterval, 6);
      expect(b.s2).toBeGreaterThan(b.s1);
    }
  });
  it("measures the PR, QRS width and R peak count on the sampled sinus strip", () => {
    const m = model("sinus-rhythm"), mv = Array.from({ length: 60000 }, (_, i) => m.voltage(i / 1000));
    const r = mv.filter((v, i) => v > 0.9 && v > mv[i - 1] && v >= mv[i + 1]);
    expect(r).toHaveLength(75);
    const p = mv.findIndex(v => v > 1e-5), q = mv.findIndex(v => v < -1e-5);
    const end = mv.findIndex((v, i) => i > 235 && Math.abs(v) < 1e-5);
    expect(q - p).toBeCloseTo(160, 0); expect(Math.abs(end - q - 90)).toBeLessThanOrEqual(2);
  });
  it("generates variable AF intervals and regular sinus intervals", () => {
    const variability = (id: string) => {
      const beats = model(id).events(0, 60).ventricles, rr = beats.slice(1).map((b, i) => b.qrs - beats[i].qrs);
      const mean = rr.reduce((a, b) => a + b) / rr.length;
      return Math.sqrt(rr.reduce((sum, x) => sum + (x / mean - 1) ** 2, 0) / rr.length);
    };
    expect(variability("atrial-fibrillation")).toBeGreaterThan(0.25); expect(variability("sinus-rhythm")).toBeLessThan(0.02);
  });
  it("keeps two independent clocks in complete block", () => {
    const { atria, ventricles } = model("third-degree-av-block").events(0, 60);
    expect(atria).toHaveLength(80); expect(ventricles).toHaveLength(32);
    expect(atria.every(a => a.qrs === null)).toBe(true);
    expect(new Set(ventricles.map(b => Math.round((b.qrs % 0.75) * 100)) ).size).toBeGreaterThan(1);
  });
  it("lengthens the PR then drops the fourth beat in Mobitz I, and fixes it in Mobitz II", () => {
    for (const [id, expected] of [["mobitz-type-1", [160, 240, 280, null]], ["mobitz-type-2", [180, 180, 180, null]]] as const) {
      const a = model(id).events(0, 6).atria.map(e => e.qrs === null ? null : Math.round((e.qrs - e.p) * 1000));
      expect(a).toEqual([...expected, ...expected]);
    }
    const flutter = model("atrial-flutter").events(0, 2);
    expect(flutter.atria).toHaveLength(10); expect(flutter.ventricles).toHaveLength(5);
  });
  it("distinguishes normal V1, transitional V3 and lateral QRS polarity on the sampled strip", () => {
    for (const lead of ["V1", "V3", "V5", "V6"] as const) {
      const m = new RhythmModel({ ...RHYTHM_BY_ID["sinus-rhythm"], lead });
      const samples = Array.from({ length: 91 }, (_, i) => m.voltage(0.16 + i / 1000));
      const positive = Math.max(...samples), negative = -Math.min(...samples);
      if (lead === "V1") expect(negative).toBeGreaterThan(positive * 2);
      else if (lead === "V3") expect(Math.abs(positive - negative)).toBeLessThan(0.12);
      else { expect(positive).toBeGreaterThan(1); expect(samples[12]).toBeLessThan(0); }
    }
  });
  it("exposes S1 and S2 at the boundaries used for valve and phase readouts", () => {
    const m = model("sinus-rhythm"), b = m.events(0, 0.8).ventricles[0];
    expect(m.cycle(b.s1 + 0.001).phase).toBe("Isovolumetric contraction");
    expect(m.cycle(b.s1 + 0.1).valves).toBe("Aortic and pulmonary open");
    expect(m.cycle(b.s2 + 0.001).phase).toBe("Isovolumetric relaxation");
    expect(m.cycle(b.s2 + 0.1).valves).toBe("Mitral and tricuspid open");
    expect(model("ventricular-fibrillation").events(0, 60)).toEqual({ atria: [], ventricles: [] });
  });
  it("returns reproducible bounded voltages, including when seeking backwards", () => {
    for (const r of RHYTHMS) {
      const a = new RhythmModel(r, 67), b = new RhythmModel(r, 67);
      const times = Array.from({ length: 1200 }, (_, i) => i * 0.005 - 1);
      const samples = times.map(t => a.voltage(t));
      expect(samples.every(v => Number.isFinite(v) && Math.abs(v) <= 3)).toBe(true);
      expect(times.reverse().map(t => b.voltage(t))).toEqual(samples.reverse());
    }
  });
  it("preserves clock phase across pause, speed changes and seek", () => {
    let now = 0; const c = new CardiacClock(() => now);
    c.play(); now = 500; c.setSpeed(0.25); now = 1500; expect(c.time()).toBe(0.75);
    c.pause(); now = 4000; expect(c.time()).toBe(0.75); c.seek(5); expect(c.time()).toBe(5);
  });
});

describe("sampled teaching strips", () => {
  const interval = (m: RhythmModel, from: number, to: number) =>
    Array.from({length:Math.floor((to-from)*1000)+1},(_,i) => m.voltage(from+i/1000));
  const sampleComplex = (id: string) => {
    const m = model(id), b = m.events(0,1).ventricles[0], width = b.qrsEnd-b.qrs;
    return { m, b, at: (fraction: number) => m.voltage(b.qrs+width*fraction), qrs: interval(m,b.qrs,b.qrsEnd),
      repolarization: interval(m,b.qrsEnd+0.01,b.qrs+0.36) };
  };
  it("produces rSR-prime with an inverted T in RBBB lead V1", () => {
    const {at,qrs,repolarization} = sampleComplex("right-bundle-branch-block");
    expect(qrs.length).toBeGreaterThan(120);
    expect(at(0.18)).toBeGreaterThan(0.25); expect(at(0.39)).toBeLessThan(-0.4); expect(at(0.73)).toBeGreaterThan(0.9);
    expect(Math.min(...repolarization)).toBeLessThan(-0.20);
  });
  it("produces a broad notched R without a q and discordant ST-T in LBBB lead V6", () => {
    const {at,qrs,repolarization,m,b} = sampleComplex("left-bundle-branch-block");
    expect(qrs.length).toBeGreaterThan(120); expect(Math.min(...qrs)).toBeGreaterThanOrEqual(0);
    expect(at(0.38)-at(0.52)).toBeGreaterThan(0.2); expect(at(0.69)-at(0.52)).toBeGreaterThan(0.3);
    expect(m.voltage(b.qrsEnd+0.02)).toBeLessThan(-0.1); expect(Math.min(...repolarization)).toBeLessThan(-0.25);
  });
  it("elevates the V3 ST segment into a tall T wave in anterior STEMI", () => {
    const {m,b,repolarization} = sampleComplex("anterior-stemi");
    expect(m.voltage(b.qrsEnd+0.02)).toBeGreaterThan(0.18);
    expect(Math.max(...repolarization)).toBeGreaterThan(0.5);
    expect(Math.min(...interval(m,b.qrsEnd+0.02,b.qrs+0.23))).toBeGreaterThan(0.16);
  });
  it("exceeds 26 mm R in LVH lead V5 with downsloping ST depression into an inverted T", () => {
    const {m,b,qrs,repolarization} = sampleComplex("lv-hypertrophy-strain");
    expect(Math.max(...qrs)*10).toBeGreaterThan(26);
    const st = [12,28,44,60].map(ms => m.voltage(b.qrsEnd+ms/1000));
    expect(st[0]).toBeLessThan(0);
    expect(st.slice(1).every((v,i) => v < st[i]-0.01)).toBe(true);
    expect(Math.min(...repolarization)).toBeLessThan(st[3]-0.06);
  });
  it("samples five sawteeth per second and a QRS on alternate flutter waves", () => {
    const m = model("atrial-flutter");
    // Sample the atrial component by subtracting the identical conducted ventricular signal.
    const vent = new RhythmModel({...m.rhythm,pWave:"absent",conductionRatio:undefined,atrialRate:undefined},412,150);
    const signal = (t: number) => m.voltage(t)-vent.voltage(t-0.04);
    const wave = Array.from({length:2001},(_,i) => signal(i/1000));
    const troughs = wave.flatMap((v,i) => (v < wave[i-1] && v <= wave[i+1] && v < -0.105) ? [i] : []);
    expect(troughs).toHaveLength(10);
    for (const i of troughs) {
      expect(wave[i-80]-wave[i]).toBeGreaterThan(0.09);
      expect(wave[i+24]-wave[i]).toBeGreaterThan(0.14);
    }
    const peaks = interval(m,0,2).filter((v,i,all) => v > 0.8 && v > all[i-1] && v >= all[i+1]);
    expect(peaks).toHaveLength(5);
  });
  it("waxes, wanes and reverses QRS polarity in torsades", () => {
    const m = model("torsades-de-pointes");
    const peaks = m.events(0,8).ventricles.map(b => m.voltage(b.qrs+0.51*(b.qrsEnd-b.qrs)));
    expect(Math.max(...peaks)).toBeGreaterThan(1.5); expect(Math.min(...peaks)).toBeLessThan(-1.5);
    const amplitudes = peaks.map(Math.abs);
    expect(amplitudes.filter((x,i) => x<0.65 && x<amplitudes[i-1] && x<amplitudes[i+1]).length).toBeGreaterThan(3);
  });
  it("maintains the AF refractory floor and target variability across minute boundaries", () => {
    const beats = model("atrial-fibrillation").events(-60,120).ventricles;
    const rr = beats.slice(1).map((b,i) => b.qrs-beats[i].qrs), mean = rr.reduce((a,b) => a+b)/rr.length;
    expect(Math.min(...rr)).toBeGreaterThanOrEqual(0.29999);
    const cv = Math.sqrt(rr.reduce((s,x) => s+(x/mean-1)**2,0)/rr.length);
    expect(cv).toBeGreaterThan(0.22); expect(cv).toBeLessThan(0.30);
  });
  it("shortens successive R-R intervals before each Wenckebach pause", () => {
    const beats = model("mobitz-type-1").events(0,9).ventricles;
    for(let i=0;i+3<beats.length;i+=3) {
      const [a,b,c,d] = beats.slice(i,i+4).map(e=>e.qrs);
      expect(c-b).toBeLessThan(b-a); expect(d-c).toBeGreaterThan(b-a);
    }
  });
});
