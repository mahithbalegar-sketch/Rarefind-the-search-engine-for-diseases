// The story as one walk: a man passes the headline, watches it fade, crosses the scattered evidence and reaches RareFind.
const CAPTIONS = [
  ["The headline", "A rare disease makes the news. For a moment, the world pays attention."],
  ["The silence", "Then the headlines disappear. The challenges do not."],
  ["The scattered evidence", "Research goes on, spread across papers, databases and trial registries."],
  ["RareFind", "One place to search a disease and read what is known."],
];

const limb = "fill-fg [transform-box:fill-box] [transform-origin:top_center]";

export default function Walk({ film }: { film?: boolean }) {
  return (
    <figure aria-label="Illustrated story: a man walks from a news headline, past fading papers and scattered evidence, to RareFind">
      <svg viewBox="0 0 1200 340" className="w-full overflow-hidden" aria-hidden>
        <line x1="0" y1="300" x2="1200" y2="300" className="stroke-fg" strokeWidth="2" />
        {[60, 330, 620, 900, 1150].map((x) => <line key={x} x1={x} y1="312" x2={x + 46} y2="312" className="stroke-line" strokeWidth="2" />)}

        {/* 1 · the headline */}
        <g>
          <line x1="118" y1="300" x2="118" y2="130" className="stroke-fg" strokeWidth="4" /><line x1="202" y1="300" x2="202" y2="130" className="stroke-fg" strokeWidth="4" />
          <rect x="96" y="120" width="128" height="104" className="fill-panel stroke-fg" strokeWidth="2.5" />
          <text x="108" y="144" className="fill-accent" fontSize="13" fontWeight="700" fontFamily="Inter, sans-serif" letterSpacing="1.5">BREAKING</text>
          <rect x="108" y="154" width="104" height="9" className="fill-fg" /><rect x="108" y="170" width="78" height="9" className="fill-fg" />
          {[188, 198, 208].map((y) => <rect key={y} x="108" y={y} width={y === 208 ? 60 : 104} height="3" className="fill-muted" />)}
        </g>

        {/* 2 · the headlines fade */}
        <g>
          <line x1="418" y1="300" x2="418" y2="130" className="stroke-muted" strokeWidth="4" /><line x1="502" y1="300" x2="502" y2="130" className="stroke-muted" strokeWidth="4" />
          <rect x="396" y="120" width="128" height="104" className="fill-none stroke-muted" strokeWidth="2.5" strokeDasharray="7 7" />
          {[0, 1, 2].map((i) => (
            <g key={i} className="walk-fly" style={{ animationDelay: `${i * -1.5}s` }}>
              <rect x={430 + i * 18} y={150 + i * 16} width="44" height="56" className="fill-panel stroke-fg" strokeWidth="2" transform={`rotate(${-14 + i * 12} ${452 + i * 18} ${178 + i * 16})`} />
            </g>
          ))}
        </g>

        {/* 3 · scattered evidence */}
        <g>
          {[[690, 268, -18], [722, 252, 9], [762, 272, -6], [798, 246, 22], [826, 274, -12], [742, 214, 14], [786, 198, -20]].map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x + 16} ${y + 20})`}>
              <rect x={x} y={y - 12} width="32" height="40" className="fill-panel stroke-fg" strokeWidth="2" />
              <line x1={x + 6} y1={y} x2={x + 26} y2={y} className="stroke-muted" strokeWidth="2" /><line x1={x + 6} y1={y + 9} x2={x + 20} y2={y + 9} className="stroke-muted" strokeWidth="2" />
            </g>
          ))}
          <text x="752" y="168" className="fill-muted" fontSize="44" fontStyle="italic" fontFamily="Newsreader, Georgia, serif">?</text>
        </g>

        {/* 4 · RareFind */}
        <g>
          <circle cx="1052" cy="150" r="78" className="walk-glow fill-accent" opacity=".14" />
          <line x1="1052" y1="300" x2="1052" y2="212" className="stroke-fg" strokeWidth="6" />
          <circle cx="1052" cy="150" r="60" className="fill-panel stroke-accent" strokeWidth="7" />
          {[[1030, 168], [1076, 172], [1040, 122], [1080, 132]].map(([x, y]) => <line key={x} x1="1054" y1="150" x2={x} y2={y} className="stroke-accent" strokeWidth="2" />)}
          {[[1030, 168], [1076, 172], [1040, 122], [1080, 132]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" className="fill-panel stroke-accent" strokeWidth="2.5" />)}
          <circle cx="1054" cy="150" r="10" className="fill-accent" />
        </g>

        {/* the walker */}
        <g className="walk-x">
          <g transform="translate(560 300)">
            <g className="walk-bob">
              <rect x="-3.5" y="-100" width="7" height="42" rx="3.5" className={`${limb} walk-swing-b`} />
              <rect x="-4.5" y="-52" width="9" height="52" rx="4" className={`${limb} walk-swing-b`} />
              <rect x="-4.5" y="-52" width="9" height="52" rx="4" className={`${limb} walk-swing-a`} />
              <path d="M-11-104h22l5 58h-32z" className="fill-fg" />
              <path d="M-11-104h22l2 20h-26z" className="fill-accent" />
              <circle cy="-120" r="13" className="fill-fg" />
              <path d="M-15-126h30l-4-9h-22z" className="fill-fg" />
              <rect x="-3.5" y="-100" width="7" height="42" rx="3.5" className={`${limb} walk-swing-a`} />
            </g>
          </g>
        </g>
      </svg>

      {!film && (
      <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-fg pt-6 lg:grid-cols-4">
        {CAPTIONS.map(([t, d], i) => (
          <li key={t} className="walk-cap" style={{ animationDelay: `${i ? -(28 - i * 7) : 0}s` }}>
            <span className="font-display text-3xl italic text-accent-text">{i + 1}</span>
            <p className="mt-1 font-display text-2xl font-medium text-fg">{t}</p>
            <p className="mt-1 text-base text-muted">{d}</p>
          </li>
        ))}
      </ol>
      )}
    </figure>
  );
}
