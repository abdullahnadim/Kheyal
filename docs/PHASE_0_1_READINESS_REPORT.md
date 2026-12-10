---
title: Phase 0.1 Implementation Readiness Report
summary: "Final Phase 0.1 technical review, verification results, architecture decision, risks, and Phase 1 readiness."
audience: developer
section: Internals
specs: []
screens: []
order: 100
---
# Kheyal — Phase 0.1 Implementation Readiness Report

**Date:** `2026-12-09`
**Scope:** Documentation & verification only (`0` application code edits, `0` schema/migration changes, `0` dependency changes, `0` commits).

## 1. Executive Summary

A second-pass audit of the OpenTodo `v1.17.2` fork confirms that the existing codebase already delivers the core technical capabilities Kheyal requires: local-first IndexedDB storage (`Dexie v34`), deterministic field-level op-log sync, collaborative rich-text notes (`Yjs` + `ProseMirror`), optional client-side end-to-end encryption (`AES-256-GCM`), Focus timers accurate in background tabs, Habits, Calendar planning, Global Search, and JSON/ZIP/CSV data export.

Rebuilding the backend on Firebase Spark is **not justified** and would introduce hard daily quota cutoffs (`50k` reads/day, `20k` writes/day) while losing file attachments and server background jobs unless upgraded to billing-enabled Blaze. **Kheyal is ready to proceed to Phase 1** upon owner approval of the **Approach C Hybrid Architecture** (existing Go + SQLite + React/Dexie core, paired with zero-cost Cloudflare Pages for static docs/landing and optional Cloudflare Tunnel for personal remote access) and the proposed design/scope decisions.

## 2. Repository Verification Results

- **Verified:**
  - Frontend stack: React `19.3.1`, TypeScript `6.0.2`, Vite `8.4.0`, Tailwind `4.3.5`, Dexie `4.4.7`, Yjs `13.6.33`, ProseMirror, `vite-plugin-pwa` `2.0.0` (`web/package.json`).
  - Backend source layout: Go `1.26.0` / toolchain `1.27.4` (`go.mod`), `modernc.org/sqlite v1.63.0`, `81` SQLite migrations (`internal/store/migrations/`), `23` synced op-log entity types (`internal/sync/ops.go`), policy-enforced routing (`internal/httpapi/policy.go`).
  - Frontend build & checks: `npm run typecheck` passed, `eslint --max-warnings 0 src` passed, `npm run build` + `bundle-budget.mjs` passed (`356.4 KB` / `360 KB` entry gzip; `622.7 KB` / `712 KB` initial gzip).
  - Windows NTFS filename collision identified: tracked upstream `docs/design-system.md` collides case-insensitively with `docs/DESIGN_SYSTEM.md` on Windows. Placed Kheyal's design foundation at [docs/KHEYAL_DESIGN_SYSTEM.md](KHEYAL_DESIGN_SYSTEM.md) to avoid overwriting existing docs.
- **Unverified Locally (Missing Toolchains):**
  - Go compiler (`go`), GNU `make`, `docker`, and Playwright browsers are not installed on this Windows workstation; therefore `go test ./...`, `go build ./cmd/opentodo`, `npm run test:contract`, `make e2e`, and `make ui-check` remain unverified locally until Go / Linux CI runs.

## 3. Architecture Recommendation

**Recommended:** **Approach C — Hybrid (Retain Existing Go + SQLite + React/Dexie Core + Optional Zero-Cost Managed Edge)** (detailed in [docs/ARCHITECTURE_DECISION.md](ARCHITECTURE_DECISION.md)).

- Keep `internal/sync`, `internal/store`, `internal/auth`, `web/src/lib/ops.ts` (`mutate()`), and Dexie local-first storage intact.
- Use **Cloudflare Pages** (`$0`) for static landing/docs and optional **Cloudflare Tunnel** (`$0`) for personal remote HTTPS access.
- Defer any cloud-only serverless sync adapter (`SyncAdapter`) unless a future non-self-hosted SaaS tier is explicitly requested.

## 4. Infrastructure & Cost Findings

Verified against official provider documentation on `2026-12-09` ([docs/COST_AND_INFRASTRUCTURE.md](COST_AND_INFRASTRUCTURE.md)):

- **Personal / Local Use (`$0/month`):** Local Go binary / Docker + optional Cloudflare Tunnel (`$0`) + Cloudflare Pages for static docs (`$0`, unmetered static bandwidth).
- **Small Private Deployment (`$0/month` where feasible):** Home hardware/Raspberry Pi + Cloudflare Tunnel, or Oracle Cloud Always Free ARM VM (`4` OCPUs / `24 GB` RAM / `200 GB` block storage — requires card verification, capacity/policy caveats apply; off-site encrypted backups mandatory).
- **Public Multi-User Deployment (Lowest Sustainable Cost):** Small paid VPS (`$4–$12/month` typical range — verify at deploy time) running Go `host` mode + Cloudflare DNS + Cloudflare R2 (`10 GB` free storage tier) backups.
- **Rejected Platforms:** Firebase Spark (Cloud Storage & Cloud Functions require Blaze billing; 50k reads/day hard stop); Render Free (no persistent disk, wipes SQLite on restart); Cloudflare Pages as a backend host (static/stateless only, cannot host Go + SQLite).

## 5. Licensing Findings

- Inherited codebase is **AGPL-3.0-only** ([LICENSE](../LICENSE), [docs/LICENSING_AND_ATTRIBUTION.md](LICENSING_AND_ATTRIBUTION.md)).
- All Go (`modernc.org/sqlite` BSD-3, `x/*` BSD-3, `cbor` MIT, `anthropic-sdk-go` Apache-2.0) and npm dependencies (MIT, Apache-2.0, BSD-3, ISC, plus dev-only `axe-core` MPL-2.0) plus Inter (`OFL-1.1`) and Lucide (`ISC`) are AGPL-3.0-compatible.
- **Mandatory Obligations:** Retain `LICENSE`, preserve upstream copyright & OpenTodo attribution, mark modified files/dates, replace OpenTodo `brand/` logos/marks with original Kheyal artwork, and under **AGPL-3.0 Section 13** display a prominent source-code link in the web UI for any networked/hosted deployment.
- Legal-counsel review items (exact Corresponding Source boundary for SaaS ops scripts, App Store GPL/AGPL terms) are separated from technical facts in [docs/LICENSING_AND_ATTRIBUTION.md](LICENSING_AND_ATTRIBUTION.md).

## 6. Security Findings

- Implemented protections verified in code ([docs/SECURITY.md](SECURITY.md)): Argon2id password hashing, `HttpOnly`/`SameSite=Lax` sessions, Origin/Sec-Fetch-Site CSRF guards, policy-wrapped router (`policy.go`), TOTP MFA, Passkeys, OIDC PKCE, SSRF-pinned `internal/outbound`, hash-chained audit log (`audit_chain`), and client-side Web Crypto E2EE (`enc:v1:`, `enc:v2:`, `OTAT1`).
- Key Phase 1–4 security tasks: generate Kheyal ECDSA P-256 `websign` keys, document `OPENTODO_TRUSTED_PROXIES=cloudflare` for Tunnel setups, and run Go security suites (`policy_test.go`, `route_matrix_test.go`, `gosec`) once Go is available.

## 7. Testing Baseline

- Full Vitest run (`vitest run`): `1,054` files (`12,446` tests) -> `1,018` passed, `35` failed, `1` skipped (`12,392` passed, `50` failed, `4` skipped tests).
- **Investigation Outcome ([docs/TESTING.md](TESTING.md)):**
  - `2` failures (`assistantRamble.test.tsx`, `sidebarNewProject.test.tsx`) were CPU-contention timeouts under 1,054 parallel workers — **both passed 100% when re-run in isolation**.
  - All other sampled failures (`34` CRLF blocks, `17` Windows `\` / `URL.pathname` blocks, `1` `tsc.cmd` block) are Windows-specific environment mismatches, not product logic bugs.
- Linux CI (`.github/workflows/ci.yml`) remains the authoritative green baseline until Windows script/CRLF fixes land in Phase 1.

## 8. Remaining Risks

1. **Entry Bundle Budget (`3.6 KB` margin):** `356.4 KB` / `360 KB` gzip; Phase 1 UI/font/Dashboard work must use lazy chunks.
2. **Untested Backend Locally:** Go compiler must be installed (or GitHub Actions Linux CI enabled on the fork) before Phase 1 backend/manifest changes are merged.
3. **Settings & Feature Bloat:** 46 settings pages and non-core enterprise modules can dilute Kheyal's calm identity if not cleanly gated.
4. **Bengali Typography & Bundle Size:** `InterVariable-latin.woff2` lacks Bengali glyphs; Phase 1 must choose between zero-byte OS font fallback vs lazy-loaded Bengali font subset.

## 9. Documentation Changes in Phase 0 & 0.1

- **Updated (6):**
  - [docs/PROJECT_AUDIT.md](PROJECT_AUDIT.md)
  - [docs/ARCHITECTURE_DECISION.md](ARCHITECTURE_DECISION.md)
  - [docs/COST_AND_INFRASTRUCTURE.md](COST_AND_INFRASTRUCTURE.md)
  - [docs/LICENSING_AND_ATTRIBUTION.md](LICENSING_AND_ATTRIBUTION.md)
  - [docs/DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md)
  - [docs/ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md)
- **Created (5):**
  - [docs/KHEYAL_DESIGN_SYSTEM.md](KHEYAL_DESIGN_SYSTEM.md) *(in place of `docs/DESIGN_SYSTEM.md` due to Windows case-collision with tracked `docs/design-system.md`)*
  - [docs/DATA_MODEL.md](DATA_MODEL.md)
  - [docs/SECURITY.md](SECURITY.md)
  - [docs/TESTING.md](TESTING.md)
  - [docs/PHASE_0_1_READINESS_REPORT.md](PHASE_0_1_READINESS_REPORT.md)

## 10. Proposed Phase 1 Scope (Ready Upon Approval)

1. **Identity & Brand:** Create original Kheyal (`খেয়াল`) SVG mark, icons, PWA manifest, and AGPL-3.0 Section 13 attribution/source notice.
2. **Design Tokens:** Apply approved warm-neutral Light & Dark OKLCH tokens in `web/src/index.css`, passing `contrast.test.ts` and `lint.test.ts`.
3. **Typography & Locale Foundation:** Add Bengali font stack / optional lazy font + scaffold `web/src/locales/bn.json`.
4. **Navigation & Settings Consolidation:** Streamline sidebar destinations (`Home`, `Inbox`, `Today`, `Upcoming`, `Calendar`, `Projects`, `Notes`, `Focus`, `Habits`), simplify Settings hierarchy, and cleanly gate advanced integrations (Service Desks, Billing, CalDAV, MCP) behind opt-in switches.
5. **Dev & CI Ergonomics:** Fix Windows `knip.mjs` / `tokens.mjs` / CRLF issues and verify full `go test ./...` + `npm test`.

## 11. Unresolved Decisions Requiring Owner Approval

1. **Architecture Confirmation:** Confirm **Approach C** (existing Go + SQLite + React/Dexie + optional Cloudflare Pages/Tunnel) vs Approach A alone.
2. **Accent Color & Tagline Choice ([docs/KHEYAL_DESIGN_SYSTEM.md](KHEYAL_DESIGN_SYSTEM.md)):** Approve warm alabaster/charcoal surfaces and choose primary accent (**Option A: Deep Sage/Teal** vs **Option B: Muted Indigo**) and preferred tagline.
3. **Bengali Font Strategy:** Choose **Option 1** (system Bengali font stack — `0 KB` bundle impact) vs **Option 2** (lazy-loaded `Noto Sans Bengali` WOFF2 subset).
4. **Feature Gating Scope:** Confirm hiding Service Desks, Billing, CalDAV, and MCP from default navigation in Phase 1 (keeping backend intact behind an Advanced Integrations toggle) vs removing any UI panels completely.
5. **`docs/DESIGN_SYSTEM.md` vs `docs/design-system.md`:** Approve replacing/archiving upstream `docs/design-system.md` with Kheyal's `docs/DESIGN_SYSTEM.md` during Phase 1 (resolving the Windows case-collision cleanly).

## 12. Final Readiness Recommendation

**READY FOR PHASE 1 (BLOCKED ONLY ON OWNER APPROVAL & GO TOOLCHAIN SETUP FOR BACKEND RUNS).**

The technical foundation is sound, zero source files or schemas were altered during Phase 0/0.1, all architectural, licensing, cost, security, and testing risks are documented with evidence, and Phase 1 can begin immediately once the five owner decisions above are confirmed.
