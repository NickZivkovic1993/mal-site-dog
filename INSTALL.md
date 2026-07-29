# Install

This repo is a **published snapshot**, not a runnable app — there's no `package.json` and
no dev server, because the code lives inside a host React site and an Azure Static Web Apps
managed-functions app. Installing it means transplanting two folders into your own project.

Budget an evening. Total running cost afterwards: **€0/month**.

For what Mal *is* and how he's grounded, see [`README.md`](README.md).

## 1. Prerequisites

| Thing | Version / note |
| ----- | -------------- |
| A **React 18** app | the widget is React components, not a script tag |
| [Node.js](https://nodejs.org/) | **≥ 20** — the Functions API and the pack build script |
| An **Azure Static Web Apps** site | Free tier is enough; anything that can host an HTTP function works (see step 6) |
| A free **Groq** key | [console.groq.com](https://console.groq.com) — no credit card |
| A free **Gemini** key | [aistudio.google.com](https://aistudio.google.com) — no credit card |

The widget expects these packages in the host app:

```bash
npm install react react-dom react-router-dom framer-motion lucide-react
```

The API side needs `@azure/functions` v4 and nothing else — providers are called with
plain `fetch`.

## 2. Get the code

```bash
git clone https://github.com/NickZivkovic1993/mal-site-dog.git
```

Then copy into your project:

| From here | To your app |
| --------- | ----------- |
| `widget/` | e.g. `src/components/mal/` |
| `api/functions/mal.js` | your SWA managed-functions app, e.g. `api/src/functions/mal.js` |
| `api/mal/` | alongside it, e.g. `api/src/mal/` |
| `scripts/build-mal-pack.mjs` | `scripts/` in your app root |

## 3. Fix the two host imports

The widget was extracted from a site that provided these; supply your own or inline them —
the components are deliberately small:

| Import | What it needs to be |
| ------ | ------------------- |
| `@/lib/i18n` → `useLang()` | a hook returning the current language + your UI strings |
| `@/lib/utils` → `cn()` | the standard `clsx` + `tailwind-merge` class merger |

`MalPanel` also uses `react-router-dom`'s `<Link>` for the project chips — swap it for
your router's link, or a plain `<a>`.

## 4. Mount it

Once, in your layout:

```tsx
import { MalWidget } from '@/components/mal/MalWidget'

// ...
<MalWidget />
```

The widget POSTs to a relative `/api/mal`, so the site and the function must be served
from the same origin. Locally that means the SWA CLI, not `vite dev` alone:

```bash
npm run build
npx @azure/static-web-apps-cli start dist --api-location api
```

The dog tricks — "sit", "speak", "who's a good boy?" — are matched client-side in
[`widget/easterEggs.ts`](widget/easterEggs.ts), so those work with no API and no keys at
all. Good first check that the transplant worked.

## 5. Load your own knowledge

Mal may only state facts from `api/mal/pack.json`. Replace the sources and rebuild:

1. Rewrite [`api/mal/bio.md`](api/mal/bio.md) and [`api/mal/repos.md`](api/mal/repos.md)
   with your own.
2. Point [`scripts/build-mal-pack.mjs`](scripts/build-mal-pack.mjs) at your content.
   **The paths in it are relative to the original site's root** (`src/content/projects`
   for the MDX case studies, `api/src/mal` for the output) — edit `projectsDir` and
   `malDir` to match your layout or it will fail on a missing directory.
3. ```bash
   node scripts/build-mal-pack.mjs
   ```
4. Redeploy. Anything not in the pack gets "that one's not in my kennel of facts" — which
   is the design, not a bug.

Keep the pack small. At ~18 KB it rides in the prompt on every request; there is no vector
DB and it doesn't need one.

## 6. Deploy

In the Azure portal, on your Static Web App → *Settings → Environment variables*:

| Setting | Value |
| ------- | ----- |
| `GROQ_API_KEY` | primary brain (llama-3.3-70b, free tier) |
| `GEMINI_API_KEY` | failover brain (2.0-flash, free tier) |
| `ALLOWED_ORIGINS` | comma-separated site origins, e.g. `https://www.yourdomain.com` |

Leave `ALLOWED_ORIGINS` unset in local development; set it in production or the origin
check rejects nothing.

**Not on Azure?** [`api/functions/mal.js`](api/functions/mal.js) is ~150 lines of
platform-agnostic logic wrapped in `app.http`. Replace that wrapper with a Cloudflare
Worker or Netlify Function handler and the rest ports as-is.

## Troubleshooting

- **Mal is permanently asleep (503)** — both providers failed, or the daily budget is
  spent. Check the keys are set on the *deployed* app and not just locally; limits live in
  [`api/mal/limits.js`](api/mal/limits.js) and reset on cold start.
- **Every request 403s** — `ALLOWED_ORIGINS` doesn't include the origin you're browsing
  from. It's exact-match, so `https://example.com` won't match `https://www.example.com`.
- **`/api/mal` 404s locally** — you're on `vite dev`, which has no API. Use the SWA CLI
  (step 4).
- **He invents project details** — you deployed without rebuilding `pack.json`, so he's
  answering from the sample pack.
- **Tricks work but chat doesn't** — confirms the widget is fine and the problem is the
  API: keys, origin, or deployment.
