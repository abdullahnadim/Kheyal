---
title: Project Audit
summary: "Revalidated baseline audit of the OpenTodo v1.17.2 fork with evidence tags, verification status, and technical gaps."
audience: developer
section: Internals
specs: []
screens: []
order: 90
---
# Project Audit: OpenTodo Fork Baseline (Revalidated — Phase 0.1)

**Audit Date:** 2026-12-09 (Phase 0 & Phase 0.1 second-pass verification)
**Baseline Commit:** `4a846434b` (`v1.17.2`, dated `2026-12-07` in [CHANGELOG.md](../CHANGELOG.md))
**Remotes:** `origin` -> `https://github.com/abdullahnadim/OpenTodo`, `upstream` -> `https://github.com/OpenTodoApp/OpenTodo`

## 1. Verification Status Matrix

Every major architectural and operational claim about the repository is classified below using direct source inspection and local execution:

| Area | Status | Evidence & Notes |
| --- | --- | --- |
| **Repository provenance & license** | `VERIFIED` | [LICENSE](../LICENSE) (`AGPL-3.0-only`), [README.md](../README.md), [CHANGELOG.md](../CHANGELOG.md), `git log -n 5`. |
| **Frontend stack & versions** | `VERIFIED` | [web/package.json](../web/package.json): React `19.3.1`, TypeScript `6.0.2`, Vite `8.4.0` (Rolldown), Tailwind `4.3.5`, Dexie `4.4.7`, Yjs `13.6.33`, ProseMirror, `vite-plugin-pwa` `2.0.0`. Does **not** use Next.js. |
| **Backend language, layout & SQLite** | `VERIFIED` (source) / `UNVERIFIED` (runtime) | [go.mod](../go.mod) (`go 1.26.0`, `toolchain go1.27.4`, `modernc.org/sqlite v1.63.0`), `81` migrations in `internal/store/migrations/`. Go compiler (`go`), `make`, and `docker` are not installed on this Windows host, so Go compilation/tests have not executed locally yet. |
| **Dexie & IndexedDB client store** | `VERIFIED` | [web/src/lib/db.ts](../web/src/lib/db.ts): `OpenTodoDB` (`v34`) with 23 synced entity tables + local tables (`outbox`, `meta`, `activity`, `notifications`, `memberships`, `assistantThreads`, `assistantUndo`, `pickHistory`, `attachmentBlobs`, `calendarEvents`, `calendarSubscriptions`, `eventOutbox`, `focus`, `workspaces`, `workspaceMembers`, `groups`). |
| **Offline & PWA precaching** | `VERIFIED` (build & unit tests) | [web/vite.config.ts](../web/vite.config.ts), [web/src/sw.ts](../web/src/sw.ts): `injectManifest` precaches `364` assets (`16,612.84 KiB`). Live offline browser E2E (`scripts/e2e-offline.mjs`) not run locally (requires Go binary + Playwright). |
| **Sync protocol & HLC/LWW conflict resolution** | `VERIFIED` | [internal/sync/ops.go](../internal/sync/ops.go), [web/src/lib/sync.ts](../web/src/lib/sync.ts), [docs/sync.md](sync.md): append-only `ops` log, materialized `scope_fields`, `(ts, device)` LWW winner rule, SSE wake-ups (`/api/v1/sync/events`). |
| **Yjs mergeable rich-text notes** | `VERIFIED` | [web/src/lib/db.ts](../web/src/lib/db.ts), [docs/sync.md](sync.md#mergeable-documents), [web/package.json](../web/package.json): `notes_doc` (`ydoc:v1:...`) + `description` Markdown projection + `appends.<id>`. |
| **Authentication & route policy enforcement** | `VERIFIED` (source) | [internal/httpapi/policy.go](../internal/httpapi/policy.go), [internal/httpapi/router.go](../internal/httpapi/router.go), [internal/httpapi/middleware.go](../internal/httpapi/middleware.go), [internal/auth/password.go](../internal/auth/password.go): Argon2id (`19 MiB, t=2, p=1`), `HttpOnly`/`SameSite=Lax` sessions, Origin/Sec-Fetch-Site CSRF checks, Passkeys, TOTP MFA, OIDC PKCE, scoped API tokens (`full`, `read`, `agent`, `admin`, `app`). |
| **Client-side E2EE** | `VERIFIED` (unit tests & source) | [web/src/lib/crypto.ts](../web/src/lib/crypto.ts), `src/lib/e2ee.test.ts` (`44` tests passed): Web Crypto `AES-256-GCM` (`enc:v1:` / `enc:v2:`), `PBKDF2-HMAC-SHA-256` (`600,000` iterations), `AES-KW`, `HKDF-SHA-256` recovery key, chunked `OTAT1` attachments. |
| **Data export & import** | `VERIFIED` (source & web unit tests) | [web/src/lib/readableExport.ts](../web/src/lib/readableExport.ts), [docs/import-export.md](import-export.md): JSON export, ZIP with files, decrypted readable JSON, CSV tasks/notes, multi-app importer, server backups. UI-direct Markdown export does not exist yet (CLI `ot vault` exists). |
| **Core features (Tasks, Projects, Notes, Calendar, Focus, Habits)** | `VERIFIED` (source & web build/tests) | Confirmed in [web/src/app/screens.ts](../web/src/app/screens.ts), [web/src/app/router.ts](../web/src/app/router.ts), [web/src/lib/focus/timer.ts](../web/src/lib/focus/timer.ts), [docs/notes.md](notes.md), [docs/habits.md](habits.md). |
| **Web build & bundle budget** | `VERIFIED` | `npm run build` + `node ../scripts/bundle-budget.mjs` passed (`356.4 KB` / `360 KB` entry gzip; `622.7 KB` / `712 KB` initial gzip). |
| **Web Vitest suite on Windows** | `VERIFIED` (with baseline failures) | `vitest run`: `1,018` passed / `35` failed / `1` skipped files (`12,392` passed / `50` failed / `4` skipped tests). All investigated failures trace to Windows CRLF, backslash/URL pathname handling, `.cmd` binary calls, or full-pool CPU contention. |
| **Go test suite, E2E & Docker builds** | `UNVERIFIED` (locally) | Blocked on missing `go`, `make`, `docker`, and Playwright browsers on this Windows machine; verified in upstream CI config ([.github/workflows/ci.yml](../.github/workflows/ci.yml)). |

## 2. Corrections Made Since Initial Phase 0 Audit

1. **Vitest test file count clarification:** Earlier file-count scan counted `1,951` `*.test.*` files across `web/` (which included `scripts/` and excluded configs), while `npm test` (`vitest run` per [web/vite.config.ts](../web/vite.config.ts)) actually executes **1,054** test files (`12,446` tests), excluding `*.perf.test.*` and `*.contract.test.ts`.
2. **Root cause of Windows Vitest failures verified:** Isolated re-execution (`task-307`) proved `assistantRamble.test.tsx` (`10/10`) and `sidebarNewProject.test.tsx` (`5/5`) **pass** when not starved by 1,054 parallel isolated workers; the remaining failures are Windows CRLF/path/`.cmd` mismatches rather than product logic regressions. See [docs/TESTING.md](TESTING.md).
3. **Windows NTFS Case-Collision Discovered:** `docs/design-system.md` already exists in git (`core.ignorecase=true` on Windows). Creating `docs/DESIGN_SYSTEM.md` in the same folder on Windows would overwrite the tracked OpenTodo file; Kheyal's design foundation is therefore placed at [docs/KHEYAL_DESIGN_SYSTEM.md](KHEYAL_DESIGN_SYSTEM.md) until Phase 1 formally replaces or retires upstream `docs/design-system.md`.
4. **Go & Extension/Mobile Runtime Status:** Explicitly marked Go server runtime (`cmd/opentodo`), `internal/*` test suite, `extension/`, `obsidian/`, and `mobile/` native builds as `UNVERIFIED` locally (no Go/Android/Xcode toolchain on host).

## 3. Technology Stack & Architecture Summary

- **Server (`cmd/opentodo`, `internal/`):** `1,759` `.go` files across 60+ internal packages. Composition root in `internal/tenant/services`; single background job scheduler in `internal/jobs`; SQLite writer + reader pool in `internal/store`; strict policy-wrapped `net/http` mux in `internal/httpapi/policy.go`.
- **Client (`web/`):** `2,697` `.ts`/`.tsx` files. Views subscribe to Dexie via reactive snapshots (`web/src/lib/localData.ts`, `liveTasks.ts`), enforced by ESLint (`src/layering.test.ts`). Design tokens live in [web/src/index.css](file:///c:/Users/abdul/Desktop/Suicide%20Project/Kheyal/web/src/index.css) with OKLCH colors, `InterVariable-latin.woff2` (`84 KB`), and strict AA contrast enforcement (`src/ui/tokens/contrast.test.ts`).
- **Deployment (`Dockerfile`, `docker-compose.yml`, `deploy/`):** Multi-stage distroless Docker build (`< 50 MB` image, ~`20–60 MB` idle/10k-task RAM per [docs/self-hosting/README.md](self-hosting/README.md#8-sizing)), plus 20+ platform templates.

## 4. Feature Mapping: OpenTodo vs. Kheyal Target Modules

| Kheyal Module | Inherited OpenTodo State | Phase 1–3 Adaptation Strategy |
| --- | --- | --- |
| **1. Dashboard / Home** | Absent as a unified screen (`Today`, `Briefing`, `Statistics`, `All projects` exist separately; `Loop` was removed in 1.15.0). | **New Screen (Phase 2):** Build calm Home/Dashboard uniting greeting, focus, today/overdue/upcoming counts, recent notes, active projects, quick capture. |
| **2. Inbox** | `TriageView` + Inbox sections + quick add. | **Preserve & Refine:** Add seamless quick note vs quick task capture. |
| **3. Tasks** | Complete CRUD, P1–P4, due/start/deadline, subtasks, dependencies, recurrence, custom fields, comments, attachments, time entries. | **Preserve Engine, Simplify UI:** Hide `billing`, `desk`, and heavy enterprise fields by default. |
| **4. Projects** | Nested projects, colors/icons, List/Board/Timeline/Calendar, sections, progress, archive, sharing, project notes. | **Preserve & Rebrand:** Align cards/headers to Kheyal visual system. |
| **5. Notes** | Standalone + task/project notes, Yjs + ProseMirror, `[[links]]`, Graph, Daily Notes, templates, auto-save, search. | **Preserve & Elevate:** Improve collection/tag organization and add UI Markdown export. |
| **6. Today** | Focus tasks, Earlier (overdue), timed tasks, This Evening, Today limit, habits strip, offline Briefing, Close the day. | **Preserve & Polish:** Refine copy and calm spacing. |
| **7. Upcoming** | Grouped day list + 14-day Plan + drag rescheduling. | **Preserve:** Clean up visual chrome. |
| **8. Calendar** | Day, Week, Month, Quarter, Plan, frames, slots, external calendar sync. | **Preserve:** Keep Day/Week/Month primary; tuck advanced frames/slots into preferences. |
| **9. Focus** | Pomodoro, Flowtime, Countdown, clock-based timer (accurate in inactive tabs), ambient noise, session history, synced `focus_run`. | **Preserve:** Polish distraction-free UI. |
| **10. Habits** | Habits space, 7-day board, Today cards, streaks, tiny versions, targets/amounts, check-in notes. | **Preserve:** Keep clean separation from complex automation rules. |
| **11. Search** | `Ctrl+K` command bar + filter query evaluator across tasks, projects, labels, views, notes, settings. | **Preserve:** Local IndexedDB speed. |
| **12. Settings** | 46 sub-pages across 12 sections. | **Consolidate (Phase 1):** Group into calm Kheyal categories; gate advanced server integrations cleanly. |
| **13. Data Management** | JSON, ZIP+files, decrypted JSON, Tasks/Notes CSV, `ot vault` Markdown, multi-app import with undo, server backups. | **Preserve + Add UI Markdown Export:** Export `.md` notes bundle directly in browser. |

## 5. Technical Debt & Identified Risks

1. **Entry Bundle Headroom (`3.6 KB` remaining):** `356.4 KB` / `360 KB` gzip budget. New Kheyal UI (Home/Dashboard, Bengali locale) must be lazy-loaded or replace existing entry weight.
2. **Windows Dev Friction:** `Makefile` uses POSIX tools; `knip.mjs`, `tokens.mjs`, and 35 Vitest files fail on Windows CRLF/paths/`.cmd`.
3. **Latin-Only Bundled Font:** `InterVariable-latin.woff2` lacks Bengali (`U+0980–U+09FF`) glyphs; Bengali UI requires bundled subset or system font stack.
4. **Feature & Settings Sprawl:** 46 settings pages, Service Desks, Billing, CalDAV, MCP OAuth, and Host Mode exceed Kheyal's core scope if left surfaced prominently.
5. **Signed Web App Keys:** Currently hardcoded to upstream `internal/websign/release-keys.json`; Kheyal releases must generate their own signing keys or disable update-signature warnings cleanly.
6. **Docs Linter Coupling:** [web/scripts/docs/check.mjs](../web/scripts/docs/check.mjs) validates every `.md` file in `docs/` for strict YAML front matter, single H1, no skipped headings, and valid links.
