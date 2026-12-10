---
title: Kheyal Development Roadmap
summary: "Milestone-driven Phase 0 to Phase 5 roadmap with objectives, scope, tasks, risks, testing, and acceptance criteria."
audience: developer
section: Internals
specs: []
screens: []
order: 94
---
# Kheyal Development Roadmap (Phase 0.1)

**Delivery Strategy:** Evolve Kheyal incrementally from OpenTodo v1.17.2 without breaking local-first sync, offline storage, E2EE, or data export. Preserve existing features unless a deliberate UI simplification or removal is explicitly approved.

**UI/UX Priority Sequence:**
1. Product identity and visual design
2. Navigation and information architecture
3. Dashboard and daily planning
4. Task and note experience
5. Projects and calendar
6. Focus and habits
7. Search and settings
8. Performance, accessibility, and polish

---

## Phase 0 & 0.1 — Repository Audit & Implementation Readiness

- **Objective:** Verify the inherited codebase, select the lowest-cost sustainable architecture, document data/security/design/test baselines, and obtain owner sign-off before editing application code.
- **Scope:** Documentation and local verification only (`0` code/schema/dependency edits).
- **Tasks:** Repository audit (`PROJECT_AUDIT.md`), architecture comparison (`ARCHITECTURE_DECISION.md`), cost/infra analysis (`COST_AND_INFRASTRUCTURE.md`), licensing review (`LICENSING_AND_ATTRIBUTION.md`), design/data/security/testing foundation docs, readiness report.
- **Dependencies:** Access to fork repository and Node.js toolchain.
- **Expected Deliverables:** All Phase 0 & 0.1 docs under `docs/`, culminating in [PHASE_0_1_READINESS_REPORT.md](PHASE_0_1_READINESS_REPORT.md).
- **Risks:** Missing Go toolchain locally leaves backend runtime/tests unverified until Go `1.27+` is installed.
- **Testing Requirements:** Frontend `typecheck`, `eslint`, `build`, `bundle-budget`, and `vitest` baseline recorded with failure root causes.
- **Definition of Done:** All Phase 0.1 docs cross-checked, zero contradictions, zero source/schema mutations.
- **Acceptance Criteria:** Owner explicitly approves architecture, Phase 1 scope, and proposed design tokens before Phase 1 starts.

---

## Phase 1 — Kheyal Foundation (Identity, Design System & Navigation Shell)

- **Objective:** Establish Kheyal's distinct brand identity (`খেয়াল / Kheyal`), warm-neutral design system, Bengali typography readiness, streamlined navigation shell, and Windows-friendly test/build ergonomics.
- **Scope:**
  - Brand identity, marks, wordmark, PWA manifest, and AGPL-3.0 Section 13 attribution/source notice.
  - Design token overhaul in `web/src/index.css` (Light, Dark, System modes) + contrast verification.
  - Navigation & Settings consolidation (calm sidebar + clean feature gating for enterprise/power features like Service Desks/Billing).
  - Windows script fixes (`knip.mjs`, `tokens.mjs`, CRLF/path handling in Vitest helpers) + Go toolchain verification on local dev machine.
- **Tasks:**
  1. Resolve `docs/DESIGN_SYSTEM.md` vs `docs/design-system.md` naming and finalize approved OKLCH tokens.
  2. Create Kheyal SVG brand mark (`brand.svg`) and regenerate PWA/favicon assets; update `index.html`, `vite.config.ts` manifest, and Settings → About (with OpenTodo attribution + AGPL-3.0 Source link).
  3. Apply Kheyal warm-neutral light & dark `--ot-*` tokens in `web/src/index.css` while passing `contrast.test.ts` and `lint.test.ts`.
  4. Add Bengali font support (system Bengali fallback + optional subsetted `OFL-1.1` font evaluation within bundle budget) and scaffold `web/src/locales/bn.json`.
  5. Streamline primary sidebar navigation (Home, Inbox, Today, Upcoming, Calendar, Projects, Notes, Focus, Habits) and consolidate Settings groups; gate Service Desks/Billing/CalDAV/MCP cleanly behind an "Advanced / Integrations" toggle without deleting backend support.
  6. Fix Windows script incompatibilities (`web/scripts/knip.mjs`, `scripts/tokens.mjs`, `.gitattributes` LF rules) and run full `go test ./...` + `npm test`.
- **Dependencies:** Owner approval of Phase 0.1 Readiness Report; Go `1.27+` installed locally for backend verification.
- **Expected Deliverables:** Rebranded Kheyal app shell, warm-neutral light/dark themes, consolidated navigation & Settings, passing web & Go test suites.
- **Risks:**
  - Exceeding `360 KB` gzip entry budget when adding fonts/Home shell code (mitigate via lazy loading and keeping assets lean).
  - Breaking existing token/contrast unit tests (`pairs.ts`, `contrast.test.ts`).
- **Testing Requirements:** `npm run typecheck`, `npm run lint` (ESLint + knip), `npm run build` + `bundle-budget.mjs`, `npm test` (including `contrast.test.ts` & `lint.test.ts`), `go test ./...`.
- **Definition of Done:** Zero OpenTodo brand leaks in visible UI/manifest, both Light & Dark themes pass WCAG AA contrast checks, entry chunk `<= 360 KB` gzip, existing sync/auth tests pass.
- **Acceptance Criteria:**
  - App renders as **Kheyal** (`খেয়াল`) in Light, Dark, and System modes on desktop (`1280 px`) and mobile (`390 px`) with zero horizontal overflow.
  - Existing user accounts, IndexedDB data, and op-log sync continue working without migration breakage.

---

## Phase 2 — Core Productivity (Dashboard, Inbox, Tasks, Projects, Notes, Today, Search)

- **Objective:** Deliver Kheyal's signature daily workflow: a calm Dashboard/Home screen and cohesive Task + Note + Project + Today + Search experiences.
- **Scope:**
  - New **Dashboard / Home** route (`/home` or configurable start view): greeting, today's date, daily focus, overdue & today tasks, upcoming preview, recently updated notes, active projects, daily progress ring, and quick capture.
  - **Inbox:** Smooth quick task & quick note capture, pin/triage flow, search.
  - **Tasks & Projects:** Polish task rows, detail panel, subtasks, priorities, labels, and project List/Board views to match Kheyal's calm typography & spacing.
  - **Notes:** Strengthen folder/project/tag organization, `[[note]]` linking, templates, auto-save, and add **direct UI Markdown export** (`.md` / ZIP of Markdown notes).
  - **Today & Global Search:** Align Today view & `Ctrl+K` search across tasks, projects, notes, and labels.
- **Tasks:**
  1. Design and lazy-load `HomeView` consuming existing reactive snapshots (`liveTasks.ts`, `localData.ts`, `briefing.ts`) — zero direct Dexie queries in UI.
  2. Enhance Inbox quick capture with effortless task-vs-note switching.
  3. Polish `TaskRow`, `TaskPage`, `ProjectHeader`, and `NotesPage` under Kheyal design tokens and interface budget (`budget.json`).
  4. Implement client-side Markdown note export in `web/src/lib/readableExport.ts` + Settings → Data UI.
  5. Expand Bengali (`bn.json`) translations for core navigation, Dashboard, Today, Inbox, Tasks, and Notes.
- **Dependencies:** Phase 1 Design System & Shell complete.
- **Expected Deliverables:** Functional Dashboard/Home, refined Inbox/Today/Tasks/Projects/Notes/Search screens, browser Markdown export.
- **Risks:** Dashboard adding too many live queries could hurt 10,000-task render speed (mitigate by reusing `liveSnapshot` selectors).
- **Testing Requirements:** Unit & happy-dom component tests for HomeView, Markdown export, Inbox capture, Notes links; `npm run build` + `bundle-budget.mjs`; `go test ./...`.
- **Definition of Done:** Every core productivity screen works completely offline via IndexedDB, syncs via `mutate()`, and passes interface budget & accessibility checks.
- **Acceptance Criteria:**
  - User can capture a task or note offline, organize it into a project, view it on Dashboard & Today, search it via `Ctrl+K`, and export notes as Markdown, JSON, and CSV.

---

## Phase 3 — Planning & Focus (Upcoming, Calendar, Recurring, Focus, Habits)

- **Objective:** Unify time planning and mindful execution across Upcoming, Calendar, Recurring tasks, Focus timer, and Habits.
- **Scope:**
  - Polish **Upcoming** and **Calendar** (Month, Week, Day, drag-and-drop rescheduling, clear task status indicators).
  - Verify **Recurring tasks** UI clarity and calendar projection behavior.
  - Polish **Focus** (Pomodoro, Flowtime, Countdown, current focus task, session history, inactive-tab accuracy).
  - Polish **Habits** (daily/weekly habits, streaks, completion tracking, tiny version, progress visualization).
- **Tasks:**
  1. Refine Calendar Day/Week/Month visual hierarchy under Kheyal tokens and verify drag-and-drop + single-pointer keyboard alternatives.
  2. Polish Focus timer view (`FocusView`) for distraction-free aesthetics and verify clock-based drift immunity in hidden tabs.
  3. Polish Habits board and Today habit cards for calm visual feedback.
- **Dependencies:** Phase 2 core views complete.
- **Expected Deliverables:** Cohesive planning & focus suite aligned with Kheyal's design language.
- **Risks:** Drag-and-drop regressions on touch viewports (`390 px`); bundle growth in calendar views.
- **Testing Requirements:** Existing `focus`, `habits`, `calendar`, and `recurrence` Vitest suites + responsive `390 px`/`1280 px` verification.
- **Definition of Done:** All planning, focus, and habit flows work offline, persist via `mutate()`, and pass unit + responsive checks.
- **Acceptance Criteria:** Timer survives tab backgrounding accurately; drag-and-drop and keyboard rescheduling update `due` ops reliably; habit streaks compute deterministically.

---

## Phase 4 — Reliability, Security & Quality Hardening

- **Objective:** Verify end-to-end reliability, data portability, privacy/security posture, accessibility, and performance at scale.
- **Scope:** Full JSON/CSV/Markdown export & restore drills, offline-to-online sync convergence, E2EE checks, security audit of modified routes/UI, WCAG 2.2 AA & keyboard audits, Lighthouse & 10k-task perf checks.
- **Tasks:**
  1. Execute import/export round-trip verification (JSON, ZIP, CSV, Markdown) and backup/restore drill.
  2. Run cross-browser/Playwright layout, safe-area, accessibility (`axe-core`), and offline sync tests (`make layout-check`, `make ui-check`, `make e2e`).
  3. Audit all modified code against AGPL-3.0, CSP, E2EE, and `policy.go` route rules.
- **Dependencies:** Phases 1–3 complete; Playwright + Go installed in CI/local env.
- **Expected Deliverables:** Passing CI pipeline (`make check`), accessibility conformance check, security & performance verification notes in `docs/SECURITY.md` & `docs/TESTING.md`.
- **Risks:** Visual regression baseline drift across OS font renderers (run baselines in CI/Linux Docker).
- **Testing Requirements:** Full `make check`, `npm run test:contract`, Playwright layout/a11y checks, Lighthouse audit.
- **Definition of Done:** Zero critical/serious accessibility violations, zero security policy regressions, zero failing tests in Linux CI.
- **Acceptance Criteria:** Full CI suite passes cleanly; offline edits, E2EE unlock/sync, and full data export/restore verified.

---

## Phase 5 — Release Preparation & Deployment

- **Objective:** Prepare Kheyal `v1.0.0` for public open-source release and zero-cost deployment.
- **Scope:** Final docs (`README.md`, `PROJECT_OVERVIEW.md`, `FEATURES.md`, `DATA_MODEL.md`, `SECURITY.md`, `TESTING.md`), static landing page (Cloudflare Pages `$0`), Docker image & single-binary builds, Kheyal PWA signing keys, AGPL-3.0 source links.
- **Tasks:**
  1. Build Kheyal landing page & docs site and configure deployment on Cloudflare Pages (`$0/mo`).
  2. Generate Kheyal ECDSA P-256 keys (`cmd/websign`) and verify signed PWA manifest.
  3. Finalize `README.md`, `docker-compose.yml` / `Dockerfile` metadata, and GitHub Actions release workflows.
  4. Verify self-hosted local/Tunnel and clean production smoke tests.
- **Dependencies:** Phase 4 verification complete.
- **Expected Deliverables:** Tagged Kheyal release, reproducible binaries/container image, live static docs/landing site, verified AGPL-3.0 source compliance.
- **Risks:** Stale OpenTodo references or broken docs links (`docs:check` catches them).
- **Testing Requirements:** Clean-room smoke test on binary & Docker container, `docs:check`, `repo-check`.
- **Definition of Done:** Release artifacts reproducible, zero secrets committed, full documentation matches implementation.
- **Acceptance Criteria:** A new user can clone/run Kheyal at `$0/month` locally or behind Cloudflare Tunnel, create an account, use all core modules offline/online, and export all data freely.
