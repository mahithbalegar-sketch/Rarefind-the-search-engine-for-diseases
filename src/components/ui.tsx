import { useState, type MouseEvent, type ReactNode } from "react";
import type { Disease, Paper } from "../services/types";
import { SOURCES } from "../services/europepmc";
import { diseaseHref } from "../lib";

export const DISCLAIMER = "RareFind provides research information for educational purposes only. It does not provide medical advice or diagnosis.";

export function SearchBar({ initial = "", onSearch, placeholder = "Search diseases, symptoms, genes or research...", label = "Explore", big }: {
  initial?: string; onSearch: (q: string) => void; placeholder?: string; label?: string; big?: boolean;
}) {
  const [q, setQ] = useState(initial);
  return (
    <form role="search" className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); onSearch(q.trim()); }}>
      <div className="relative min-w-0 flex-[1_1_260px]">
        <svg aria-hidden className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder}
          className={`w-full rounded-xl border border-white/10 bg-white/[0.05] pl-12 pr-4 backdrop-blur-md text-base text-white placeholder:text-slate-500 outline-none transition focus:border-teal/60 focus:ring-2 focus:ring-teal/20 ${big ? "h-14" : "h-12"}`}
        />
      </div>
      <button className={`btn-glow rounded-xl bg-gradient-to-b from-[#5ae6d7] to-teal px-6 font-semibold text-navy transition hover:brightness-110 active:scale-[.98] ${big ? "h-14" : "h-12"}`}>{label}</button>
    </form>
  );
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tiltMove = (e: MouseEvent<HTMLDivElement>) => {
  if (still()) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-3px)`;
  el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
  el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
};
const tiltLeave = (e: MouseEvent<HTMLDivElement>) => {
  const st = e.currentTarget.style;
  st.transform = ""; st.removeProperty("--mx"); st.removeProperty("--my");
};

export const Card = ({ children, className = "", tilt }: { children: ReactNode; className?: string; tilt?: boolean }) => (
  <div onMouseMove={tilt ? tiltMove : undefined} onMouseLeave={tilt ? tiltLeave : undefined} className={`glass rounded-2xl p-5 ${className}`}>{children}</div>
);

export const Tag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center rounded-full border border-teal/25 bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal">{children}</span>
);

export const SampleBadge = () => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300" title="The live source was unreachable, so labelled sample data is shown">
    Sample data — live source unavailable
  </span>
);

export const LiveBadge = ({ source }: { source: string }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300" title={`Fetched live from ${source} just now`}>
    <span className="size-1.5 rounded-full bg-emerald-300" /> Live · {source}
  </span>
);

export const DataBadge = ({ sample, source }: { sample?: boolean; source: string }) => (sample ? <SampleBadge /> : <LiveBadge source={source} />);

export const SectionTitle = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <div className="mb-5">
    <h2 className="font-display text-2xl font-semibold text-white md:text-[28px]">{children}</h2>
    {sub && <p className="mt-1 text-slate-400">{sub}</p>}
  </div>
);

export function Loading({ rows = 3, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="glass h-24 animate-pulse rounded-2xl" />)}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <Card className="text-center text-slate-400"><p>{children}</p></Card>
);

export const ErrorState = ({ message, retry, children }: { message: string; retry?: () => void; children?: ReactNode }) => (
  <Card className="border-red-400/20">
    <p role="alert" className="text-red-300">Couldn't load this data: {message}.</p>
    <div className="mt-3 flex flex-wrap gap-3 text-sm">
      {retry && <button onClick={retry} className="rounded-lg border border-white/10 px-3 py-2 text-white hover:border-teal/50">Try again</button>}
      {children}
    </div>
  </Card>
);

export function DiseaseCard({ d }: { d: Disease }) {
  const code = d.xrefs.find((x) => x.id.startsWith("Orphanet"))?.id;
  return (
    <Card tilt className="group relative flex flex-col overflow-hidden transition duration-200 will-change-transform hover:border-teal/30 hover:shadow-[0_12px_40px_rgba(53,214,197,0.08)]">
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal/60 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="mb-2 flex flex-wrap gap-1.5">{d.listedIn.slice(0, 2).map((l) => <Tag key={l}>{l}</Tag>)}</div>
      <h3 className="font-display text-lg font-semibold first-letter:uppercase text-white group-hover:text-teal">{d.name}</h3>
      {d.synonyms.length > 0 && <p className="mt-0.5 text-sm text-slate-400">Also: {d.synonyms.slice(0, 3).join(" · ")}</p>}
      <p className="mt-3 line-clamp-3 text-sm text-slate-300">{d.description ?? "No description in the source record."}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="font-mono text-xs text-slate-500">
          {d.id}{code && ` · ${code}`}
          <a href={d.sourceUrl} target="_blank" rel="noreferrer" className="ml-2 font-sans text-slate-400 underline hover:text-teal">Source ↗</a>
        </span>
        <a href={diseaseHref(d.id)} className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-teal hover:bg-teal/10">View details →</a>
      </div>
    </Card>
  );
}

export function PaperCard({ p, abstract = true }: { p: Paper; abstract?: boolean }) {
  return (
    <Card tilt className="border-l-2 border-l-teal/40 transition duration-200 hover:border-l-teal">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <Tag>{SOURCES[p.source] ?? p.source}</Tag>
        {p.date ?? p.year}
      </div>
      <a href={p.url} target="_blank" rel="noreferrer" className="font-display text-base font-semibold text-white hover:text-teal">{p.title}</a>
      <p className="mt-1 line-clamp-1 text-sm text-slate-400">{p.authors}</p>
      {p.journal && <p className="text-sm italic text-slate-500">{p.journal}</p>}
      {abstract && p.abstract && <p className="mt-3 line-clamp-3 text-sm text-slate-300">{p.abstract}</p>}
      <a href={p.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-teal hover:underline">
        {p.url.startsWith("https://doi.org/") ? "Original source (DOI) ↗" : "Europe PMC record ↗"}
      </a>
    </Card>
  );
}
