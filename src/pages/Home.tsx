import { go, webglOk } from "../lib";
import { SearchBar } from "../components/ui";
import EvidenceGraph, { HeadlineCard } from "../components/EvidenceGraph";
import { lazy, Suspense } from "react";

const Globe3D = lazy(() => import("../components/Globe3D"));
const GL = typeof window !== "undefined" && webglOk();

const FLOW: [string, string][] = [
  ["Type a disease", "Its name, another name it goes by, or its ID"],
  ["Read the brief", "A short summary in plain sentences, each with its source"],
  ["Read the full page", "Symptoms, genes, related diseases and references"],
];
const TOPICS = ["Pompe disease", "SMA", "Fabry disease", "Wilson disease", "Batten disease"];

export default function Home() {
  return (
    <div className="grid gap-20">
      <section className="grid items-center gap-10 border-b border-fg pb-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="rise">
          <p className="kicker mb-6 flex items-center gap-3"><span className="h-px w-10 bg-accent" />After the headlines</p>
          <h1 className="font-display text-[44px] font-medium leading-[0.98] tracking-tight text-fg sm:text-6xl xl:text-[84px]">
            <span className="line">Beyond the headlines.</span>{" "}
            <em className="line font-normal [animation-delay:.25s]"><span className="underline-draw">Into the evidence.</span></em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg/80">Search any rare disease and read what is known about it, in plain sentences with sources.</p>
          <div className="mt-9 max-w-xl"><SearchBar big label="Search" placeholder="Type a disease name, e.g. Pompe disease" onSearch={(q) => go(`/diseases?q=${encodeURIComponent(q)}`)} /></div>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            Try
            {TOPICS.map((t) => (
              <a key={t} href={`#/diseases?q=${encodeURIComponent(t)}`} className="border-b border-line text-fg hover:border-accent hover:text-accent-text">{t}</a>
            ))}
          </p>
          <p className="mt-10 text-xs text-muted">
            Disease records from the <span className="font-semibold text-fg">Monarch Initiative</span>
          </p>
        </div>
        <figure className="rise relative mx-auto w-full max-w-lg [animation-delay:.15s]">
          {GL ? (
            <Suspense fallback={<EvidenceGraph />}>
              <HeadlineCard />
              <Globe3D className="float aspect-square w-full" />
            </Suspense>
          ) : <EvidenceGraph />}
          <figcaption className="figcap mt-3 border-t border-line pt-2">Drag the globe to turn it.</figcaption>
        </figure>
      </section>

      <section aria-label="How RareFind works">
        <p className="kicker mb-5">How it works</p>
        <ol className="stagger grid border-t border-fg md:grid-cols-3">
          {FLOW.map(([t, d], i) => (
            <li key={t} className="border-b border-line p-5 md:border-b-0 md:border-r md:last:border-r-0">
              <span className="font-display text-4xl font-normal italic text-accent-text">{i + 1}</span>
              <p className="mt-3 font-display text-2xl font-medium text-fg">{t}</p>
              <p className="mt-1 text-base text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="-mx-4 bg-side px-6 py-14 text-fg md:-mx-10 md:px-14 md:py-20">
        <p className="kicker mb-6">Our mission</p>
        <p className="max-w-4xl font-display text-3xl font-normal leading-tight md:text-5xl">
          A rare disease makes the news for a moment. <em className="text-accent-text">The patients, and the research, carry on.</em>
        </p>
        <div className="mt-10 grid gap-8 border-t border-fg/20 pt-8 text-fg/75 md:grid-cols-3">
          <p>Coverage arrives when a family crowdfunds a costly drug or a breakthrough is announced. Then it stops, while the questions remain.</p>
          <p>Knowledge about rare diseases is scattered across ontologies, journals and trial registries, in many countries and languages. That keeps families and clinicians from finding what already exists.</p>
          <p>RareFind connects those public sources in one place and links every fact back to where it came from, so the evidence stays discoverable long after the headlines fade.</p>
        </div>
      </section>
    </div>
  );
}
