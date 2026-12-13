import { go, webglOk } from "../lib";
import { SearchBar } from "../components/ui";
import EvidenceGraph, { HeadlineCard } from "../components/EvidenceGraph";
import { lazy, Suspense } from "react";
import Walk from "../components/Walk";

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

      <section aria-label="The story">
        <p className="kicker mb-5">The story, in one walk</p>
        <Walk />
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

      <section aria-label="Our story" className="border-t border-fg pt-6">
        <p className="kicker mb-8">Our story</p>
        <p className="max-w-4xl font-display text-3xl font-medium leading-tight text-fg md:text-5xl">Every day, we see stories about rare diseases in the news.</p>
        <ul className="stagger mt-10 grid gap-px bg-line md:grid-cols-3">
          {["A family searching for answers.", "A patient waiting for a breakthrough.", "A scientific discovery that gives people hope."].map((t) => (
            <li key={t} className="bg-page py-6 font-display text-2xl italic leading-snug text-fg md:px-6 md:first:pl-0">{t}</li>
          ))}
        </ul>
      </section>

      <section className="grid gap-5">
        <p className="font-display text-4xl font-medium leading-tight text-fg md:text-6xl">For a moment, the world pays attention.</p>
        <p className="font-display text-4xl font-medium leading-tight text-muted/60 md:text-6xl">Then the headlines disappear.</p>
        <p className="font-display text-4xl font-medium leading-tight text-accent-text md:text-6xl">But the challenges don’t disappear with them.</p>
      </section>

      <section>
        <ul className="grid border-t border-fg sm:grid-cols-3">
          {["Research continues.", "Patients still need answers.", "Scientists continue investigating."].map((t, i) => (
            <li key={t} className="border-b border-line py-6 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0">
              <span className="font-display text-3xl italic text-accent-text">{i + 1}</span>
              <p className="mt-2 font-display text-2xl font-medium text-fg">{t}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl text-xl leading-relaxed text-fg/80">And valuable knowledge remains scattered across research papers, disease databases, clinical trial registries and organisations around the world.</p>
      </section>

      <section className="-mx-4 bg-side px-6 py-16 md:-mx-10 md:px-14 md:py-24">
        <p className="kicker mb-6">That made us think about a question</p>
        <p className="max-w-4xl font-display text-4xl italic leading-[1.1] text-fg md:text-6xl">What happens to all the evidence after the headlines fade?</p>
      </section>

      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <p className="text-xl text-muted">We wanted to build something that helps people discover that evidence.</p>
          <p className="mt-4 font-display text-4xl font-medium leading-tight text-fg md:text-5xl">That’s why we created RareFind.</p>
        </div>
        <div className="grid gap-5 text-lg leading-relaxed text-fg/80">
          <p>RareFind is a rare-disease research explorer designed to connect disease information, scientific publications, clinical studies and global research.</p>
          <p>Instead of searching through disconnected sources, users can explore a disease, understand what research exists, follow the scientific evidence and discover where more research may be needed.</p>
          <p className="border-l-[3px] border-accent pl-5 font-display text-2xl leading-snug text-fg">We are not building another medical diagnosis tool. We are building a bridge between scattered knowledge and the people trying to understand it.</p>
        </div>
      </section>

      <section className="border-t border-fg pt-12 text-center">
        <p className="mx-auto max-w-3xl font-display text-3xl leading-tight text-fg md:text-5xl">Because a rare disease deserves more than a moment in the news.</p>
        <p className="mx-auto mt-8 max-w-2xl text-xl text-muted">The headlines may fade. The search for answers must continue.</p>
        <p className="mt-8 font-display text-5xl font-medium italic text-accent-text md:text-7xl">This is RareFind.</p>
        <a href="#/diseases" className="mt-10 inline-block rounded-sm bg-accent px-8 py-4 text-lg font-bold text-white transition hover:bg-[#b4532b]">Search a disease →</a>
      </section>
    </div>
  );
}
