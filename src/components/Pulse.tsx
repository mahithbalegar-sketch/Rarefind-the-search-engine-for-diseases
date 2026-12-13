import { countByYear, searchPapers } from "../services/europepmc";
import { countStudies, trialsSearchUrl } from "../services/trials";
import { daysSince, momentum, momentumLabel } from "../services/pulse";
import { useAsync } from "../lib";
import { Loading } from "./ui";

const NOW = new Date().getFullYear();

async function loadPulse(name: string, signal: AbortSignal) {
  const q = `"${name}"`;
  const [newest, years, recruiting] = await Promise.allSettled([
    searchPapers({ q, newest: true, size: 1 }, signal),
    countByYear(q, NOW - 14, NOW, signal), // same requests as the timeline, so they come from cache
    countStudies(name, "RECRUITING", signal),
  ]);
  const p = newest.status === "fulfilled" ? newest.value.papers[0] : undefined;
  return {
    latest: p?.date ? { date: p.date, days: daysSince(p.date), url: p.url, title: p.title } : null,
    trend: years.status === "fulfilled" ? momentum(years.value) : null,
    recruiting: recruiting.status === "fulfilled" ? recruiting.value : null,
  };
}

const Stat = ({ label, value, note, verdict, children }: { label: string; value: string; note: string; verdict?: string; children?: React.ReactNode }) => (
  <div className="border-t-2 border-fg pt-4">
    <p className="kicker">{label}</p>
    <p className="mt-2 font-display text-5xl font-medium leading-none text-fg">{value}</p>
    {verdict && <p className="mt-3 font-display text-lg italic text-accent-text">{verdict}</p>}
    <p className="mt-1 text-sm text-muted">{note}</p>
    {children}
  </div>
);

/** Is anyone still working on this disease? Three live, sourced indicators; unavailable stays unavailable. */
export default function Pulse({ name }: { name: string }) {
  const { data, loading } = useAsync((s) => loadPulse(name, s), [name]);
  if (loading || !data) return <Loading rows={1} label="Checking the evidence pulse" />;
  const { latest, trend, recruiting } = data;
  const na = "Unavailable right now";
  return (
    <div className="grid gap-8 md:grid-cols-3">
      <Stat label="Latest paper" value={latest ? (latest.days === 0 ? "Today" : `${latest.days.toLocaleString("en")}d`) : "—"}
        verdict={latest ? (latest.days <= 30 ? "Still being studied" : latest.days <= 365 ? "Studied in the past year" : "No new paper for over a year") : undefined}
        note={latest ? `Newest Europe PMC record, published ${latest.date}.` : na}>
        {latest && <a href={latest.url} target="_blank" rel="noreferrer" className="mt-2 line-clamp-2 text-sm text-fg underline decoration-line underline-offset-2 hover:text-accent-text">{latest.title}</a>}
      </Stat>
      <Stat label="Research momentum" value={trend ? `${trend.change > 0 ? "+" : ""}${trend.change}%` : "—"}
        verdict={trend ? momentumLabel(trend.change) : undefined}
        note={trend ? `${trend.recent.toLocaleString("en")} papers in ${NOW - 3}–${trend.to}, vs ${trend.previous.toLocaleString("en")} in ${trend.from}–${NOW - 4}. Europe PMC.` : na} />
      <Stat label="Trials recruiting now" value={recruiting == null ? "—" : recruiting.toLocaleString("en")}
        verdict={recruiting == null ? undefined : recruiting > 0 ? "Patients can enrol today" : "No trial is recruiting"}
        note={recruiting == null ? na : "Registered studies with status Recruiting. ClinicalTrials.gov."}>
        <a href={`${trialsSearchUrl(name)}&aggFilters=status:rec`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-accent-text hover:underline">See recruiting trials ↗</a>
      </Stat>
    </div>
  );
}
