# Deploying RareFind

The website is a static Vite app hosted on **Vercel**. The research backend runs on **Supabase Edge Functions**.

## 1. Supabase (backend)

Project: `uojqijfpqxzjbevdfqep`

| Function | Used for | Status |
|---|---|---|
| `research-search` | PubMed papers + AI research overview | already deployed by the team |
| `explain` | "Explain in simple words" (EN / KN / HI / TE) | deploy it: code in `supabase/functions/explain` |

```bash
supabase link --project-ref uojqijfpqxzjbevdfqep
supabase secrets list                         # GROQ_API_KEY and NCBI_API_KEY should be listed
supabase functions deploy explain             # keeps JWT verification on (no --no-verify-jwt)
```

Both functions must answer the browser's CORS preflight (`OPTIONS`) with `Access-Control-Allow-Origin`. The repo versions do.

## 2. Vercel (website)

1. vercel.com → **Add New → Project** → import the GitHub repo `rarefind`. Vercel detects **Vite**; keep the defaults (build `npm run build`, output `dist`).
2. Before deploying, open **Environment Variables** on the same screen (later: Project → **Settings → Environment Variables**) and add, for **Production, Preview and Development**:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://uojqijfpqxzjbevdfqep.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Project Settings → **API Keys → Legacy API keys → `anon` `public`** (a JWT starting with `eyJ`) |

3. Click **Deploy**. `VITE_` variables are read at build time, so after changing one: **Deployments → ⋯ → Redeploy**.

Never add `service_role`, `GROQ_API_KEY` or `NCBI_API_KEY` to Vercel's frontend variables. The app refuses to call the backend if it was built with a `service_role` key.

## 3. Check the live site

1. Open the site and search **Pompe disease**. The "Research on" section should show a record count, an AI overview and paper cards linking to PubMed.
2. Open a disease page and press **Explain in simple words** (try Kannada).
3. If a request fails, the message ends with `(ref xxxxxxxx)`. Find that id in Supabase → Edge Functions → *function* → **Logs**.
