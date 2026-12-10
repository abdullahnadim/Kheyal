---
title: Project Health Audit and Status Report
summary: "End-to-end verification audit covering Kheyal's live Vercel preview, GitHub repository state, full frontend test baseline, build metrics, and remaining visual/test findings."
audience: developer
section: Internals
specs: []
screens: []
order: 104
---
# Kheyal — Project Health Audit & Verification Report

**Date:** `2026-12-11`  
**Live Deployment Checked:** `https://kheyal-mu.vercel.app/` (commit `0940ca03a`)  
**GitHub Repository:** `https://github.com/abdullahnadim/Kheyal`  

---

## 1. Executive Summary

**Overall Status:** **Running and Verified Live**, with minor visual and test-alignment cleanups identified for the next pass.

- **Live Web App (Vercel):** `https://kheyal-mu.vercel.app/` returns `HTTP 200`, boots automatically into **Home** (`/home`, `<title>Home – Kheyal</title>`) in offline-first Guest mode with zero authentication blocks, and loads all JS/CSS assets (`main-*.js`, `taskPageCrypto-*.css`) with zero browser console errors or 4xx/5xx HTTP errors.
- **Standalone GitHub Repo:** `abdullahnadim/Kheyal` is verified standalone (`fork: false`, `parent: null`, `network_count: 0`), `main` holds the clean orphan snapshot + Vercel build fix (`9a80e9ae4` → `700ba6bb6` → `63618198f` → `0940ca03a`), and full pre-orphan history (`4,348` commits) remains safely backed up locally on `backup/opentodo-upstream-history`.
- **Frontend Build & Budget:** TypeScript (`0` errors), ESLint (`0` warnings/errors), Knip (`0` findings), Vite build (`366` SW assets), bundle budget (`356.8 KB <= 360 KB` entry; `623.1 KB <= 712 KB` initial), and `brand-icons` (`16 / 16` pass) all succeed.

---

## 2. Live Vercel Preview Audit (`https://kheyal-mu.vercel.app`)

| Check | Result | Observed Evidence |
| --- | --- | --- |
| **Vercel Build & CDN Serving** | **PASS** | GitHub commit status for `0940ca03a` = `success` (`Deployment has completed`). Both `GET /` and `HEAD /assets/main-nAM8LUJi.js`, `HEAD /assets/taskPageCrypto-Q3x0JDAu.css` return `200 OK` after [vercel-build.mjs](../scripts/vercel-build.mjs) unpacks `.gz` CDN assets. |
| **Root Route & Static Preview Boot** | **PASS** | `/` redirects to `/home` (`<title>Home – Kheyal</title>`) using local Guest preview mode cleanly without `/api/v1/auth/status` failures blocking UI. |
| **Interactive Quick Capture & Persistence** | **PASS** | Adding `"Verify live Kheyal preview"` targeting **Today** updated Home's Today card (`1`), Focus (`Next up`), Sidebar badge (`1`), `"Added to Today"` toast, and `/today`. |
| **Core Navigation Routes** | **PASS** | `/`, `/today`, `/notes`, `/settings/account`, `/settings/integrations`, and `/settings/about` loaded cleanly; Settings lists `Data` ahead of `Integrations`; About shows Kheyal + `AGPL-3.0` attribution + `https://github.com/abdullahnadim/Kheyal`. |
| **Console & HTTP Errors** | **PASS** | `0` console errors and `0` 4xx/5xx HTTP responses observed across interactive browser navigation. |
| **Mobile Layout (`390x844`)** | **PASS** | Single-column Home view, floating bottom tab bar (`Inbox`, `Today`, `Upcoming`, `Search`), floating `+` button, and `0 px` horizontal overflow (`390 px`). |

---

## 3. GitHub & Repository Independence Audit

- **Repository Metadata (`https://api.github.com/repos/abdullahnadim/Kheyal`):** `fork: false`, `visibility: public`, `forks_count: 0`, `parent: null`, `source: null`, `default_branch: main`.
- **Clean History (`main`):** Starts from orphan Kheyal snapshot `9a80e9ae4` (`12,413` files, `0` diff vs backed-up `backup/opentodo-upstream-history`), followed by 3 focused Vercel deployment commits (`700ba6bb6`, `63618198f`, `0940ca03a`).
- **Local Safeguards:** `backup/opentodo-upstream-history` (`60cc7ba9d`, `4,348` commits) and `backup/pre-orphan-e5f27b770` exist locally only and were never pushed.
- **Open Items on `origin`:**
  1. Three older imported branches still exist on `origin` (`chore/move-ui-baselines`, `dependabot/go_modules/go-df76c743de`, `ui-baselines`, plus historical `refs/pull/1..12`), untouched pending approval.
  2. GitHub `/contributors` cache still reflects asynchronous caching right after the branch rewrite.
- **AGPL-3.0 Attribution:** [LICENSE](../LICENSE), `CREDITS.md`, [README.md](../README.md), [PROJECT_ORIGIN_AND_ATTRIBUTION.md](./PROJECT_ORIGIN_AND_ATTRIBUTION.md), and in-app `About` / `WelcomeDialog` notices explicitly attribute `OpenTodoApp/OpenTodo`.

---

## 4. Code Quality, Build & Full Test Suite Audit

### Passing Quality Gates (Local Workspace)
- `cd web; npm run typecheck`: **0 errors**
- `cd web; npx eslint --max-warnings 0 src`: **0 errors, 0 warnings**
- `cd web; npx knip`: **0 findings** *(Note: `npm run knip` wrapper fails on Windows via `spawnSync('knip')` without `.cmd` shell; direct `npx knip` passes)*
- `node scripts/bundle-budget.mjs`: **PASS** (`356.8 KB <= 360 KB` entry gzip, `623.1 KB <= 712 KB` initial gzip)
- `node scripts/brand-icons.test.mjs`: **16 / 16 PASS**
- **Go Backend (`cmd/`, `internal/`):** `git diff --name-only backup/opentodo-upstream-history main -- cmd/ internal/` is **empty** (`0` files modified). *(Note: `go` toolchain is not installed on `PATH` on this Windows host, so `go build`/`go test` was not run locally.)*

### Full Vitest Run (`cd web; npm test`) — Detailed Breakdown
Total across entire `web/` suite: **`1,055` test files (`1,026 passed`, `28 failed`, `1 skipped`), `12,612` tests (`12,565 passed`, `43 failed`, `4 skipped`)**.

Compared against the Phase 0.1 Windows baseline (`50` failed), failures split cleanly into three categories:

1. **Confirmed Phase 1 Functional Defect (`1` test — fix recommended):**
   - `src/app/habits/habitsScreen.test.tsx` (`Habits off`): [Sidebar.tsx](../web/src/app/Sidebar.tsx#L162-L167) gates `Habits` inside `Personal` only on workspace feature `on('habits')`, ignoring the user preference `habitsEnabled(prefsRow, ...)` — causing `Habits` to stay visible in the sidebar when Habits are toggled off in Settings.
2. **Test Files Still Asserting Legacy OpenTodo Strings / Phase 0 Defaults (`12` failures across `6` test files):**
   - `src/ui/icons/Brand.test.tsx` (`3`): asserts `#0f172a`, old checkmark SVG path, and `'OpenTodo'` instead of `'Kheyal'` / `#191e1c` / new geometric mark.
   - `src/lib/branding.test.ts` (`2`): asserts `defaults to OpenTodo without a logo`.
   - `src/app/appearance.test.tsx` (`2`): asserts `Anytime` in old primary order instead of `Home`.
   - `src/app/phoneDrawer.test.tsx` (`2`): asserts `Anytime, Calendar and Views` in mobile drawer.
   - `src/app/preferencesPanels.test.tsx` (`1`): `start view: All projects is a built-in choice`.
   - `src/app/settingsView.test.tsx` (`2`): asserts `Integrations` listed before `Data`.
   - `src/ui/tokens/nativeWidgets.test.ts` (`2`): Swift/Android native widget priority hex comparison (`#F87171` vs `#FD7F7D`).
3. **Pre-existing Windows Baseline / Path / Line-Ending Failures (`28` failures, plus 3 pool-timeout flakes that passed `100%` in isolation):**
   - `shell.test.tsx`, `tabBar.test.tsx`, and `commandBar.test.tsx` **passed** when re-run outside the 1,055-worker parallel CPU contention pool.
   - Windows `\` path-separator and `\r\n` CRLF fixture mismatches account for the remaining `src/layering.test.ts`, `src/lib/plainHttp.test.ts`, `src/lib/a11y/dragAlternatives.test.ts`, `src/lib/filter/*.test.ts`, `src/lib/nlp/vocab*.test.ts`, `src/lib/theme/{compute,template}.test.ts`, `src/lib/templates.test.ts`, `src/lib/shellBridge.fixture.test.ts`, `src/phone/panes.test.ts`, `src/app/connections/connections.test.tsx`, `src/app/notes-graph/notesGraph.test.tsx`, `scripts/docs/*.test.mjs`, and `scripts/openapi-client.test.mjs`.

---

## 5. Visual & UX Observations from Live Screenshot

Direct visual inspection of the live Vercel `/home` capture highlighted three concrete polish items to address in the next pass:

1. **Duplicate Weekday in Home Greeting Header:** [HomeView.tsx](../web/src/app/HomeView.tsx#L342) renders `${weekday(today)}, ${dt.formatDate(today, 'long')}`, which outputs `"Friday, Fri, Dec 11"` because `dt.formatDate(today, 'long')` already includes `"Fri"`.
2. **Subtle Desktop Horizontal Scrollbar:** At `1056x938`, `<main>` displays a slight horizontal scrollbar at the bottom edge despite cards fitting cleanly inside the viewport.
3. **"New note" Button Wrapping in Narrow Column:** In the right-hand `Notes` summary card, `New note` wraps across two lines (`New` / `note`); adding `shrink-0 whitespace-nowrap` keeps it crisp on one line.

---

## 6. Recommended Immediate Cleanups (Optional Follow-Up)

1. Fix `HomeView.tsx` duplicate weekday (`"Friday, Fri, Dec 11"`), `<main>` horizontal scrollbar / `"New note"` wrapping, and `Sidebar.tsx` `habitsEnabled` toggle (`habitsScreen.test.tsx`).
2. Align the 6 outdated OpenTodo test files (`Brand.test.tsx`, `branding.test.ts`, `appearance.test.tsx`, `phoneDrawer.test.tsx`, `preferencesPanels.test.tsx`, `settingsView.test.tsx`) with Kheyal's approved Phase 1 behavior.
3. Optionally delete the 3 leftover imported branches on `origin` (`chore/move-ui-baselines`, `dependabot/go_modules/go-df76c743de`, `ui-baselines`) if you want a strictly single-branch `main` repository on GitHub.
