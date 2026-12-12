// Hero illustration: a faded headline giving way to the network of evidence RareFind connects.
const NODES = [
  { x: 320, y: 215, r: 34, label: "Disease", main: true },
  { x: 495, y: 85, r: 20, label: "Genes" },
  { x: 560, y: 225, r: 20, label: "Symptoms" },
  { x: 470, y: 345, r: 22, label: "Research" },
  { x: 290, y: 375, r: 20, label: "Clinical trials" },
  { x: 115, y: 320, r: 20, label: "Countries" },
];
const SAT = [[60, 60], [175, 45], [540, 40], [575, 200], [590, 360], [210, 405], [395, 410], [30, 210]];

export const HeadlineCard = () => (
    <div className="absolute left-0 top-2 z-10 w-56 -rotate-3 rounded-lg border border-white/10 bg-[#e9e6dd] p-3 font-serif text-navy shadow-2xl [mask-image:linear-gradient(to_bottom,black_40%,transparent)] animate-[fadeHeadline_6s_ease-in-out_infinite]">
      <p className="text-[9px] font-sans font-bold tracking-wide text-red-700">BREAKING</p>
      <p className="text-sm font-bold leading-tight">Rare disease makes national headlines</p>
      <div className="mt-2 grid gap-1">{[90, 80, 95, 60].map((w, i) => <span key={i} className="h-1 rounded bg-navy/20" style={{ width: `${w}%` }} />)}</div>
    </div>
);

export default function EvidenceGraph() {
  const c = NODES[0];
  return (
    <div className="relative" aria-hidden>
      <HeadlineCard />
      <svg viewBox="0 0 620 440" className="w-full">
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor="#35d6c5" stopOpacity=".45" /><stop offset="1" stopColor="#35d6c5" stopOpacity="0" /></radialGradient>
          <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stopColor="#35d6c5" stopOpacity=".15" /><stop offset="1" stopColor="#35d6c5" stopOpacity=".7" /></linearGradient>
        </defs>
        <circle cx={c.x} cy={c.y} r="170" fill="url(#glow)" />
        {SAT.map(([x, y], i) => {
          const n = NODES[(i % 5) + 1];
          return <g key={i}><line x1={x} y1={y} x2={n.x} y2={n.y} stroke="#35d6c5" strokeOpacity=".12" /><circle cx={x} cy={y} r="3.5" fill="#35d6c5" fillOpacity=".45" /></g>;
        })}
        {NODES.slice(1).map((n, i) => (
          <line key={n.label} x1={c.x} y1={c.y} x2={n.x} y2={n.y} stroke="url(#edge)" strokeWidth="2" strokeDasharray="6 8"
            className="animate-[flow_2.4s_linear_infinite]" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
        {NODES.map((n, i) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r={n.r + 10} fill="#35d6c5" fillOpacity=".08" className="origin-center animate-[pulse-ring_3s_ease-out_infinite]" style={{ transformBox: "fill-box", animationDelay: `${i * 0.5}s` }} />
            <circle cx={n.x} cy={n.y} r={n.r} fill={n.main ? "#35d6c5" : "#101b30"} stroke="#35d6c5" strokeWidth="2" />
            <text x={n.x} y={n.y + n.r + 20} textAnchor="middle" fill={n.main ? "#fff" : "#cbd5e1"} fontSize={n.main ? 18 : 15} fontWeight="600" fontFamily="Space Grotesk, Inter, sans-serif">{n.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
