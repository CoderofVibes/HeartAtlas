type Speed = 1 | 0.5 | 0.25;

/** Seconds of simulated time, independent of RAF frequency. Pausing and speed changes preserve phase. */
export class CardiacClock {
  private base = 0;
  private origin = 0;
  private listeners = new Set<() => void>();
  private frames = new Set<(seconds: number) => void>();
  private frameId = 0;
  playing = false;
  speed: Speed = 1;
  constructor(private now = () => performance.now()) {}
  time(timestamp = this.now()) { return this.base + (this.playing ? Math.max(0, timestamp - this.origin) * 0.001 * this.speed : 0); }
  private renderFrame = (timestamp: number) => {
    this.frameId = 0;
    const seconds = this.time(timestamp);
    for (const fn of this.frames) {
      try { fn(seconds); } catch (error) { this.frames.delete(fn); console.error("Cardiac clock subscriber removed", error); }
    }
    if (this.playing) this.requestFrame();
  };
  private requestFrame() {
    if (this.frames.size && !this.frameId) this.frameId = requestAnimationFrame(this.renderFrame);
  }
  /** Subscribe a visible animation to clock ticks. A paused seek still publishes exactly one frame. */
  onFrame(fn: (seconds: number) => void) {
    this.frames.add(fn); this.requestFrame();
    return () => {
      this.frames.delete(fn);
      if (!this.frames.size && this.frameId) { cancelAnimationFrame(this.frameId); this.frameId = 0; }
    };
  }
  private notify() { this.listeners.forEach(fn => fn()); this.requestFrame(); }
  subscribe(fn: () => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }
  seek(t: number) { if (Number.isFinite(t)) { this.base = Math.max(0, t); this.origin = this.now(); this.notify(); } }
  play() { if (!this.playing) { this.origin = this.now(); this.playing = true; this.notify(); } }
  pause() { if (this.playing) { this.base = this.time(); this.playing = false; this.notify(); } }
  setSpeed(speed: Speed) { this.base = this.time(); this.origin = this.now(); this.speed = speed; this.notify(); }
}
export const cardiacClock = new CardiacClock();
