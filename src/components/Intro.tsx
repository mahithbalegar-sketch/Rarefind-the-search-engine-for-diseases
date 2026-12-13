import { useEffect, useRef, useState } from "react";
import Film from "./Film";
import Ward from "./Ward";
import { playScore, playWard } from "./filmSound";

const RATE = 0.5; // the cards' CSS timeline is 18 s; at half speed it runs 36 s
const CARDS = 18.4;
const WARD = 10; // seconds, real time

/** Opening film: ward doors open, then four story cards, then the site. Skippable; sound needs one click. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(performance.now()); // start of the current phase
  const rate = useRef(1);
  const ctx = useRef<AudioContext | null>(null);
  const mute = useRef<(() => void) | null>(null);
  const voice = useRef<HTMLAudioElement | null>(null); // narration file in /public; silently skipped if it is missing
  const [phase, setPhase] = useState<"gate" | "ward" | "cards">("gate");
  const [leaving, setLeaving] = useState(false);

  const play = (p: "ward" | "cards") => {
    if (!ctx.current) return;
    mute.current?.();
    const t = (performance.now() - started.current) / 1000;
    mute.current = p === "ward" ? playWard(ctx.current, t) : playScore(ctx.current, t * rate.current, rate.current);
  };
  // Browsers only allow sound after a click, so the film waits for one: that click starts picture and sound together.
  const begin = () => {
    started.current = performance.now();
    try {
      const c = (ctx.current ??= new AudioContext());
      c.resume().catch(() => {});
      play("ward");
    } catch { /* no Web Audio: the film plays without music */ }
    (voice.current ??= new Audio(`${import.meta.env.BASE_URL}story-voice.mp3`)).play().catch(() => {});
    setPhase("ward");
  };

  useEffect(() => {
    if (phase === "gate") return;
    started.current = performance.now();
    let length = WARD;
    if (phase === "cards") {
      // Slow every card animation. Without the API the cards play at their original 18 s.
      const anims = root.current?.querySelector(".film-stage")?.getAnimations?.({ subtree: true }) ?? [];
      rate.current = anims.length ? RATE : 1;
      anims.forEach((a) => { a.playbackRate = rate.current; });
      length = CARDS / rate.current;
      if (mute.current) play("cards");
    }
    const end = setTimeout(() => (phase === "ward" ? setPhase("cards") : setLeaving(true)), length * 1000);
    return () => clearTimeout(end);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setLeaving(true); };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); mute.current?.(); voice.current?.pause(); ctx.current?.close().catch(() => {}); };
  }, []);
  useEffect(() => {
    if (!leaving) return;
    mute.current?.();
    voice.current?.pause();
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div ref={root} role="dialog" aria-label="RareFind opening film" className={`film fixed inset-0 z-50 flex flex-col bg-page transition-opacity duration-700 ${leaving ? "pointer-events-none opacity-0" : ""}`}>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pb-20">
        {phase === "gate" ? (
          <button autoFocus onClick={begin} className="group mx-auto flex flex-col items-center gap-6 text-center outline-none">
            <span className="kicker">RareFind · A short story</span>
            <span className="font-display text-5xl font-medium leading-tight text-fg sm:text-7xl">Beyond the headlines.</span>
            <span className="grid size-24 place-items-center rounded-full bg-accent text-white transition group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-accent/30 sm:size-28">
              <svg viewBox="0 0 24 24" className="ml-1 size-10" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="text-lg text-muted">Click to begin · with sound</span>
          </button>
        ) : phase === "ward" ? <Ward /> : <Film />}
      </div>
      <div className="absolute bottom-5 right-5">
        <button onClick={() => setLeaving(true)} className="border border-fg px-4 py-3 text-sm font-semibold text-fg hover:bg-fg hover:text-page">Skip intro →</button>
      </div>
    </div>
  );
}
