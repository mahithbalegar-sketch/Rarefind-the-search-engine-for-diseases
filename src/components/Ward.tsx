// Opening scene: hospital doors open onto a ward. Drawn without graphic detail, out of respect for patients.
import { Person } from "./Film";

const ECG = "M0 0h14l5-16 8 32 6-16h16l5-16 8 32 6-16h14";

function Bed({ x, child, flat, n }: { x: number; child?: boolean; flat?: boolean; n: number }) {
  const y = 380, w = child ? 200 : 260;
  return (
    <g>
      <line x1={x - 34} y1="440" x2={x - 34} y2="200" className="stroke-fg" strokeWidth="4" /><line x1={x - 50} y1="440" x2={x - 18} y2="440" className="stroke-fg" strokeWidth="4" />
      <rect x={x - 48} y="196" width="28" height="42" rx="5" className="fill-accent" opacity={flat ? 0.45 : 1} />
      <path d={`M${x - 34} 238 q4 70 ${child ? 60 : 74} 112`} className="fill-none stroke-muted" strokeWidth="2" />
      <rect x={x - 8} y={y - 52} width="10" height="112" className="fill-fg" /><rect x={x + w - 2} y={y - 18} width="8" height="78" className="fill-fg" />
      <rect x={x} y={y} width={w} height="12" className="fill-fg" />
      <rect x={x + 2} y={y - 24} width={w - 4} height="24" className="fill-panel stroke-fg" strokeWidth="2" />
      <rect x={x + 8} y={y - 40} width="58" height="18" rx="9" className="fill-panel stroke-fg" strokeWidth="2" />
      <circle cx={x + 42} cy={y - 48} r={child ? 12 : 15} className="fill-fg" />
      <path d={`M${x + 60} ${y - 24} q24 -34 ${child ? 60 : 84} -28 q${child ? 50 : 80} 6 ${child ? 70 : 104} 28z`} className="fill-side stroke-fg" strokeWidth="2" />
      <rect x={x + w - 70} y="182" width="96" height="66" rx="7" className="fill-fg" />
      <g transform={`translate(${x + w - 62} 216)`}>
        <path d={ECG} className={`ward-ecg fill-none stroke-accent ${flat ? "ward-ecg-stop" : ""}`} strokeWidth="3" style={{ animationDelay: `${-n * 0.4}s, 6s` }} />
        {flat && <line x1="0" y1="0" x2="80" y2="0" className="ward-flat stroke-panel" strokeWidth="3" />}
      </g>
    </g>
  );
}

export default function Ward() {
  return (
    <div>
      <div className="film-stage ward">
        <div className="absolute inset-0 overflow-hidden rounded-[14px] border border-fg bg-panel">
          <svg viewBox="0 0 1200 560" className="size-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
            <rect width="1200" height="440" className="fill-panel" /><rect y="440" width="1200" height="120" className="fill-side" />
            <line x1="0" y1="440" x2="1200" y2="440" className="stroke-fg" strokeWidth="3" />
            {[150, 530, 910].map((x, i) => <g key={x}><rect x={x} y="40" width="150" height="110" className="fill-side stroke-fg" strokeWidth="3" /><line x1={x + 75} y1="40" x2={x + 75} y2="150" className="stroke-fg" strokeWidth="2" /><path d={`M${x + 250} 0v26l-22 20h44l-22-20`} className={`fill-accent stroke-fg ${i === 2 ? "ward-dim" : ""}`} strokeWidth="2" /></g>)}
            <Bed x={110} n={0} /><Person x={420} y={440} s={1.7} />
            <Bed x={500} n={1} child /><Person x={760} y={440} s={1.8} /><Person x={806} y={440} s={1.1} className="fill-accent" />
            <Bed x={880} n={2} flat />
          </svg>
        </div>
        {["left", "right"].map((side) => (
          <div key={side} className={`ward-door ward-door-${side}`}>
            <span className="ward-window" />
            <span className={`absolute top-1/2 h-16 w-2 -translate-y-1/2 bg-fg ${side === "left" ? "right-5" : "left-5"}`} />
            {side === "left" && <span className="absolute left-6 top-6 font-sans text-xs font-bold tracking-[.2em] text-muted">WARD</span>}
            {side === "right" && <svg viewBox="0 0 24 24" className="absolute right-6 top-5 size-7 fill-accent" aria-hidden><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" /></svg>}
          </div>
        ))}
      </div>
      <div className="relative mt-6 h-24 text-center font-display text-2xl font-medium leading-tight text-fg sm:text-4xl">
        <p className="ward-cap1 absolute inset-x-0">Behind every headline, there are people still suffering.</p>
        <p className="ward-cap2 absolute inset-x-0">Some are still waiting. <span className="text-accent-text">Some run out of time.</span></p>
      </div>
    </div>
  );
}
