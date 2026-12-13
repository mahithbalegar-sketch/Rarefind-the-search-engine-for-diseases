import { useEffect, useState } from "react";
import Film, { CAPTIONS } from "./Film";

const LENGTH = 18400; // ms; the CSS timeline is 18 s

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
      <button autoFocus onClick={() => setLeaving(true)} className="absolute bottom-5 right-5 border border-fg px-4 py-2 text-sm font-semibold text-fg hover:bg-fg hover:text-page">Skip intro →</button>
    </div>
  );
}
