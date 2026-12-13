import { useEffect, useRef, useState } from "react";
import Film, { CAPTIONS } from "./Film";
import { playScore } from "./filmSound";

const RATE = 0.5; // the film's CSS timeline is 18 s; played at half speed it runs 36 s
const BASE = 18.4;

/** Opening film: plays when the home page is opened, then reveals the site. Skippable; sound needs one click. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(performance.now());
  const stopSound = useRef<(() => void) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [sound, setSound] = useState(false);

  const soundOn = () => {
    try {
      const ctx = new AudioContext();
      const begin = () => { stopSound.current = playScore(ctx, ((performance.now() - started.current) / 1000) * rate.current, rate.current); setSound(true); };
      if (ctx.state === "running") begin();
      else ctx.resume().then(begin).catch(() => {});
    } catch { /* no Web Audio: the film simply stays silent */ }
  };
  const soundOff = () => { stopSound.current?.(); stopSound.current = null; setSound(false); };
  const rate = useRef(1);

  useEffect(() => {
    // Slow every animation in the film. Without the API the film plays at its original 18 s.
    const anims = root.current?.getAnimations?.({ subtree: true }) ?? [];
    if (anims.length) { rate.current = RATE; anims.forEach((a) => { a.playbackRate = RATE; }); }
    const end = setTimeout(() => setLeaving(true), (BASE / rate.current) * 1000);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setLeaving(true);
    addEventListener("keydown", key);
    return () => { clearTimeout(end); removeEventListener("keydown", key); stopSound.current?.(); };
  }, []);
  useEffect(() => {
    if (!leaving) return;
    stopSound.current?.();
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div ref={root} role="dialog" aria-label="RareFind opening film" className={`film fixed inset-0 z-50 flex flex-col bg-page transition-opacity duration-700 ${leaving ? "pointer-events-none opacity-0" : ""}`}>
      <div className="film-bar h-1 bg-accent" />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-5">
        <Film />
        <div className="relative h-36 sm:h-40">
          {CAPTIONS.map((c, i) => (
            <p key={c} className={`film-cap${i + 1} absolute inset-x-0 top-0 text-center font-display text-3xl font-medium leading-tight text-fg sm:text-5xl`}>{c}</p>
          ))}
          <p className="film-last absolute inset-x-0 top-0 text-center font-display text-5xl font-medium italic leading-none text-accent-text sm:text-7xl">
            This is RareFind.
            <span className="mt-3 block font-sans text-lg not-italic text-muted sm:text-xl">Scattered evidence, brought together.</span>
          </p>
        </div>
      </div>
      <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-3">
        <button autoFocus onClick={sound ? soundOff : soundOn} aria-pressed={sound}
          className={`flex items-center gap-2 px-5 py-3 text-base font-bold transition ${sound ? "border border-fg text-fg" : "bg-accent text-white hover:bg-[#b4532b]"}`}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none" />{sound ? <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /> : <path d="m16 9 6 6m0-6-6 6" />}
          </svg>
          {sound ? "Sound is on" : "Turn sound on"}
        </button>
        <button onClick={() => setLeaving(true)} className="border border-fg px-4 py-3 text-sm font-semibold text-fg hover:bg-fg hover:text-page">Skip intro →</button>
      </div>
    </div>
  );
}
