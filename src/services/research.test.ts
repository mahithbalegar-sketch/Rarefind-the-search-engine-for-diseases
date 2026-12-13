import { afterEach, expect, test, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
const load = async (anon = "anon-test") => { vi.stubEnv("VITE_SUPABASE_ANON_KEY", anon); return import("./ai"); };
const reply = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

test("research-search: maps papers and keeps papers when the AI summary failed", async () => {
  const { researchSearch } = await load();
  const f = reply(200, { success: true, disease: "Pompe disease", total: 4321, papers: [{ pmid: "1", title: "T", authors: "A", journal: "J", year: "2025", url: "https://pubmed.ncbi.nlm.nih.gov/1/" }, { title: "no pmid" }], summary: null, summaryError: { stage: "groq", message: "The AI model is unavailable." }, requestId: "r1" });
  globalThis.fetch = f as any;
  const r = await researchSearch("Pompe disease");
  expect(r.papers).toHaveLength(1);
  expect(r.summaryError).toBe("The AI model is unavailable.");
  const [url, init] = f.mock.calls[0] as any;
  expect(url).toBe("https://uojqijfpqxzjbevdfqep.supabase.co/functions/v1/research-search");
  expect(init.headers.authorization).toBe("Bearer anon-test");
  expect(JSON.parse(init.body)).toEqual({ disease: "Pompe disease" });
});

test("research-search: errors carry the backend message and request id; network and auth failures are plain", async () => {
  const { researchSearch } = await load();
  globalThis.fetch = reply(502, { error: "PubMed could not be reached.", stage: "pubmed_search", requestId: "abc" }) as any;
  await expect(researchSearch("x")).rejects.toThrow("PubMed could not be reached. (ref abc)");
  globalThis.fetch = reply(401, { msg: "Invalid JWT" }) as any;
  await expect(researchSearch("x")).rejects.toThrow("refused the request");
  globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); }) as any;
  await expect(researchSearch("x")).rejects.toThrow("Couldn't reach the research service");
});

test("research-search: without an anon key it says so instead of calling", async () => {
  const { researchSearch } = await load("");
  const f = vi.fn(); globalThis.fetch = f as any;
  await expect(researchSearch("x")).rejects.toThrow("connected to its research service");
  expect(f).not.toHaveBeenCalled();
});
