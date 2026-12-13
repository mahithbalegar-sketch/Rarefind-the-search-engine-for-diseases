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
  const [phase, setPhase] = useState<"ward" | "cards">("ward");
  const [leaving, setLeaving] = useState(false);
  const [sound, setSound] = useState(false);

  const play = (p: "ward" | "cards") => {
    if (!ctx.current) return;
    mute.current?.();
    const t = (performance.now() - started.current) / 1000;
    mute.current = p === "ward" ? playWard(ctx.current, t) : playScore(ctx.current, t * rate.current, rate.current);
  };
  const soundOn = () => {
    try {
      const c = (ctx.current ??= new AudioContext());
      const begin = () => {
        play(phase);
        setSound(true);
        const v = (voice.current ??= new Audio(`${import.meta.env.BASE_URL}story-voice.mp3`));
        if (v.paused) { v.currentTime = phase === "ward" ? (performance.now() - started.current) / 1000 : WARD + (performance.now() - started.current) / 1000; v.play().catch(() => {}); }
      };
      if (c.state === "running") begin();
      else c.resume().then(begin).catch(() => {});
    } catch { /* no Web Audio: the film stays silent */ }
  };
  const soundOff = () => { mute.current?.(); mute.current = null; voice.current?.pause(); setSound(false); };

  useEffect(() => {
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
    const key = (e: KeyboardEvent) => e.key === "Escape" && setLeaving(true);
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
        {phase === "ward" ? <Ward /> : <Film />}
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
