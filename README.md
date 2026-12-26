<div align="center">

# Catchbox

**Catch scraper failures before they become bad data.**

[![CI](https://github.com/JawadulHadi/catch-box/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JawadulHadi/catch-box/actions/workflows/ci.yml)
[![Live on Vercel](https://img.shields.io/badge/live-catch--box.vercel.app-000000?logo=vercel&logoColor=white)](https://catch-box.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

![Node.js 24](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![Bun 1.4.2](https://img.shields.io/badge/Bun-1.4.2-000000?logo=bun&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TanStack Start](https://img.shields.io/badge/TanStack-Start-FF4154)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)

[Live app](https://catch-box.vercel.app) · [Wiki](./docs/wiki/Home.md) · [Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md)

</div>

When a site changes its layout, blocks a request, or returns incomplete fields, Catchbox turns the failed run into a reviewable case. See what was captured, fix what is missing, and approve the record only when it is ready to use.

> Catch failures. Review the data. Approve with confidence.

## Contents

- [Screens](#screens)
- [Themes](#themes)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Optional features](#optional-features)
- [Database](#database)
- [Deployment](#deployment)
- [Scraper API](#scraper-api)
- [Documentation](#documentation)
- [License](#license)
- [Author](#author)

## Screens

| Screen                                   | What it's for                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Landing (`/`)                            | The pitch, plus a preview of what the inbox looks like                                                         |
| Sign in (`/auth`)                        | An emailed sign-in link, or Google once it's switched on                                                       |
| Things that need a quick look (`/queue`) | Failed scrapes, newest first, each with a one-line reason                                                      |
| Fix it (`/fix/:id`)                      | What the scraper got and why it stalled, next to a form to fill the gap. AI can suggest values. One Approve    |
| Approved data (`/data`)                  | Everything checked and safe to use. Searchable, sortable by date, downloadable as CSV, synced to Google Sheets |
| Your scrapers (`/scrapers`)              | Sites being watched, how often each runs into trouble, and sites that failed 3+ times in a day                 |
| Live status (`/status`)                  | Each scraper's last run and last clean run, refreshed every 15 seconds                                         |
| Scraper history (`/history`)             | 30 days of runs per site: success rate, run times, and a run-by-run strip                                      |
| Build a scraper (`/builder`)             | A no-code scraper: a page address plus CSS selectors, with "Run now"                                           |
| Connect your scraper (`/connect`)        | Your personal key (shown once) and a copy-paste snippet                                                        |
| Look and feel (`/showcase`)              | The design system: every theme, color, font and component                                                      |

### Who can open what

| Visitor      | Access                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anyone       | The landing page, sign-in, and Look and feel (`/showcase`). None of them show account data                                                           |
| Signed in    | Every other screen. The server redirects a signed-out visit before any page is sent. Data is private to your account, enforced by row-level security |
| Your scraper | `POST /api/public/triage/ingest`, with your personal key instead of a sign-in                                                                        |

`/auth/callback` turns a sign-in link into a session, and `/oauth/google-sheets/return` is the pop-up page Google sends you back to while connecting Sheets. Neither shows anything on its own.

## Themes

Open **Appearance** in the sidebar (or on the landing page) to change how Catchbox looks. A theme is three choices that combine freely:

| Choice  | Options                                                 |
| ------- | ------------------------------------------------------- |
| Mode    | Dark or light                                           |
| Accent  | Amber, blue, violet, magenta or graphite                |
| Surface | Solid panels, or frosted glass over a soft "catchlight" |

That's 20 combinations, with 8 featured ones to start from. Your choice is saved in this browser, and **Look and feel** shows every combination side by side. Colors that carry meaning (approved, a few hiccups, needs attention) look the same in every theme, and every text color reaches 4.5:1 contrast. If your system asks for reduced transparency, glass panels turn solid.

## Architecture

| Part            | What                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| App             | TanStack Start (React 19, server rendering), Tailwind v4, the Catchbox design system in `src/design-system` |
| Hosting         | Vercel. Nitro builds `.vercel/output` during the Vercel build (`vercel.json`)                               |
| Database & auth | Supabase project `nmebcsspxvkswmspgdgm`. Sessions live in cookies (`@supabase/ssr`)                         |
| AI suggestions  | Vercel AI Gateway, `anthropic/claude-sonnet-5.5` by default (set `AI_MODEL` to change it)                   |
| Google Sheets   | Google OAuth directly, `drive.file` scope, refresh tokens encrypted with AES-256-GCM                        |

**Security model:** there is no Supabase service role key anywhere. Server code runs as the signed-in person, so row-level security applies to every query. Scrapers post through `ingest_catch()`, a database function that accepts only a valid personal key, and personal keys are stored as SHA-256 hashes.

## Getting started

### Prerequisites

- **Node.js 24**. With nvm: `nvm install 24`, then `nvm use 24`.
- **[Bun](https://bun.sh) 1.4.2** for installs and scripts: `npm install -g bun@1.4.2`.

### Run it locally

```bash
cp .env.example .env          # then fill it in (see Configuration)
bun install --frozen-lockfile # installs exactly what bun.lock lists
bun run check-env             # says what's missing and what that switches off
bun run dev
```

The app runs at [http://localhost:8080](http://localhost:8080). Use `bun add <package>` to add packages, not npm, which writes a second lockfile.

### Scripts

| Command             | What it does                                                 |
| ------------------- | ------------------------------------------------------------ |
| `bun run dev`       | Start the development server                                 |
| `bun run build`     | Production build (`.output` locally, `.vercel/output` on CI) |
| `bun run preview`   | Serve the production build                                   |
| `bun run test`      | Run the tests                                                |
| `bun run lint`      | Lint                                                         |
| `bun run typecheck` | Type-check without building                                  |
| `bun run format`    | Format with Prettier                                         |
| `bun run check-env` | Check local settings                                         |

## Configuration

| Variable                                    | Needed for                                   | Where it comes from                                                                    |
| ------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`                         | **Required.** Everything                     | Supabase → Project Settings → API                                                      |
| `VITE_SUPABASE_PUBLISHABLE_KEY`             | **Required.** Everything                     | Supabase → Project Settings → API keys (`sb_publishable_…`, safe in the browser)       |
| `AI_GATEWAY_API_KEY` or `VERCEL_OIDC_TOKEN` | "Suggest values" on Fix it (local runs only) | `vercel env pull .env.local` (token lasts 12 hours), or Vercel → AI Gateway → API keys |
| `AI_MODEL`                                  | Optional. Which model suggests values        | Any AI Gateway model id                                                                |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`  | "Connect Google Sheets" on Approved data     | Google Cloud → APIs & Services → Credentials                                           |
| `TOKEN_ENCRYPTION_KEY`                      | Encrypting stored Google connections         | `openssl rand -base64 32`. Use the same value everywhere that shares the database      |

`.env` and `.env.local` are git-ignored. On Vercel, set the same variables under **Project → Settings → Environment Variables**, for both Production and Preview. The `VITE_` variables are read at build time, so redeploy after changing them.

## Optional features

### Sign-in

- **Email links** work out of the box. Supabase's built-in email sender only delivers to members of the Supabase team and allows a few emails an hour. To let anyone sign in, add your own SMTP server under Supabase → Authentication → Emails → SMTP settings.
- **Google** needs a Google OAuth client:
  1. Google Cloud → APIs & Services → Credentials → Create credentials → OAuth client ID → **Web application**.
  2. Authorized redirect URI: `https://nmebcsspxvkswmspgdgm.supabase.co/auth/v1/callback`.
  3. Supabase → Authentication → Sign In / Providers → **Google**: switch it on and paste the client ID and secret.

  The Google button appears on the sign-in page by itself once Supabase reports the provider is on.

Supabase already allows sign-in links back to `https://catch-box.vercel.app`, preview deployments, and `http://localhost:8080` (see `supabase/config.toml`).

### Google Sheets

Use the same Google OAuth client, or another one:

1. Google Cloud → APIs & Services → Library: enable the **Google Sheets API**.
2. Add the authorized redirect URIs `https://catch-box.vercel.app/oauth/google-sheets/return` and `http://localhost:8080/oauth/google-sheets/return`.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `TOKEN_ENCRYPTION_KEY` on Vercel (and in `.env`), then redeploy.

Until then, Approved data says Sheets isn't set up, and CSV download still works.

### AI suggestions

On Vercel, the app signs in to AI Gateway with the deployment's own OIDC token, so no key is needed. Vercel only serves AI Gateway requests once the team has a card on file, which also unlocks the free monthly credits: Vercel → AI Gateway → add a card. Until then, "Suggest values" says so.

## Database

The schema lives in `supabase/migrations/` and is already applied to the project. Link the folder once per clone (the link is stored in the git-ignored `supabase/.temp`), then create, apply and type each change:

```bash
npx supabase link --project-ref nmebcsspxvkswmspgdgm   # once per clone
npx supabase migration new add_something               # creates a correctly named file
npx supabase db push                                   # applies anything not yet applied
npx supabase gen types typescript --project-id nmebcsspxvkswmspgdgm > src/integrations/supabase/types.ts
```

`npx supabase migration list` shows local and remote side by side. Each file's timestamp must match the version the database recorded.

## Deployment

Vercel deploys from Git: a push to `main` goes to production, and other branches get a preview. It installs with `bun install --frozen-lockfile` and builds with `npm run build`, so commit `bun.lock` together with any change to `package.json`. CI runs on pull requests and on pushes to `main`.

To deploy by hand:

```bash
npx vercel deploy --prod
```

## Scraper API

### Point a scraper at Catchbox

1. Sign in and open **Connect your scraper**.
2. Copy your personal key and the snippet. The key is shown only once; if you lose it, replace it.
3. Wherever your scraper would crash or save half-empty data, call `catch(...)` instead.

### Request

`POST /api/public/triage/ingest` with an `x-ingest-key` header:

```json
{
  "url": "https://books.toscrape.com/catalogue/the-black-maria_991/index.html",
  "site": "books.toscrape.com",
  "reason": "page_changed",
  "got": { "title": "The Black Maria", "price": null },
  "missing": ["price"],
  "error": "Nothing matched \"p.price_color\""
}
```

Only `url` is required. `reason` is one of `page_changed`, `blocked`, `missing_info` or `other`, and `site` defaults to the page's host.

### Responses

Every answer is JSON.

| Status | Meaning                                              |
| :----: | ---------------------------------------------------- |
|  201   | Saved: `{ "ok": true, "id": "…" }`                   |
|  400   | The body isn't valid JSON or doesn't match the above |
|  401   | The `x-ingest-key` header is missing or not valid    |
|  413   | The body is over 256 KB                              |
|  500   | Catchbox couldn't save it; try again shortly         |
|  503   | This Catchbox isn't connected to its database yet    |

The endpoint works out who the failure belongs to from the key alone, so a caller can never claim someone else's account.

## Documentation

| Where                                                         | What                                                                  |
| ------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Wiki](./docs/wiki/Home.md)                                   | Architecture, deployment, database, scraper API, design system, fixes |
| [Changelog](./CHANGELOG.md)                                   | What changed in each release                                          |
| [Contributing](./CONTRIBUTING.md)                             | Setting up, making a change, house rules                              |
| [Security](./SECURITY.md)                                     | Reporting a problem, and how data is protected                        |
| [Code of conduct](./CODE_OF_CONDUCT.md)                       | How we treat each other                                               |
| [Design system guide](./src/design-system/catchbox/README.md) | Using the Catchbox components and themes                              |

The wiki pages live in `docs/wiki` and are published to the [GitHub wiki](https://github.com/JawadulHadi/catch-box/wiki) when they change on `main`.

## License

[MIT](./LICENSE) © 2026 Jawad Ul Hadi

## Author

<div align="center">

Built by **[@JawadulHadi](https://github.com/JawadulHadi)**

**Let's build something resilient together.**

[![Portfolio](https://img.shields.io/badge/Portfolio-0A0A0A?style=flat-square&logo=vercel&logoColor=white)](https://juhbukhari.vercel.app)
[![Résumé](https://img.shields.io/badge/Résumé-4B5563?style=flat-square&logo=adobeacrobatreader&logoColor=white)](https://juhbukhari.vercel.app/resume.pdf)
[![Case Study](https://img.shields.io/badge/Case_Study-7C3AED?style=flat-square&logo=readthedocs&logoColor=white)](https://juhbukhari.vercel.app/case-study)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square)](https://linkedin.com/in/jawad-ul-hadi)
[![GitLab](https://img.shields.io/badge/GitLab-FC6D26?style=flat-square&logo=gitlab&logoColor=white)](https://gitlab.com/JawadulHadi)
[![Stack Overflow](https://img.shields.io/badge/Stack_Overflow-F58025?style=flat-square&logo=stackoverflow&logoColor=white)](https://stackoverflow.com/users/19086162/jawad-ul-hadi)
[![ORCID](https://img.shields.io/badge/ORCID-A6CE39?style=flat-square&logo=orcid&logoColor=white)](https://orcid.org/0009-0007-1317-4615)
[![Book a call](https://img.shields.io/badge/Book_a_call-006BFF?style=flat-square&logo=calendly&logoColor=white)](https://calendly.com/jawadulhadicc)
[![Email](https://img.shields.io/badge/Email-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:jawadulhadicc@gmail.com?subject=Hello%20Jawad&body=Hi%20Jawad%2C%0A%0AI%20came%20across%20your%20profile.)

</div>
