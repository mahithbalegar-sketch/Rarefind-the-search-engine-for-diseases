import { useEffect, useState } from "react";
import { go, useRoute } from "./lib";
import Home from "./pages/Home";
import Explorer from "./pages/Explorer";
import Detail from "./pages/Detail";
import About from "./pages/About";
import Intro from "./components/Intro";

const NAV = [
  { href: "#/", label: "Home", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "#/diseases", label: "Search diseases", icon: "M9 3v6L4 18a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-5-9V3M8 3h8" },
  { href: "#/story", label: "Watch the story", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l6-3.5z" },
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
  const [intro, setIntro] = useState(() => path === "/" && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    setOpen(false);
    const t = { "/": "", "/diseases": "Search diseases", "/about": "About" }[path];
    if (t !== undefined) document.title = t ? `${t} — RareFind` : "RareFind — Beyond the headlines. Into the evidence.";
  }, [path]);

  let page;
  if (path === "/") page = <Home />;
  else if (path === "/diseases") page = <Explorer q={params.get("q") ?? ""} />;
  else if (path.startsWith("/disease/")) page = <Detail id={decodeURIComponent(path.slice(9))} />;
  else if (path === "/about") page = <About />;
  else page = <div className="py-20 text-center"><h1 className="font-display text-3xl text-fg">Page not found</h1><a href="#/" className="mt-4 inline-block text-accent-text">Back to home</a></div>;

  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {(intro || path === "/story") && <Intro key={path} onDone={() => { setIntro(false); if (path === "/story") go("/"); }} />}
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
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-fg bg-page px-4 py-3 md:px-8 lg:hidden">
          <div className="text-fg lg:hidden"><Logo /></div>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu"
            className="ml-auto grid size-11 place-items-center rounded-sm border border-line text-fg lg:hidden">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </header>
        {open && (
          <div id="mobile-nav" className="glass sticky top-[65px] z-20 m-3 rounded-sm p-4 lg:hidden">
            <NavLinks path={path} onClick={() => setOpen(false)} />
          </div>
        )}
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
                {[["Monarch Initiative", "https://monarchinitiative.org"], ["Orphanet", "https://www.orpha.net"], ["Human Phenotype Ontology", "https://hpo.jax.org"]].map(([l, h]) => (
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
