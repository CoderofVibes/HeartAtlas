import { lastAt, type RhythmModel } from "./rhythmModel";

// A head position of 0..1 traverses a curve from proximal to distal. Outside that window it is dark.
export const DARK = -8;
const flashDuration = 0.060;
export function conductionAt(model: RhythmModel, t: number) {
  const r = model.rhythm, c = r.conduction, events = model.near(t);
  const atrial = lastAt(events.atria, e => e.p <= t);
  const beat = lastAt(events.ventricles, e => e.qrs - 0.035 <= t);
  const ventricular = c.origin === "ventricular", avLoop = c.origin === "av-node-reentry";
  const junction = c.origin === "av-junction" || avLoop;
  const flutter = c.origin === "atrial-reentry", af = c.origin === "atrial-chaotic", vf = c.origin === "ventricular-chaotic";
  const a = atrial ? t - atrial.p : Infinity;
  const v = beat ? t - beat.qrs : Infinity;
  const width = r.qrsDuration / 1000;
  function progress(age: number, start: number, duration: number) {
    if (!Number.isFinite(age) || duration <= 0) return DARK;
    const elapsed = age-start;
    // Hold the distal band briefly after a short traversal, preserving arrival time.
    if (elapsed >= duration && elapsed < flashDuration) return 1;
    return elapsed/duration;
  }
  const stopAtHis = atrial?.qrs === null && c.blockedAt === "bundle_of_his";
  const avStart = junction ? 0 : r.prInterval !== null ? Math.min(0.075, r.prInterval / 2200) : 0.065;
  const ectopic = c.origin === "atrial-ectopic";
  // Flutter's conducted interval and the blocked wave's time at the AV node share one delay.
  const flutterDelay = (r.prInterval ?? 100) / 1000 - 0.023;
  const avEnd = flutter ? flutterDelay : atrial?.qrs != null ? atrial.qrs - atrial.p - 0.023 + (c.accessoryPathway ? 0.045 : 0) : (r.prInterval ?? 150) / 1000;
  const av = af || junction ? v >= -0.035 - 1e-9 && v <= -0.035 + flashDuration + 1e-9 : a + 1e-9 >= avStart && a <= Math.max(avEnd, avStart + flashDuration) + 1e-9;
  // In preexcitation the measured QRS starts at the lateral bypass breakthrough.
  const normalV = c.accessoryPathway ? v - 0.045 : v;
  const his = ventricular ? DARK : progress(normalV, -0.025, 0.03);
  const branches = ventricular ? DARK : progress(normalV, 0.0, width * 0.32);
  const heads: Record<string, number> = {
    sinoatrial_node: !af && !vf && !flutter && !junction && c.origin !== "atrial-ectopic" && a < flashDuration ? 0.5 : DARK,
    internodal_pathways: flutter || ectopic ? DARK : junction ? 1 - progress(a, 0.005, 0.06) : progress(a, 0.005, avStart),
    bachmann_bundle: flutter || ectopic ? DARK : junction ? 1 - progress(a, 0.012, 0.072) : progress(a, 0.012, 0.072),
    atrioventricular_node: av ? 0.5 : DARK,
    bundle_of_his: stopAtHis && a > avStart && a < avEnd + 0.02 ? 0.1 : his,
    right_bundle_branch: c.bundleBlock === "right_bundle_branch" ? DARK : branches,
    left_bundle_branch: c.bundleBlock === "left_bundle_branch" ? DARK : branches,
    left_anterior_fascicle: c.bundleBlock === "left_bundle_branch" || ventricular ? DARK : progress(normalV, width * 0.23, width * 0.28),
    left_posterior_fascicle: c.bundleBlock === "left_bundle_branch" || ventricular ? DARK : progress(normalV, width * 0.23, width * 0.28),
    purkinje_fibers: ventricular ? DARK : progress(normalV, width * 0.38, width * 0.59),
    accessory: c.accessoryPathway ? progress(a, 0.025, 0.065) : DARK,
    flutter: flutter ? (t * (r.atrialRate ?? 300) / 60 % 1 + 1) % 1 : DARK,
    reentry: avLoop ? (t * model.rate / 60 % 1 + 1) % 1 : DARK,
  };
  // A prolonged conducted PR accumulates at the named site. A dropped P can never trigger downstream branches.
  if (c.delayedAt && av && atrial?.qrs != null) heads[c.delayedAt] = 0.5;
  return { heads, v, af, vf, ventricular, width };
}
