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
    <a href="#/" className="flex items-center gap-2 font-display text-[26px] font-semibold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="m21 21 7 7" stroke="#c65d32" strokeWidth="3" strokeLinecap="round" />
        <circle cx="14" cy="14" r="3" fill="#c65d32" />
      </svg>
      RareFind
    </a>
  );
}

function NavLinks({ path, onClick, dark }: { path: string; onClick?: () => void; dark?: boolean }) {
  const active = (href: string) => {
    const p = href.slice(1);
    return p === "/" ? path === "/" : path.startsWith(p) || (p === "/diseases" && path.startsWith("/disease/"));
  };
  return (
    <nav aria-label="Main" className="grid gap-1">
      {NAV.map((n) => (
        <a key={n.href} href={n.href} onClick={onClick} aria-current={active(n.href) ? "page" : undefined}
          className={`flex items-center gap-3 border-l-2 border-transparent px-3 py-2.5 text-sm font-medium transition aria-[current=page]:border-accent aria-[current=page]:text-accent-text ${dark ? "text-fg/75 hover:bg-fg/5 hover:text-fg" : "text-fg/80 hover:bg-fg/5 hover:text-fg"}`}>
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
  else page = <div className="py-20 text-center"><h1 className="font-display text-3xl text-fg">Page not found</h1><a href="#/" className="mt-4 inline-block text-accent-text">Back to home</a></div>;

  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-10 hidden h-screen flex-col gap-10 border-r border-line bg-side p-6 text-fg lg:flex">
        <Logo />
        <div>
          <p className="kicker mb-3">Sections</p>
          <NavLinks path={path} dark />
        </div>
        <div className="mt-auto border-t border-line pt-5">
          <p className="font-display text-lg italic leading-snug text-fg/90">Beyond the headlines. Into the evidence.</p>
          <p className="mt-3 text-xs text-muted">Rare-disease research, connected.</p>
        </div>
      </aside>

      <div className="relative z-10 min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-fg bg-page px-4 py-3 md:px-8">
          <div className="text-fg lg:hidden"><Logo /></div>
          <form role="search" className="ml-auto hidden w-full max-w-sm sm:block" onSubmit={(e) => { e.preventDefault(); go(`/diseases?q=${encodeURIComponent(q.trim())}`); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quick search diseases…" aria-label="Quick search diseases"
              className="h-10 w-full rounded-sm border border-line bg-panel px-3 text-sm text-fg placeholder:text-muted outline-none focus:border-fg" />
          </form>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu"
            className="ml-auto grid size-11 place-items-center rounded-sm border border-line text-fg sm:ml-0 lg:hidden">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </header>
        {open && (
          <div id="mobile-nav" className="glass sticky top-[65px] z-20 m-3 rounded-sm p-4 lg:hidden">
            <form role="search" className="mb-3 sm:hidden" onSubmit={(e) => { e.preventDefault(); go(`/diseases?q=${encodeURIComponent(q.trim())}`); }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quick search diseases…" aria-label="Quick search diseases"
                className="h-11 w-full rounded-sm border border-line bg-panel px-3 text-fg placeholder:text-muted" />
            </form>
            <NavLinks path={path} onClick={() => setOpen(false)} />
          </div>
        )}
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-[.14em] text-muted md:px-10">
          <span>{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          <span>The rare-disease evidence review</span>
          <span className="hidden sm:inline">Open data · No sign-in</span>
        </div>
        <main key={path} className="page mx-auto max-w-6xl px-4 py-10 md:px-10">{page}</main>
        <footer className="mx-auto mt-10 max-w-6xl overflow-hidden border-t border-fg px-4 pt-8 md:px-10">
          <div className="grid gap-8 text-sm sm:grid-cols-3">
            <div>
              <p className="kicker mb-3">Explore</p>
              <ul className="grid gap-2">{NAV.map((n) => <li key={n.href}><a href={n.href} className="text-fg hover:text-accent-text">{n.label}</a></li>)}</ul>
            </div>
            <div>
              <p className="kicker mb-3">Data sources</p>
              <ul className="grid gap-2">
                {[["Monarch Initiative", "https://monarchinitiative.org"], ["Europe PMC", "https://europepmc.org"], ["ClinicalTrials.gov", "https://clinicaltrials.gov"]].map(([l, h]) => (
                  <li key={h}><a href={h} target="_blank" rel="noreferrer" className="text-fg hover:text-accent-text">{l} ↗</a></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="kicker mb-3">Please note</p>
              <p className="text-muted">RareFind provides research information for educational purposes only. It does not provide medical advice or diagnosis.</p>
            </div>
          </div>
          <p aria-hidden className="wordmark -mb-[0.12em] mt-10">RareFind</p>
        </footer>
      </div>
    </div>
  );
}
