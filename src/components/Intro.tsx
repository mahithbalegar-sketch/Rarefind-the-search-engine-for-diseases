import { useEffect, useState } from "react";
import Walk from "./Walk";

const LINES = [
  "Every day, a rare disease makes the news.",
  "For a moment, the world pays attention.",
  "Then the headlines disappear.",
  "But the search for answers continues.",
];
const LENGTH = 14000; // ms; matches the 14 s CSS timeline below

/** Opening film: plays once when the home page is opened, then reveals the site. Skippable. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const end = setTimeout(() => setLeaving(true), LENGTH);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setLeaving(true);
    addEventListener("keydown", key);
    return () => { clearTimeout(end); removeEventListener("keydown", key); };
  }, []);
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div role="dialog" aria-label="RareFind opening film" className={`film fixed inset-0 z-50 flex flex-col bg-page transition-opacity duration-700 ${leaving ? "pointer-events-none opacity-0" : ""}`}>
      <div className="film-bar h-1 bg-accent" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6">
        <div className="relative h-[40vh] min-h-48">
          {LINES.map((l, i) => (
            <p key={l} className="film-line absolute inset-x-0 bottom-0 font-display text-4xl font-medium leading-[1.05] text-fg sm:text-6xl lg:text-7xl" style={{ animationDelay: `${i * 2.6}s` }}>{l}</p>
          ))}
          <p className="film-last absolute inset-x-0 bottom-0 font-display text-5xl font-medium italic leading-none text-accent-text sm:text-7xl lg:text-8xl">
            This is RareFind.
            <span className="mt-4 block font-sans text-lg not-italic text-muted sm:text-xl">Beyond the headlines. Into the evidence.</span>
          </p>
        </div>
        <div className="mt-8"><Walk film /></div>
      </div>
      <button autoFocus onClick={() => setLeaving(true)} className="absolute bottom-5 right-5 border border-fg px-4 py-2 text-sm font-semibold text-fg hover:bg-fg hover:text-page">Skip intro →</button>
    </div>
  );
}
