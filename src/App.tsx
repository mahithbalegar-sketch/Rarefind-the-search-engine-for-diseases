import { useEffect, useState } from "react";
import { go, useRoute } from "./lib";
import Home from "./pages/Home";
import Explorer from "./pages/Explorer";
import Detail from "./pages/Detail";
import Research from "./pages/Research";
import EvidenceMap from "./pages/EvidenceMap";
import About from "./pages/About";

const NAV = [
  { href: "#/", label: "Home", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "#/diseases", label: "Explore Diseases", icon: "M9 3v6L4 18a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-5-9V3M8 3h8" },
  { href: "#/research", label: "Research", icon: "M4 4h11l5 5v11H4zM14 4v5h5M8 13h8M8 17h5" },
  { href: "#/map", label: "Evidence Map", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" },
  { href: "#/about", label: "About", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" },
];

function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2.5 font-display text-xl font-bold text-white">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <circle cx="14" cy="14" r="9" fill="none" stroke="#35d6c5" strokeWidth="2.5" />
        <path d="m21 21 7 7" stroke="#35d6c5" strokeWidth="3" strokeLinecap="round" />
        <path d="M10 17c2-6 6-6 8 0" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
      RareFind
    </a>
  );
}

function NavLinks({ path, onClick }: { path: string; onClick?: () => void }) {
  const active = (href: string) => {
    const p = href.slice(1);
    return p === "/" ? path === "/" : path.startsWith(p) || (p === "/diseases" && path.startsWith("/disease/"));
  };
  return (
    <nav aria-label="Main" className="grid gap-1">
      {NAV.map((n) => (
        <a key={n.href} href={n.href} onClick={onClick} aria-current={active(n.href) ? "page" : undefined}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-teal/10 aria-[current=page]:text-teal aria-[current=page]:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_0_20px_-6px_rgb(53_214_197/0.5)]">
          <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d={n.icon} /></svg>
          {n.label}
        </a>
      ))}
    </nav>
  );
}

export default function App() {
  const { path, params } = useRoute();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => {
    setOpen(false);
    const t = { "/": "", "/diseases": "Disease Explorer", "/research": "Research Explorer", "/map": "Global Evidence Map", "/about": "About" }[path];
    if (t !== undefined) document.title = t ? `${t} — RareFind` : "RareFind — Beyond the headlines. Into the evidence.";
  }, [path]);

  let page;
  if (path === "/") page = <Home />;
  else if (path === "/diseases") page = <Explorer q={params.get("q") ?? ""} />;
  else if (path.startsWith("/disease/")) page = <Detail id={decodeURIComponent(path.slice(9))} />;
  else if (path === "/research") page = <Research q={params.get("q") ?? ""} />;
  else if (path === "/map") page = <EvidenceMap q={params.get("q") ?? ""} />;
  else if (path === "/about") page = <About />;
  else page = <div className="py-20 text-center"><h1 className="font-display text-3xl text-white">Page not found</h1><a href="#/" className="mt-4 inline-block text-teal">Back to home</a></div>;

  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <div aria-hidden className="orb left-[-10%] top-[-10%] size-[40vw] bg-teal/30" />
      <div aria-hidden className="orb right-[-15%] top-[30%] size-[35vw] bg-sky-500/20 [animation-delay:-8s]" />
      <div aria-hidden className="orb bottom-[-20%] left-[30%] size-[30vw] bg-indigo-500/15 [animation-delay:-16s]" />
      <aside className="sticky top-0 z-10 hidden h-screen flex-col gap-8 border-r border-white/[0.07] bg-white/[0.02] p-5 backdrop-blur-xl lg:flex">
        <Logo />
        <NavLinks path={path} />
        <p className="mt-auto text-xs leading-relaxed text-slate-500">Beyond the headlines.<br />Into the evidence.</p>
      </aside>

      <div className="relative z-10 min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/[0.07] bg-navy/40 px-4 py-3 backdrop-blur-xl md:px-8">
          <div className="lg:hidden"><Logo /></div>
          <form role="search" className="ml-auto hidden w-full max-w-sm sm:block" onSubmit={(e) => { e.preventDefault(); go(`/diseases?q=${encodeURIComponent(q.trim())}`); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quick search diseases…" aria-label="Quick search diseases"
              className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.05] px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-teal/60" />
          </form>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu"
            className="ml-auto grid size-11 place-items-center rounded-lg border border-white/10 text-white sm:ml-0 lg:hidden">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </header>
        {open && (
          <div id="mobile-nav" className="glass sticky top-[65px] z-20 m-3 rounded-2xl p-4 lg:hidden">
            <form role="search" className="mb-3 sm:hidden" onSubmit={(e) => { e.preventDefault(); go(`/diseases?q=${encodeURIComponent(q.trim())}`); }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quick search diseases…" aria-label="Quick search diseases"
                className="h-11 w-full rounded-lg border border-white/10 bg-surface px-3 text-white placeholder:text-slate-500" />
            </form>
            <NavLinks path={path} onClick={() => setOpen(false)} />
          </div>
        )}
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{page}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500 md:px-8">
          Data: <a className="underline" href="https://monarchinitiative.org" target="_blank" rel="noreferrer">Monarch Initiative</a>,{" "}
          <a className="underline" href="https://europepmc.org" target="_blank" rel="noreferrer">Europe PMC</a>,{" "}
          <a className="underline" href="https://clinicaltrials.gov" target="_blank" rel="noreferrer">ClinicalTrials.gov</a>. Educational use only; not medical advice.
        </footer>
      </div>
    </div>
  );
}
