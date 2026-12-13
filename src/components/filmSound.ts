// The film's soundtrack, synthesised in the browser with Web Audio: no audio files, no downloads.
// Times are in film seconds on the 18 s base timeline; `rate` stretches them to the slowed film.

export type Cue = { t: number; kind: "shutter" | "blip" | "tick" | "pop" | "whoosh" | "chime" | "card"; n?: number };

export const CUES: Cue[] = [
  ...[0.05, 4.55, 9.05, 13.55].map((t) => ({ t, kind: "card" as const })), // each card being dealt
  ...[0.75, 1.12, 1.49, 1.86].map((t) => ({ t, kind: "shutter" as const })),
  ...[6.3, 6.8, 7.3, 7.8].map((t, n) => ({ t, kind: "blip" as const, n })),
  { t: 6.1, kind: "tick" }, { t: 7.4, kind: "tick" },
  ...Array.from({ length: 7 }, (_, n) => ({ t: 10 + n * 0.42, kind: "pop" as const, n })),
  { t: 13.9, kind: "whoosh" }, { t: 14.7, kind: "chime", n: 0 }, { t: 16.8, kind: "chime", n: 1 },
];
// One soft chord per scene: A minor, F, D minor, then C major when the evidence comes together.
export const CHORDS: [number, number[]][] = [[0, [220, 261.6, 329.6]], [4.5, [174.6, 220, 261.6]], [9, [146.8, 174.6, 220]], [13.5, [261.6, 329.6, 392]]];

/** Cues still to come at `elapsed` film seconds, with the delay before each. */
export const upcoming = (cues: Cue[], elapsed: number) => cues.filter((c) => c.t >= elapsed).map((c) => ({ ...c, in: c.t - elapsed }));

export function playScore(ctx: AudioContext, elapsed: number, rate: number, total = 18) {
  const master = ctx.createGain();
  master.gain.value = 0.55; // sits under the narration
  master.connect(ctx.destination);
  const now = ctx.currentTime;
  const at = (filmSeconds: number) => now + Math.max(0, filmSeconds - elapsed) / rate;

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const tone = (type: OscillatorType, f0: number, f1: number, start: number, dur: number, peak: number) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(master);
    o.start(start); o.stop(start + dur + 0.05);
  };
  const hiss = (start: number, dur: number, peak: number, f0: number, f1: number, type: BiquadFilterType) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = type;
    f.frequency.setValueAtTime(f0, start); f.frequency.exponentialRampToValueAtTime(f1, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    s.connect(f).connect(g).connect(master);
    s.start(start); s.stop(start + dur + 0.05);
  };

  // Pad
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 1100; lp.connect(master);
  CHORDS.forEach(([t, freqs], i) => {
    const end = CHORDS[i + 1]?.[0] ?? total + 1.5;
    if (end <= elapsed) return;
    const a = at(t), b = at(end);
    for (const f of freqs) for (const detune of [-5, 5]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f; o.detune.value = detune;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(0.035, a + 1.2);
      g.gain.setValueAtTime(0.035, Math.max(a + 1.2, b - 0.2));
      g.gain.linearRampToValueAtTime(0.0001, b + 1.6);
      o.connect(g).connect(lp);
      o.start(a); o.stop(b + 1.7);
    }
  });

  for (const c of upcoming(CUES, elapsed)) {
    const t = at(c.t);
    if (c.kind === "shutter") hiss(t, 0.07, 0.16, 5000, 2500, "highpass");
    else if (c.kind === "blip") tone("sine", 620 - (c.n ?? 0) * 60, 180, t, 0.28, 0.09);
    else if (c.kind === "tick") tone("square", 1300, 1300, t, 0.04, 0.03);
    else if (c.kind === "pop") tone("sine", 420 + (c.n ?? 0) * 45, 300, t, 0.12, 0.07);
    else if (c.kind === "card") hiss(t, 0.45, 0.1, 1800, 500, "bandpass");
    else if (c.kind === "whoosh") hiss(t, 1.5 / rate, 0.13, 300, 2600, "bandpass");
    else for (const f of c.n ? [523.3, 659.3, 784, 1046.5] : [784, 1046.5]) tone("sine", f, f, t, 3.2, 0.06);
  }

  return () => master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
}

/** Ward scene sound (real seconds): doors, monitor beeps, then one long flat tone. */
export function playWard(ctx: AudioContext, elapsed: number) {
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const now = ctx.currentTime;
  const beep = (t: number, dur: number, peak: number, f = 880) => {
    if (t < elapsed) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), at = now + t - elapsed;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.02);
    g.gain.setValueAtTime(peak, at + dur - 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master);
    o.start(at); o.stop(at + dur + 0.05);
  };
  beep(0.7, 2.4, 0.05, 70); // doors
  for (let t = 1.2; t < 5.9; t += 0.92) beep(t, 0.12, 0.05);
  beep(6, 2.2, 0.04); // flat line
  return () => master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
}
