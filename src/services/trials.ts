import { getJson, type Study } from "./types";

/** "PHASE3" / "PHASE_3" / "EARLY_PHASE1" -> "Phase 3" / "Early phase 1" */
export const phaseLabel = (p: string) =>
  p.replace(/_/g, " ").toLowerCase().replace(/phase\s*(\d)/, "phase $1").replace(/^\w/, (c) => c.toUpperCase());

export function mapStudy(s: any): Study {
  const p = s.protocolSection ?? {};
  const id = p.identificationModule?.nctId;
  return {
    id,
    title: p.identificationModule?.briefTitle ?? id,
    status: p.statusModule?.overallStatus?.replace(/_/g, " ").toLowerCase(),
    phase: p.designModule?.phases?.filter((x: string) => x !== "NA").map(phaseLabel).join(", ") || undefined,
    start: p.statusModule?.startDateStruct?.date,
    url: `https://clinicaltrials.gov/study/${id}`,
  };
}

export const trialsSearchUrl = (cond: string) => `https://clinicaltrials.gov/search?cond=${encodeURIComponent(cond)}`;

export async function searchStudies(cond: string, signal?: AbortSignal): Promise<{ total?: number; studies: Study[] }> {
  const j = await getJson(`https://clinicaltrials.gov/api/v2/studies?query.cond=${encodeURIComponent(cond)}&pageSize=6&countTotal=true`, signal);
  return { total: j.totalCount, studies: (j.studies ?? []).map(mapStudy) };
}

/** Number of registered studies for a condition with a given status, e.g. RECRUITING. */
export async function countStudies(cond: string, status: string, signal?: AbortSignal): Promise<number | null> {
  const j = await getJson(`https://clinicaltrials.gov/api/v2/studies?query.cond=${encodeURIComponent(cond)}&filter.overallStatus=${status}&countTotal=true&pageSize=1`, signal);
  return typeof j.totalCount === "number" ? j.totalCount : null;
}
