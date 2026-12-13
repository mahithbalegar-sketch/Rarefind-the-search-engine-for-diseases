// The opening short film as a deck of four story cards on an 18 s CSS timeline (see "Short film" in index.css).
import type { CSSProperties } from "react";

export const Person = ({ x, y, s = 1, className = "fill-fg" }: { x: number; y: number; s?: number; className?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className={className}>
    <circle cy="-62" r="14" /><path d="M-17 0q0-45 17-45q17 0 17 45z" />
  </g>
);
const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const serif = "Newsreader, Georgia, serif";

const SCREENS: [number, number, number, number, number][] = [[120, 110, 310, 200, 14], [480, 190, 230, 150, 10], [760, 150, 96, 190, 12], [884, 150, 96, 190, 12]];
const RING = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; return [600 + Math.cos(a) * 150, 260 + Math.sin(a) * 150]; });
const FROM = [[-380, -120, -30], [300, -170, 25], [420, 60, -18], [330, 190, 40], [-60, 210, -22], [-420, 170, 15], [-470, -10, -35], [-200, -190, 28]];

export const CAPTIONS = [
  "A rare disease makes the news.",
  "For a moment, the world watches. Then the screens go dark.",
  "But a family still waits. And the research goes on.",
];

export default function Film() {
  return (
    <div className="film-stage">
      <div className="film-deck rotate-2" /><div className="film-deck -rotate-1" />
      {/* Scene 1 · the front page */}
      <div className="film-card film-s1">
        <p className="kicker mb-2">Card 1 of 4</p>
        <svg viewBox="0 0 1200 520" className="w-full" aria-hidden>
        {[[230, 110], [985, 90], [1030, 390], [180, 410]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="46" className="film-flash fill-white" style={delay(0.6 + i * 0.37)} />)}
        <g className="film-paper">
          <rect x="330" y="36" width="540" height="448" className="fill-panel stroke-fg" strokeWidth="3" />
          <text x="600" y="92" textAnchor="middle" className="fill-fg" fontSize="46" fontWeight="600" fontFamily={serif}>The Daily News</text>
          <line x1="356" y1="108" x2="844" y2="108" className="stroke-fg" strokeWidth="3" />
          <text x="358" y="140" className="fill-accent" fontSize="17" fontWeight="700" letterSpacing="2" fontFamily="Inter, sans-serif">BREAKING</text>
          <text x="356" y="188" className="fill-fg" fontSize="44" fontWeight="600" fontFamily={serif}>Rare disease:</text>
          <text x="356" y="234" className="fill-fg" fontSize="44" fontWeight="600" fontFamily={serif}>one family’s fight</text>
          <rect x="356" y="258" width="260" height="200" className="fill-side" />
          <Person x={430} y={458} s={1.7} /><Person x={545} y={458} s={1.6} /><Person x={488} y={458} s={1.05} className="fill-accent" />
          {[268, 284, 300, 316, 332, 348, 372, 388, 404, 420, 436, 452].map((y, i) => <rect key={y} x="640" y={y} width={i % 6 === 5 ? 120 : 204} height="5" className="fill-muted" opacity=".6" />)}
        </g>
        </svg>
        <p className="mt-3 text-center font-display text-2xl font-medium leading-tight text-fg sm:text-4xl">{CAPTIONS[0]}</p>
      </div>

      {/* Scene 2 · the screens go dark, the days pass */}
      <div className="film-card film-s2">
        <p className="kicker mb-2">Card 2 of 4</p>
        <svg viewBox="0 0 1200 520" className="w-full" aria-hidden>
        <line x1="80" y1="372" x2="1120" y2="372" className="stroke-fg" strokeWidth="3" />
        <rect x="235" y="310" width="80" height="62" className="fill-fg" /><path d="M462 340h266l14 32H448z" className="fill-fg" />
        {SCREENS.map(([x, y, w, h, r], i) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={h} rx={r} className="fill-fg" />
            <rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} rx={r / 2} className="film-screen" style={delay(6.3 + i * 0.5)} />
            <text x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle" className="film-screen-text fill-white" fontSize={w > 200 ? 30 : 13} fontWeight="700" letterSpacing="1.5" fontFamily="Inter, sans-serif" style={delay(6.3 + i * 0.5)}>BREAKING</text>
          </g>
        ))}
        <rect x="1010" y="120" width="150" height="180" className="fill-panel stroke-fg" strokeWidth="3" /><rect x="1010" y="120" width="150" height="38" className="fill-accent" />
        {[["Day 1", "film-c1"], ["Day 30", "film-c2"], ["Day 365", "film-c3"]].map(([t, c]) => <text key={t} x="1085" y="246" textAnchor="middle" className={`${c} fill-fg`} fontSize="38" fontWeight="600" fontFamily={serif}>{t}</text>)}
        </svg>
        <p className="mt-3 text-center font-display text-2xl font-medium leading-tight text-fg sm:text-4xl">{CAPTIONS[1]}</p>
      </div>

      {/* Scene 3 · the family waits, the lab works on */}
      <div className="film-card film-s3">
        <p className="kicker mb-2">Card 3 of 4</p>
        <svg viewBox="0 0 1200 520" className="w-full" aria-hidden>
        <line x1="600" y1="60" x2="600" y2="440" className="stroke-line" strokeWidth="3" strokeDasharray="10 12" />
        <text x="310" y="470" textAnchor="middle" className="fill-muted" fontSize="24" fontStyle="italic" fontFamily={serif}>At home</text>
        <text x="890" y="470" textAnchor="middle" className="fill-muted" fontSize="24" fontStyle="italic" fontFamily={serif}>In the lab</text>
        <circle cx="310" cy="190" r="120" className="film-lamp fill-accent" opacity=".16" />
        <line x1="310" y1="40" x2="310" y2="130" className="stroke-fg" strokeWidth="3" /><path d="M270 170l40-44 40 44z" className="fill-accent" />
        <line x1="130" y1="420" x2="490" y2="420" className="stroke-fg" strokeWidth="3" />
        <rect x="200" y="340" width="220" height="10" className="fill-fg" /><rect x="216" y="350" width="8" height="70" className="fill-fg" /><rect x="396" y="350" width="8" height="70" className="fill-fg" />
        <Person x={170} y={420} s={2} /><Person x={452} y={420} s={1.35} className="fill-accent" />
        <rect x="286" y="318" width="48" height="22" className="fill-panel stroke-fg" strokeWidth="2" />

        <line x1="680" y1="420" x2="1110" y2="420" className="stroke-fg" strokeWidth="3" />
        <Person x={745} y={420} s={2} />
        <rect x="820" y="402" width="92" height="18" rx="4" className="fill-fg" /><path d="M852 402v-70l34-40" className="fill-none stroke-fg" strokeWidth="12" strokeLinecap="round" /><rect x="836" y="372" width="60" height="8" className="fill-fg" />
        <circle cx="893" cy="286" r="12" className="fill-accent" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} className="film-pop" style={delay(10 + i * 0.42)}>
            <rect x={968 + (i % 2) * 8} y={398 - i * 22} width="112" height="18" className="fill-panel stroke-fg" strokeWidth="2" />
            <line x1={980 + (i % 2) * 8} y1={407 - i * 22} x2={1050 + (i % 2) * 8} y2={407 - i * 22} className="stroke-muted" strokeWidth="2" />
          </g>
        ))}
        </svg>
        <p className="mt-3 text-center font-display text-2xl font-medium leading-tight text-fg sm:text-4xl">{CAPTIONS[2]}</p>
      </div>

      {/* Scene 4 · the scattered evidence comes together */}
      <div className="film-card film-s4">
        <p className="kicker mb-2">Card 4 of 4</p>
        <svg viewBox="0 0 1200 520" className="w-full" aria-hidden>
        <circle cx="600" cy="260" r="215" className="film-ring fill-none stroke-accent" strokeWidth="9" />
        <line x1="752" y1="412" x2="852" y2="512" className="film-handle stroke-accent" strokeWidth="14" strokeLinecap="round" />
        {RING.map(([x, y], i) => <line key={i} x1="600" y1="260" x2={x} y2={y} className="film-link stroke-accent" strokeWidth="3" style={delay(15.5 + i * 0.06)} />)}
        {RING.map(([x, y], i) => (
          <g key={i} className="film-gather" style={{ "--fx": `${FROM[i][0]}px`, "--fy": `${FROM[i][1]}px`, "--fr": `${FROM[i][2]}deg`, ...delay(13.9 + i * 0.08) } as CSSProperties}>
            <rect x={x - 22} y={y - 28} width="44" height="56" className="fill-panel stroke-fg" strokeWidth="2.5" />
            <line x1={x - 12} y1={y - 10} x2={x + 12} y2={y - 10} className="stroke-muted" strokeWidth="2.5" /><line x1={x - 12} y1={y + 2} x2={x + 6} y2={y + 2} className="stroke-muted" strokeWidth="2.5" />
          </g>
        ))}
        <circle cx="600" cy="260" r="24" className="film-pop fill-accent" style={delay(15.4)} />
        </svg>
        <p className="film-last mt-3 text-center font-display text-4xl font-medium italic leading-none text-accent-text sm:text-6xl">
          This is RareFind.
          <span className="mt-2 block font-sans text-base not-italic text-muted sm:text-lg">Scattered evidence, brought together.</span>
        </p>
      </div>
    </div>
  );
}
