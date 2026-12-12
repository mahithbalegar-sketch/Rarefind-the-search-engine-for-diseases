import { countByYear } from "../services/europepmc";
import { useAsync } from "../lib";
import { ErrorState, LiveBadge, Loading } from "./ui";

const NOW = new Date().getFullYear();
const FROM = NOW - 14;

/** Papers per year: research keeps going long after a disease leaves the news. */
export default function Timeline({ q }: { q: string }) {
  const { data, error, loading, retry } = useAsync((s) => countByYear(q, FROM, NOW, s), [q]);
  if (loading) return <Loading rows={1} label="Counting papers per year" />;
  if (error || !data) return <ErrorState message={error ?? "no data"} retry={retry} />;
  const years = Object.entries(data).map(([y, n]) => ({ y: +y, n }));
  if (years.every((x) => x.n === null)) return <ErrorState message="Europe PMC did not respond" retry={retry} />;
  const max = Math.max(1, ...years.map((x) => x.n ?? 0));
  const total = years.reduce((a, x) => a + (x.n ?? 0), 0);
  const last = data[NOW - 1];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end gap-x-8 gap-y-3">
        <div><p className="font-display text-3xl font-bold text-teal">{total.toLocaleString()}</p><p className="text-xs text-slate-400">papers {FROM}–{NOW}</p></div>
        {last != null && <div><p className="font-display text-3xl font-bold text-white">{last.toLocaleString()}</p><p className="text-xs text-slate-400">published in {NOW - 1}</p></div>}
        <LiveBadge source="Europe PMC" />
      </div>
      <div className="flex h-40 items-end gap-1 sm:gap-1.5" role="img" aria-label={`Papers per year, ${FROM} to ${NOW}: ${years.map((x) => `${x.y}: ${x.n ?? "unavailable"}`).join(", ")}`}>
        {years.map(({ y, n }) => (
          <div key={y} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-raised px-2 py-1 text-xs text-white group-hover:block">{y}: {n?.toLocaleString() ?? "unavailable"}</span>
            <div className={`rounded-t ${n === null ? "h-1 bg-slate-600" : y === NOW ? "bg-teal/40" : "bg-gradient-to-t from-teal/50 to-teal"}`} style={n === null ? undefined : { height: `${Math.max(2, (n / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-500"><span>{FROM}</span><span>{NOW} (so far)</span></div>
    </div>
  );
}
