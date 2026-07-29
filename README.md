# Mal — a zero-cost grounded chatbot (who is also a dog)

The robotic Belgian Malinois that lives on [Nick Zivkovic's portfolio site](https://github.com/NickZivkovic1993).
Mal answers questions about the site owner's projects and experience from a curated knowledge
pack, runs entirely on **free LLM tiers with failover**, and when the free tiers are exhausted he
doesn't error — he **falls asleep** (ears droop, Zzz, links to the projects page).

Total running cost: **€0/month.** That's the whole point.

## How it works

```
React widget ──POST /api/mal──▶ Azure SWA managed Function
  SVG avatar w/ states             │ origin check · per-visitor + daily limits
  scripted dog commands            │ system prompt = character + knowledge pack
  sessionStorage history           ├─▶ Groq  (llama-3.3-70b, free tier)  ← primary
  streamed rendering               └─▶ Gemini (2.0-flash, free tier)     ← failover
                          both down / budget spent → 503 "asleep" → the dog naps
```

Design principles:

- **Grounded by construction.** The only facts Mal may state come from `api/mal/pack.json`,
  compiled at build time from the site's case studies plus curated notes (`bio.md`, `repos.md`).
  Not in the pack → "that one's not in my kennel of facts."
- **Personality is free; facts are not.** The prompt gives the model rope for banter and exactly
  one dog-ism per reply, but zero rope for inventing project details.
- **Failure stays in character.** Rate limits and downtime map to a nap, not an error toast.
- **Tricks work offline.** "sit", "speak", "who's a good boy?" are matched client-side
  (`widget/easterEggs.ts`) with matching avatar animations — no API call involved.
- **No SDKs, no vector DB.** The knowledge is ~18 KB; it lives in the prompt. Providers are
  called with `fetch` and a 20-line SSE parser (`api/mal/providers.js`).

## Repo layout

| Path | What |
| ---- | ---- |
| `widget/` | React components: avatar (state-driven SVG), panel, chat hook, easter eggs, link chips |
| `api/functions/mal.js` | The Azure Functions v4 endpoint: validation, limits, provider chain, streaming |
| `api/mal/` | Prompt/character sheet, providers, rate limits, knowledge sources + compiled pack |
| `scripts/build-mal-pack.mjs` | Compiles MDX case studies + curated notes into `pack.json` |

This repo is a published snapshot of the code running inside the (private) portfolio repo — the
widget imports the site's i18n/`cn` helpers there; adapt those two imports when transplanting.

## Run it yourself

Step-by-step transplant instructions, the host imports to supply, and troubleshooting are
in **[`INSTALL.md`](INSTALL.md)**. The outline:

1. **Get two free API keys**: [console.groq.com](https://console.groq.com) and
   [aistudio.google.com](https://aistudio.google.com). No credit card for either.
2. **Azure Static Web Apps** (free tier): put `api/` in your SWA's managed-functions app, then in
   the portal set application settings `GROQ_API_KEY`, `GEMINI_API_KEY`, and
   `ALLOWED_ORIGINS=https://your-domain` (comma-separated).
3. **Widget**: drop `widget/` into a React app, mount `<MalWidget />` once in your layout, and
   provide the two imports it expects (`useLang`-style strings and a `cn` class-merge helper) —
   or inline them; the components are deliberately small.
4. **Your knowledge**: replace `api/mal/bio.md` and `repos.md`, point
   `scripts/build-mal-pack.mjs` at your own content, rerun it, redeploy. Draw your own animal.

Not on Azure? The function is ~150 lines of platform-agnostic logic around `app.http` — porting
it to a Cloudflare Worker or Netlify Function is an evening.

## Limits & privacy

Per-visitor hourly cap and a global daily budget, both in-memory (cold starts reset them — the
free tiers' own quotas are the hard backstop). Logs carry anonymous counters only; message
content is never stored.

---

Design and code by Nick Zivkovic. MIT licensed — fork, swap the pack, good luck naming yours.
