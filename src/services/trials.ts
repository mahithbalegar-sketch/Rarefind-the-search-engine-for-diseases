import { getJson, type Study } from "./types";

export function mapStudy(s: any): Study {
  const p = s.protocolSection ?? {};
  const id = p.identificationModule?.nctId;
  return {
    id,
    title: p.identificationModule?.briefTitle ?? id,
    status: p.statusModule?.overallStatus?.replace(/_/g, " ").toLowerCase(),
    phase: p.designModule?.phases?.join(", ").replace(/_/g, " "),
    start: p.statusModule?.startDateStruct?.date,
    url: `https://clinicaltrials.gov/study/${id}`,
  };
}

export const trialsSearchUrl = (cond: string) => `https://clinicaltrials.gov/search?cond=${encodeURIComponent(cond)}`;

export async function searchStudies(cond: string, signal?: AbortSignal): Promise<{ total?: number; studies: Study[] }> {
  const j = await getJson(`https://clinicaltrials.gov/api/v2/studies?query.cond=${encodeURIComponent(cond)}&pageSize=6&countTotal=true`, signal);
  return { total: j.totalCount, studies: (j.studies ?? []).map(mapStudy) };
}
