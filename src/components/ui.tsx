import { useState, type ReactNode } from "react";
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
        <svg aria-hidden className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder}
          className={`w-full rounded-sm border border-fg/80 bg-panel pl-12 pr-4 text-base text-fg placeholder:text-muted outline-none transition focus:border-fg focus:ring-2 focus:ring-accent/25 ${big ? "h-14" : "h-12"}`}
        />
      </div>
      <button className={`rounded-sm bg-accent px-7 font-bold text-white transition hover:bg-[#b4532b] active:scale-[.98] ${big ? "h-14" : "h-12"}`}>{label}</button>
    </form>
  );
}

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`glass rounded-sm p-5 ${className}`}>{children}</div>
);

export const Tag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center border border-line px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[.08em] text-muted">{children}</span>
);

export const SampleBadge = () => (
  <span className="inline-flex items-center gap-1.5 border border-dashed border-fg px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[.08em] text-fg" title="The live source was unreachable, so labelled sample data is shown">
    Example record · live data not available here
  </span>
);

export const LiveBadge = ({ source }: { source: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.08em] text-fg" title={`Fetched live from ${source} just now`}>
    <span className="size-1.5 rounded-full bg-accent" /> Live · {source}
  </span>
);

export const DataBadge = ({ sample, source }: { sample?: boolean; source: string }) => (sample ? <SampleBadge /> : <LiveBadge source={source} />);

export const SectionTitle = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <div className="mb-5">
    <h2 className="font-display text-3xl font-medium tracking-tight text-fg md:text-[40px] md:leading-[1.05]">{children}</h2>
    {sub && <p className="mt-1 text-muted">{sub}</p>}
  </div>
);

export function Loading({ rows = 3, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton h-24 rounded-sm" />)}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <Card className="text-center text-muted"><p>{children}</p></Card>
);

export const ErrorState = ({ message, retry, children }: { message: string; retry?: () => void; children?: ReactNode }) => (
  <Card className="border-l-[3px] border-l-accent">
    <p role="alert" className="font-display text-xl text-fg">We couldn't load this information right now.</p>
    <p className="mt-1 text-sm text-muted">Please try again in a moment. ({message})</p>
    <div className="mt-3 flex flex-wrap gap-3 text-sm">
      {retry && <button onClick={retry} className="border border-fg px-3 py-2 font-semibold text-fg hover:bg-fg hover:text-panel">Try again</button>}
      {children}
    </div>
  </Card>
);

export function DiseaseCard({ d }: { d: Disease }) {
  return (
    <a href={diseaseHref(d.id)} className="glass group flex flex-col rounded-sm p-5 hover:border-fg">
      <h3 className="font-display text-2xl font-medium leading-tight text-fg first-letter:uppercase">{d.name}</h3>
      {d.synonyms.length > 0 && <p className="mt-1 text-base text-muted">Also called {d.synonyms.slice(0, 2).join(", ")}</p>}
      <p className="mt-3 line-clamp-3 text-base text-fg/80">{d.description ?? "No description available."}</p>
      <span className="mt-auto pt-4 text-base font-semibold text-accent-text group-hover:underline">Read about this disease →</span>
    </a>
  );
}

export function PaperCard({ p, abstract = true }: { p: Paper; abstract?: boolean }) {
  return (
    <Card className="transition duration-200 hover:border-fg">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Tag>{SOURCES[p.source] ?? p.source}</Tag>
        {p.date ?? p.year}
      </div>
      <a href={p.url} target="_blank" rel="noreferrer" className="font-display text-lg font-medium leading-snug text-fg hover:text-accent-text">{p.title}</a>
      <p className="mt-1 line-clamp-1 text-sm text-muted">{p.authors}</p>
      {p.journal && <p className="text-sm italic text-muted">{p.journal}</p>}
      {abstract && p.abstract && <p className="mt-3 line-clamp-3 text-sm text-fg/80">{p.abstract}</p>}
      <a href={p.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent-text hover:underline">
        {p.url.startsWith("https://doi.org/") ? "Original source (DOI) ↗" : "Europe PMC record ↗"}
      </a>
    </Card>
  );
}
