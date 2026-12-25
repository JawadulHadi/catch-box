# Plan (first)

**Goal:** make catch-box trustworthy end-to-end, remove duplication (keep only catch-box), and get a beta-quality foundation.

- **Phase 0 — Product boundary (done)**

- catch-box is the single maintained product; scrapio is archived/reference only (no new product work on scrapio; nothing migrated from scrapio except where noted).

- **Phase 1 — Core loop trustworthy (mostly done, rest pending)**

1. AI suggestions work: `src/lib/suggest.server.ts` uses `createGateway` from `@ai-sdk/gateway` (code done; package.json dependency + engines still to add).
2. Env/doc parity: `.env.example` has `VERCEL_OIDC_TOKEN`; Scraper API 401 bodies, Database.md grants, date/number locale fixes (done).
3. No bad approvals: client guard in `fix.$id.tsx` (Approve disabled while missing fields are empty, mutation throws) + server-side check in `promote_triage_record` via new migration (done).
4. Test foundation: `tests/format.test.mjs` (formatDate DD/MM/YYYY, shortUrl, timeAgo, toCsv escaping), `test` script in package.json, test step in CI (done; more tests to add).
5. Consistency cleanup: duplicate `formatDate` removed, `de-DE` → `en-GB` (done).

**Remaining in Phase 1 (to do next):**

- Add `"@ai-sdk/gateway": "^4.0.96"` to `dependencies`, add `"engines": { "node": ">=22.19" }`, regenerate `bun.lock` (needs bun).
- Remove dead code: `countPendingCatches` (unused), `findThemePreset` re-exports (unused), unused vendored UI components, unused auth `email` flag (verify).
- Make `seedExamples()` run once per account instead of on every queue query.
- Align history "last 30 days" vs all-time counts.

---

## Complete Build Plan (Beta, end-to-end — not MVP)

**Phase 0 — Product/Repo (beta gate)**

- Keep only catch-box as the product; scrapio archived (README/index note in the portfolio workspace, not code copy).
- Release checklist: env, Supabase link/migrations, Vercel env, Google OAuth, AI gateway, SMTP.

**Phase 1 — Data integrity & security (beta gate)**

- Missing-field enforcement server-side (done: `20261214170500_enforce_required_fields_on_promote.sql`).
- Ingest input/size/rate-limit review; confirm RLS/grants for any new table.
- Audit fields where needed (who resolved, source: manual/AI-assisted).
- Key-management UX hardening (rotation, copy-once warnings/log).

**Phase 2 — Core workflow completion**

- Queue: filters (site/reason/age), bulk discard/assign-lite, empty/loading/error states, pagination.
- Fix: field-level validation, "approve anyway" only for explicitly optional fields, diff/original-vs-fixed, AI suggestion provenance/confidence display, retry/backoff.
- Approved data: schema-aware columns, export formats, dedupe/upsert visibility, row provenance link back to catch.
- Scrapers/Status/History: health SLOs, last error, run duration, alert state; make history metrics consistent (30-day window vs all-time).

**Phase 3 — Integrations (end-to-end)**

- AI suggestions: gateway provider configured (done), model/env guardrails, timeout/cost-safe limits, eval fixtures for extraction prompts.
- Google Sheets: reconnect UX, sync status/idempotency, backoff, clear error surfaces.
- Builder: selector preview/test, auth/headers-safe fetch policy, schedule/trigger model (manual now; scheduled later via safe server-side runner), run logs.
- Alerts/email: SMTP wiring + alert delivery (owner domain) with opt-in/threshold settings and delivery log.
- Scraper onboarding: verified Python/Node snippet, key rotation docs, sample payloads, 401/413/503 runbook.

**Phase 4 — Quality & release (beta gate)**

- Tests: unit (format/schema/mappers), integration (ingest/approve/sheets with mocks), e2e smoke (sign-in → ingest → fix → approve → export). CI blocks on tests.
- Observability: structured server logs for ingest/suggest/sync, user-facing error codes.
- Performance/a11y: table virtualization/pagination for large data, keyboard/focus pass, contrast check.
- Docs: README/wiki/changelog/SECURITY updated per change; beta runbook + known limits.

**Beta exit criteria**

- Core loop passes e2e smoke on clean env.
- No P0/P1 security/data-loss issues; RLS/grant review clean.
- AI suggestions, CSV export, Sheets sync, ingest key flow verified.
- CI green (lint, typecheck, test, format, build). Docs/runbook match behavior.

---

## Beta version (definition)

The beta is the set of completed, verified items:

- Migrations applied to the hosted project: schema, grants, `rls_auto_enable` revoke, missing-fields enforcement on `promote_triage_record`.
- AI suggest path wired to the Vercel AI Gateway (code done; dep declaration pending).
- Approve blocked while required missing fields are empty (client + server).
- `format.test.mjs` green (5 tests), `test` script + CI step added.
- Doc/env drift fixed (401 bodies, Database.md grants, `.env.example`, locale consistency).
- Product boundary set: catch-box only.

## Immediate next code change (your pick)

1. package.json: add `"@ai-sdk/gateway": "^4.0.96"` to dependencies, add `"engines": {"node": ">=22.19"}`, regenerate bun.lock (needs bun).
2. Then step 4: ingest/suggest/sheets tests, `seedExamples()` one-time, history window alignment.

Plan mode means I only discuss — the plan/build-plan/beta text above is the artifact content. Say the word if you want me to lay out any of these as a concrete file plan (e.g. `docs/plans/...`) or proceed to the next implementation step (would require switching out of Plan mode).
