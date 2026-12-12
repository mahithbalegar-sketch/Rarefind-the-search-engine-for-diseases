import { searchDiseases } from "../services/monarch";
import { searchPapers } from "../services/europepmc";
import type { Disease } from "../services/types";
import { go, useAsync, webglOk } from "../lib";
import { Card, DataBadge, DiseaseCard, Empty, ErrorState, Loading, LiveBadge, PaperCard, SearchBar, SectionTitle } from "../components/ui";
import CountryMap from "../components/CountryMap";
import EvidenceGraph, { HeadlineCard } from "../components/EvidenceGraph";
import { lazy, Suspense } from "react";

const Globe3D = lazy(() => import("../components/Globe3D"));
const GL = typeof window !== "undefined" && webglOk();

const FEATURED = ["Pompe disease", "spinal muscular atrophy", "Gaucher disease", "Duchenne muscular dystrophy", "cystic fibrosis", "Huntington disease"];
const FLOW: [string, string, string][] = [
  ["Find the disease", "By name, alternative name or ID", "#/diseases"],
  ["See the biology", "Symptoms and causal genes", "#/diseases?q=Pompe%20disease"],
  ["Read the research", "Papers and preprints", "#/research"],
  ["Track the trials", "Registered clinical studies", "#/diseases?q=spinal%20muscular%20atrophy"],
  ["Map the evidence", "Where research comes from", "#/map"],
];
const TOPICS = ["Pompe disease", "SMA", "Fabry disease", "Wilson disease", "Batten disease"];

async function loadFeatured(signal: AbortSignal) {
  const results = await Promise.all(FEATURED.map((f) => searchDiseases(f, 1, signal)));
  const seen = new Set<string>();
  const data = results.flatMap((r) => r.data).filter((d: Disease) => !seen.has(d.id) && seen.add(d.id));
  return { data, sample: results.some((r) => r.sample) };
}

export default function Home() {
  const featured = useAsync(loadFeatured, []);
  const papers = useAsync((s) => searchPapers({ q: '"rare disease" OR "rare diseases"', newest: true, size: 3 }, s), []);

  return (
    <div className="grid gap-16">
      <section className="relative grid items-center gap-8 overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-br from-surface/90 via-navy/80 to-navy px-6 py-12 md:px-12 md:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-teal/10 blur-3xl" />
        <div className="relative rise">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
            <span className="size-1.5 rounded-full bg-teal" /> After the headlines
          </p>
          <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-white md:text-6xl">
            Beyond the headlines. <span className="bg-gradient-to-r from-teal to-sky-300 bg-clip-text text-transparent">Into the evidence.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">Explore rare diseases, discover global research and connect the evidence that matters.</p>
          <div className="mt-8 max-w-xl"><SearchBar big onSearch={(q) => go(`/diseases?q=${encodeURIComponent(q)}`)} /></div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            Try:
            {TOPICS.map((t) => (
              <a key={t} href={`#/diseases?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-slate-200 transition hover:border-teal/50 hover:text-teal">{t}</a>
            ))}
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            Live data from
            {["Monarch Initiative", "Europe PMC", "ClinicalTrials.gov"].map((x) => <span key={x} className="font-semibold text-slate-300">{x}</span>)}
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-lg rise [animation-delay:.15s]">
          {GL ? (
            <Suspense fallback={<EvidenceGraph />}>
              <HeadlineCard />
              <Globe3D className="aspect-square w-full" />
              <p className="pointer-events-none absolute bottom-2 right-2 rounded-full border border-white/10 bg-navy/70 px-3 py-1 text-xs text-slate-400">Drag to explore</p>
            </Suspense>
          ) : <EvidenceGraph />}
        </div>
      </section>

      <section aria-label="How RareFind works">
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {FLOW.map(([t, d, href], i) => (
            <li key={t} className={`relative ${i === FLOW.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}>
              <a href={href} className="group block h-full rounded-2xl border border-white/[0.06] bg-surface/70 p-4 transition hover:-translate-y-0.5 hover:border-teal/40">
                <span className="mb-3 grid size-9 place-items-center rounded-lg bg-teal/10 font-display text-sm font-bold text-teal">{i + 1}</span>
                <p className="font-display font-semibold text-white group-hover:text-teal">{t}</p>
                <p className="mt-1 text-sm text-slate-400">{d}</p>
              </a>
              {i < FLOW.length - 1 && <span aria-hidden className="absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 text-teal/60 lg:block">→</span>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="Disease records from the Monarch Initiative knowledge graph.">Explore rare diseases</SectionTitle>
          <a href="#/diseases" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Disease Explorer →</a>
        </div>
        {featured.loading ? <Loading rows={2} /> : featured.error ? <ErrorState message={featured.error} retry={featured.retry} /> : (
          <>
            <div className="mb-3"><DataBadge sample={featured.data!.sample} source="Monarch Initiative" /></div>
            {featured.data!.data.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{featured.data!.data.map((d) => <DiseaseCard key={d.id} d={d} />)}</div>
            ) : <Empty>No diseases could be loaded right now.</Empty>}
          </>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="The newest rare-disease papers indexed by Europe PMC.">Research discovery</SectionTitle>
          <a href="#/research" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Research Explorer →</a>
        </div>
        {papers.loading ? <Loading /> : papers.error ? <ErrorState message={papers.error} retry={papers.retry} /> : (
          papers.data!.papers.length ? (
            <>
              <div className="mb-3"><LiveBadge source="Europe PMC" /></div>
              <div className="grid gap-4 lg:grid-cols-3">{papers.data!.papers.map((p) => <PaperCard key={p.id} p={p} abstract={false} />)}</div>
            </>
          ) : <Empty>Europe PMC returned no recent papers.</Empty>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle sub="Europe PMC records on rare diseases, by author affiliation country.">Global evidence</SectionTitle>
          <a href="#/map" className="mb-5 text-sm font-semibold text-teal hover:underline">Open Evidence Map →</a>
        </div>
        <CountryMap q="" compact />
      </section>

      <section>
        <Card className="bg-gradient-to-br from-raised to-surface p-8 md:p-10">
          <SectionTitle>Our mission</SectionTitle>
          <div className="grid gap-6 text-slate-300 md:grid-cols-3">
            <p>A rare disease makes the news when a family crowdfunds a costly drug or a breakthrough is announced. Then the coverage stops — but the patients, and the research, carry on.</p>
            <p>Knowledge about rare diseases is scattered across ontologies, journals and trial registries, in many countries and languages. That fragmentation keeps families and clinicians from finding what already exists.</p>
            <p>RareFind connects those public sources in one place and links every fact back to where it came from, so the evidence stays discoverable long after the headlines fade.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
