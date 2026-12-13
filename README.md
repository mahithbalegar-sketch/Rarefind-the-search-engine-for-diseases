# RareFind — the search engine for diseases

<!-- Original repository title: Rarefind-the-search-engine-for-diseases -->

**Beyond the headlines. Into the evidence.**

Rare diseases make the news for a moment: a crowdfunded drug, a breakthrough. Then the coverage stops, but the patients and the research carry on. RareFind keeps rare-disease evidence discoverable: disease records, research papers, clinical studies and where in the world the research comes from, all linked back to their sources.

Built for Blind Spot Hackathon 2026, theme **"After the Headlines"**.

## Features

- **Disease Explorer**: search by name, alternative name or MONDO ID; filter by rare-disease source list; sort A–Z
- **Disease detail**: overview, alternative names, symptoms (HPO), causal genes, diagnosis research, papers, clinical studies, related diseases, source references
- **Research Explorer**: Europe PMC search with year, source and sort filters
- **Global Evidence Map**: Europe PMC records by author-affiliation country, for any topic
- Loading, empty and error states everywhere; labelled sample data if the disease source is down

## Data sources (live, no API keys)

| Data | Source |
|---|---|
| Diseases, synonyms, IDs, symptoms, genes, hierarchy | [Monarch Initiative API v3](https://api-v3.monarchinitiative.org/v3/docs) |
| Research papers, country counts | [Europe PMC REST API](https://europepmc.org/RestfulWebService) |
| Clinical studies | [ClinicalTrials.gov API v2](https://clinicaltrials.gov/data-api/api) |

Requests go straight from the browser. If a source refuses browser requests (CORS) or the network blocks it, `api/proxy.js` (a Vercel function that only allows these three hosts) fetches it server-side instead. Live results carry a **Live** badge; the one labelled sample record (`src/data/sample.ts`) appears only when Monarch is unreachable.

RareFind provides research information for educational purposes only. It does not provide medical advice or diagnosis.

## Server functions (Vercel)

| Function | What it does | Env var |
|---|---|---|
| `api/pubmed.js` | PubMed paper search (NCBI E-utilities) | `PUBMED_API_KEY` (optional, raises rate limit) |
| `api/explain.js` | Plain-language explanation of the sourced summary in English, Kannada, Hindi or Telugu, using only those facts | `GROQ_API_KEY` (required), `GROQ_MODEL` (optional) |
| `api/proxy.js` | Fallback for sources that refuse browser requests; only Monarch, Europe PMC, ClinicalTrials.gov | none |

Keys live only in Vercel environment variables, never in the frontend or the repo.

## Supabase backend (alternative to the Vercel functions)

The same PubMed and Groq logic also runs as Supabase Edge Functions (`supabase/functions/pubmed`, `supabase/functions/explain`; shared code in `supabase/functions/_shared/core.js`).

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set GROQ_API_KEY=... PUBMED_API_KEY=...   # typed in your terminal, never committed
supabase functions deploy pubmed
supabase functions deploy explain
```

Then build the frontend with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings → API). The anon key is public by design; the Groq and PubMed keys stay in Supabase secrets. Without these two variables the frontend uses the Vercel `/api` functions.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for data mapping and routing
npm run build    # type-check + production build into dist/
```

Stack: React 19, TypeScript, Tailwind CSS 4, Vite. API code lives in `src/services/`, separate from UI in `src/pages/` and `src/components/`. Sample data is in `src/data/sample.ts`.
