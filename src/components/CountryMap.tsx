import { lazy, Suspense, useState } from "react";

const Globe3D = lazy(() => import("./Globe3D"));
import { countByCountry } from "../services/europepmc";
import { useAsync, webglOk } from "../lib";
import { Card, ErrorState, LiveBadge, Loading } from "./ui";

// Tile-grid cartogram: [name, ISO code, column, row]. Positions are approximate, not a geographic projection.
export const COUNTRIES: [string, string, number, number][] = [
  ["Canada", "CA", 2, 1], ["United Kingdom", "GB", 6, 1], ["Netherlands", "NL", 7, 1], ["Germany", "DE", 8, 1], ["Russia", "RU", 11, 1], ["South Korea", "KR", 12, 1],
  ["United States", "US", 2, 2], ["Spain", "ES", 5, 2], ["France", "FR", 6, 2], ["Italy", "IT", 7, 2], ["Turkey", "TR", 9, 2], ["China", "CN", 11, 2], ["Japan", "JP", 13, 2],
  ["Mexico", "MX", 2, 3], ["Egypt", "EG", 8, 3], ["Saudi Arabia", "SA", 9, 3], ["India", "IN", 10, 3],
  ["Colombia", "CO", 3, 4], ["Nigeria", "NG", 7, 4], ["Kenya", "KE", 8, 4], ["Singapore", "SG", 11, 4],
  ["Brazil", "BR", 4, 5], ["South Africa", "ZA", 8, 5], ["Australia", "AU", 13, 5],
  ["Argentina", "AR", 4, 6],
];

const shade = (n: number, max: number) => 0.15 + 0.85 * (Math.log1p(n) / Math.log1p(max || 1));
const europePmcUrl = (q: string, c: string) => `https://europepmc.org/search?query=${encodeURIComponent(`(${q}) AND AFF:"${c}"`)}`;

export default function CountryMap({ q, compact }: { q: string; compact?: boolean }) {
  const query = q.trim() || '"rare disease"';
  const { data, error, loading, retry } = useAsync((s) => countByCountry(query, COUNTRIES.map((c) => c[0]), s), [query]);
  const [sel, setSel] = useState<string>("India");

  if (loading) return <Loading rows={compact ? 1 : 2} label="Counting research records by country" />;
  if (error || !data) return <ErrorState message={error ?? "no data"} retry={retry} />;
  if (Object.values(data).every((v) => v === null)) return <ErrorState message="Europe PMC did not respond" retry={retry} />;

  const max = Math.max(...Object.values(data).map((v) => v ?? 0));
  const ranked = COUNTRIES.map((c) => ({ name: c[0], n: data[c[0]] })).sort((a, b) => (b.n ?? -1) - (a.n ?? -1));
  const s = ranked.find((r) => r.name === sel)!;
  const missing = ranked.filter((r) => r.n === null).length;

  return (
    <div className={compact ? "" : "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]"}>
      <Card className="overflow-hidden bg-gradient-to-br from-surface to-raised">
        <div className="grid gap-1 sm:gap-1.5" style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }} role="group" aria-label="Research records by country">
          {COUNTRIES.map(([name, code, col, row]) => {
            const n = data[name];
            return (
              <button key={code} onClick={() => setSel(name)} aria-pressed={sel === name}
                aria-label={`${name}: ${n === null ? "count unavailable" : `${n.toLocaleString()} records`}`}
                title={`${name}: ${n === null ? "unavailable" : n.toLocaleString()}`}
                className="grid aspect-square place-items-center rounded-md text-[9px] font-bold text-navy shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_4px_10px_-2px_rgb(0_0_0/0.5)] transition hover:-translate-y-0.5 hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-white sm:text-xs"
                style={{
                  gridColumn: col, gridRow: row,
                  background: n === null ? "repeating-linear-gradient(45deg,#334155 0 3px,#1e293b 3px 6px)" : `rgba(53,214,197,${shade(n, max)})`,
                }}>
                {code}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <LiveBadge source="Europe PMC" />
          {missing > 0 && <span className="text-amber-300">{missing} of {COUNTRIES.length} counts unavailable right now. <button onClick={retry} className="underline">Retry</button></span>}
          <span className="flex items-center gap-2">Fewer <span className="h-2 w-24 rounded bg-gradient-to-r from-teal/15 to-teal" /> More records</span>
          <span className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ background: "repeating-linear-gradient(45deg,#334155 0 3px,#1e293b 3px 6px)" }} /> Count unavailable</span>
        </div>
      </Card>

      {!compact && webglOk() && (
        <Card className="relative overflow-hidden bg-gradient-to-br from-surface to-navy xl:order-last xl:col-span-2">
          <p className="relative z-10 font-display text-lg font-semibold text-white">3D evidence globe</p>
          <p className="relative z-10 text-sm text-slate-400">Spike height = Europe PMC records for each country (log scale). Grey dots = count unavailable. Drag to rotate.</p>
          <Suspense fallback={<div className="h-[380px]" />}><Globe3D counts={data} className="mx-auto h-[380px] w-full max-w-2xl md:h-[460px]" /></Suspense>
        </Card>
      )}
      {!compact && (
        <div className="grid content-start gap-4">
          <Card>
            <p className="text-sm text-slate-400">Selected country</p>
            <p className="font-display text-2xl font-semibold text-white">{s.name}</p>
            <p className="mt-2 font-display text-4xl font-bold text-teal">{s.n === null ? "—" : s.n.toLocaleString()}</p>
            <p className="text-sm text-slate-400">{s.n === null ? "Count unavailable right now" : "evidence records"}</p>
            <a href={europePmcUrl(query, s.name)} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-teal hover:underline">See these records on Europe PMC ↗</a>
          </Card>
          <Card>
            <p className="mb-3 text-sm font-semibold text-white">Ranking</p>
            <ol className="grid gap-2 text-sm">
              {ranked.slice(0, 8).map((r, i) => (
                <li key={r.name} className="flex items-center gap-3">
                  <span className="w-5 text-slate-500">{i + 1}</span>
                  <button onClick={() => setSel(r.name)} className="w-28 truncate text-left text-slate-200 hover:text-teal">{r.name}</button>
                  <span className="h-2 flex-1 rounded bg-white/5"><span className="block h-2 rounded bg-teal" style={{ width: `${((r.n ?? 0) / (max || 1)) * 100}%` }} /></span>
                  <span className="w-16 text-right tabular-nums text-slate-400">{r.n?.toLocaleString() ?? "—"}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </div>
  );
}
