---
title: Phase 1 Implementation Report
summary: "Kheyal Phase 1 completion report covering visual identity, design tokens, branding, navigation reorganization, Home dashboard, tests, and preservation verification."
audience: developer
section: Internals
specs: []
screens: []
order: 101
---
# Kheyal — Phase 1 Implementation Report

**Date:** `2026-12-11`  
**Phase:** Phase 1 — Product Identity, Design System & Frontend Foundation (Frontend-only)  
**Repository:** Fork of OpenTodo `v1.17.2` (`AGPL-3.0`)  

---

## 1. Initial Frontend Architecture Findings

Inspection of `web/src/` prior to modifying code established the actual runtime architecture:

- **Framework & Build:** React 19 + TypeScript + Vite (`vite.config.ts`) + Tailwind CSS v4 (`@theme` / `@theme inline` in `web/src/index.css`) + Vite PWA (`src/sw.ts`).
- **Centralized Token Engine:** Semantic `--ot-*` CSS variables in `web/src/index.css` paired with `web/src/ui/tokens/accents.ts`, `pairs.ts`, `contrast.test.ts`, `lint.test.ts`, and `web/src/lib/accentDerive.ts` (OKLCH dynamic derivation + WCAG AA contrast validation + generated `accent.vectors.json`, `reference.json`, `opentodo-light.json`, `opentodo-dark.json`, and `derive.vectors.json`).
- **Routing & Shell:** `web/src/app/router.ts` (`Route` union), `web/src/app/screens.ts` (`ROUTE_SCREENS` / `ROUTE_FEATURES`), `web/src/app/Shell.tsx` (lazy view loader, 3-column desktop shell + detail panel + quick add), `web/src/app/Sidebar.tsx`, and `web/src/app/TabBar.tsx`.
- **Client Data & Ops:** Dexie/IndexedDB (`web/src/lib/db.ts`, `localData.ts`, `liveTasks.ts`), all mutations routed through `web/src/lib/ops.ts`, background Go sync in `web/src/lib/sync.ts`, and E2EE in `web/src/lib/e2ee.ts`.

---

## 2. Design Decisions

- **Calibrated Deep Sage Accent:** Pure `#668477` falls near ~4.1:1 contrast against white `#FFFFFF`. `--ot-accent` in light mode was calibrated to `oklch(0.502 0.042 166.7)` (`#4d6c5f`), dark mode button accent kept at `oklch(0.502 0.042 166.7)`, and dark text/focus accent calibrated to `oklch(0.755 0.046 166.7)` (`#89a99a`), passing all `contrast.test.ts` WCAG AA checks.
- **Warm Neutral Surfaces:** Light canvas `#f5f4ef` (`oklch(0.9665 0.0067 97.35)`), crisp white surfaces `#ffffff`, sunken surface `#efeee8` (`oklch(0.9482 0.0081 98.88)`), deep ink text `oklch(0.278 0.0101 164.15)`; dark canvas `#191e1c` (`oklch(0.2291 0.0084 169.54)`) and elevated dark surface `oklch(0.268 0.0095 164.15)`.
- **Bengali Typography Strategy:** Appended system Bengali fonts (`"Noto Sans Bengali", "Hind Siliguri", "Kalpurush", "Bangla Sangam MN", "Vrinda"`) after `"OpenTodo Inter"` in `--font-sans`, with `:lang(bn) { line-height: 1.6; }` in `web/src/index.css` — adding `0 KB` to the English first-load bundle.
- **Static Live-Preview Support (`VITE_KHEYAL_PREVIEW=1`):** Added `vercel.json` and a strictly build-flag-gated preview boot path in `web/src/app/App.tsx` (`enterStaticPreview`) so Vercel static previews run offline-first without requiring a Go API server, while leaving normal self-hosted auth and sync completely unchanged.

---

## 3. Brand Implementation

- **Product Name & Identity:** Updated user-facing branding from OpenTodo to **Kheyal** (`খেয়াল`, tagline *"Your space to think, plan and do."* / *"A little more mindful, every day."*) across `web/index.html`, `web/t.html`, `web/vite.config.ts`, `web/src/lib/branding.ts`, `web/src/app/InstanceBrand.tsx`, `web/src/app/AboutSection.tsx`, `web/src/app/WelcomeDialog.tsx`, `web/src/app/App.tsx`, `web/src/app/AuthScreen.tsx`, `web/src/app/UpdateBanner.tsx`, `web/src/app/pageFocus.tsx`, and `web/src/lib/settingsCopy.ts`.
- **Geometric Brand Mark:** Created original geometric mark in `web/src/ui/icons/brand.svg` (calm horizon bar, mindful arch, and centered `#89a99a` sage ring on `#191e1c` square, `#f5f4ef` stroke — no checkmarks).
- **Generated Icon & Kit Pipeline:** Updated `scripts/brand-kit.mjs`, `web/src/ui/icons/Brand.tsx`, and `web/src/ui/icons/brand-icons.json`, and re-rendered all 70+ PNG/SVG/Android XML/brand-kit outputs across `web/public/`, `brand/`, `deploy/`, `extension/`, `fastlane/`, and `mobile/`.
- **AGPL-3.0 Attribution Preserved:** `LICENSE`, copyright notices, and OpenTodo heritage links remain intact (`REPO_URL = 'https://github.com/abdullahnadim/Kheyal'`).

---

## 4. Design-System Implementation

- Updated `web/src/index.css` light/dark/emerald/accent-fallback and high-contrast tokens.
- Updated `web/src/ui/tokens/accents.ts` and `web/public/appearance.js` (`#4d6c5f`, `#191e1c`, `#f5f4ef`).
- Synchronized derived color vectors and built-in reference themes (`web/src/lib/accentDerive.ts`, `web/src/lib/accent.vectors.json`, `web/src/lib/theme/reference.json`, `web/src/lib/theme/derive.vectors.json`, and `web/src/lib/theme/builtin/*.json`).
- Updated [KHEYAL_DESIGN_SYSTEM.md](./KHEYAL_DESIGN_SYSTEM.md) to separate implemented Phase 1 tokens from deferred Phase 2–3 work.

---

## 5. Navigation Changes

- Added `{ view: 'home' }` (`/home`) route, screen metadata, `go.home` shortcut (`g 0`), and `BUILTIN_START_VIEWS` option.
- **Reorganized Primary Sidebar (`web/src/app/Sidebar.tsx`, `sidebarDestinations.tsx`, `web/src/lib/appearance.ts`):**
  - **Main:** `Home`, `Inbox`, `Today`, `Upcoming`, `Calendar` (kept <= 5 primary destinations + optional `Updates` when shared)
  - **Organize:** `Projects`, `Notes`
  - **Personal:** `Focus`, `Habits`
  - **More:** `Anytime`, `Views`, `Completed`, `Review`, `Statistics`, `Locations`, `Routines`, `Trash`, `New view`
- Reordered Settings tabs (`web/src/app/settingsSections.ts`, `router.ts`) to place `Data` ahead of `Integrations`, de-emphasizing technical integrations while keeping every existing route, Settings panel, and deep link working.

---

## 6. Application Shell Changes

- `web/src/app/Shell.tsx`: Lazy-loaded `HomeView` for `route.view === 'home'`, kept function length within ESLint's 250-line rule (`<= 250`), and preserved desktop 3-column layout, tablet auto-collapse, mobile bottom tab bar (`Inbox`, `Today`, `Upcoming`), and quick-add modal.
- `web/src/app/App.tsx`: Added guarded `isStaticPreview()` + `enterStaticPreview()` helpers (`VITE_KHEYAL_PREVIEW === '1'`) and extracted `OfflineNotice` so `App()` remains under ESLint's `max-lines-per-function` threshold (`270`).

---

## 7. Home Screen Changes

Created `web/src/app/HomeView.tsx` (decomposed into `HomeQuickCapture`, `HomeTodayCard`, `HomeUpcomingCard`, `HomeFocusCard`, `HomeHabitsCard`, `HomeProjectsCard`, and `HomeView`) backed exclusively by live Dexie queries and `ops.ts`:

- Time-of-day greeting with localized date line and live task/overdue summary.
- Inline quick capture targeting `Inbox` or `Today` via `createTask(...)` + undo/action toast.
- **Today card:** Top 6 today/overdue tasks with one-click completion (`completeTask(...)`), due time, overdue indicator, project badge, and link to `/today`.
- **Upcoming card:** Next 4 dated upcoming tasks with short dates and link to `/upcoming`.
- **Focus card:** Resumes active Focus session or starts Focus on the next Today task (`startFocusOn(...)`), gated by `useFeature('focus')`.
- **Habits progress card:** Live daily progress bar (`kept` of `due`) when Habits are enabled/present (`habitsEnabled`).
- **Active projects & Notes cards:** Top 5 active projects with live open task counts + quick jump/create for Notes (`useFeature('notes')`).

---

## 8. Responsive Behavior

- Single-column full-width layout on phones with stacked quick-capture controls and destination switcher.
- 3-column grid (`lg:grid-cols-3`, 2:1 primary/secondary split) on `>= 1024px` desktop screens.
- Existing responsive mobile bottom tab bar (`TabBar.tsx`), drawer sidebar, and sheet pickers remain preserved.

---

## 9. Accessibility Improvements

- Calibrated light/dark accent contrast (`contrast.test.ts` verified across 442 picked custom colors and 200 derived seed sets).
- All interactive controls in `HomeView` use semantic `<button type="button">`, `<section aria-label>`, `aria-pressed` on the capture target switch, and descriptive `Complete {title}` / `Capture a task or thought` labels.
- Preserved `:focus-visible`, reduced-motion tokens, and Bengali line-height spacing (`:lang(bn)`).

---

## 10. Files Created

- `vercel.json`
- `web/src/app/HomeView.tsx`
- `web/src/app/homeView.test.tsx`
- `docs/home.md`
- `docs/PHASE_1_IMPLEMENTATION_REPORT.md`
*(Plus Phase 0/0.1 untracked docs already present in working tree: `PROJECT_AUDIT.md`, `ARCHITECTURE_DECISION.md`, `COST_AND_INFRASTRUCTURE.md`, `LICENSING_AND_ATTRIBUTION.md`, `DEVELOPMENT_ROADMAP.md`, `ENVIRONMENT_SETUP.md`, `KHEYAL_DESIGN_SYSTEM.md`, `DATA_MODEL.md`, `SECURITY.md`, `TESTING.md`, `PHASE_0_1_READINESS_REPORT.md`.)*

---

## 11. Files Modified

- **Styling, Tokens & Theme Vectors:** `web/src/index.css`, `web/public/appearance.js`, `web/src/ui/tokens/accents.ts`, `web/src/lib/accentDerive.ts`, `web/src/lib/accent.vectors.json`, `web/src/lib/theme/reference.json`, `web/src/lib/theme/derive.vectors.json`, `web/src/lib/theme/builtin/*.json`, `web/src/lib/theme/builtin/index.ts`.
- **Branding, HTML & Icon Pipeline:** `web/index.html`, `web/t.html`, `web/vite.config.ts`, `web/src/lib/branding.ts`, `web/src/lib/settingsCopy.ts`, `web/src/ui/icons/Brand.tsx`, `web/src/ui/icons/brand.svg`, `web/src/ui/icons/brand-icons.json`, `scripts/brand-kit.mjs`, `scripts/brand-icons.test.mjs`, `brand/`, `deploy/`, `extension/`, `fastlane/`, `mobile/` generated icon assets.
- **Navigation, Shell, App & Tests:** `web/src/app/App.tsx`, `web/src/app/AuthScreen.tsx`, `web/src/app/UpdateBanner.tsx`, `web/src/app/AboutSection.tsx`, `web/src/app/WelcomeDialog.tsx`, `web/src/app/InstanceBrand.tsx`, `web/src/app/pageFocus.tsx`, `web/src/app/Shell.tsx`, `web/src/app/Sidebar.tsx`, `web/src/app/sidebarDestinations.tsx`, `web/src/app/AppearanceSection.tsx`, `web/src/app/PreferencesPanels.tsx`, `web/src/app/settingsSections.ts`, `web/src/app/router.ts`, `web/src/app/screens.ts`, `web/src/lib/appearance.ts`, `web/src/lib/views.ts`, `web/src/lib/shortcuts.ts`, `web/src/generated/screen-ids.json`, `docs/keyboard.md`, and updated frontend unit test suites (`aboutShell.test.tsx`, `welcomeDialog.test.tsx`, `features.test.tsx`, `pageFocus.test.tsx`, `settingsSections.test.tsx`, `sidebar.test.tsx`, `sidebarBrandLine.test.tsx`, `themeChoice.test.tsx`, `accentDerive.test.ts`, `appearance.test.ts`, `appearanceBoot.test.ts`, `themes.test.ts`, `contrast.test.ts`, `lint.test.ts`).

---

## 12. Tests Executed

1. `npm run typecheck` (`tsc --noEmit && tsc --noEmit -p tsconfig.sw.json`) in `web/`
2. `npx eslint --max-warnings 0 src` and `npx knip` in `web/`
3. `npm run build` (standard Go-embeddable production build) and `VITE_KHEYAL_PREVIEW=1 npm run build` (static preview build) in `web/`
4. `node scripts/bundle-budget.mjs`
5. `node scripts/brand-icons.test.mjs`
6. Targeted + core Vitest run (28 files, including `$env:REQUIRE_BUILT = '1'` for `serviceWorker.test.ts` & `workbench.test.ts`): token/contrast/lint/derive/theme/appearance/branding/navigation/shortcuts/settings/HomeView/Sidebar/budget/demo/i18n
7. `npm run docs:check` in `web/`
8. `node scripts/i18n-check.mjs`

---

## 13. Test Results

- **TypeScript (`npm run typecheck`):** Passed (`0` errors across app & service worker tsconfigs).
- **ESLint (`eslint --max-warnings 0 src`):** Passed (`0` errors, `0` warnings across all `web/src`).
- **Knip (`npx knip`):** Passed (`0` issues; note `npm run knip` fails via `spawnSync('knip')` on Windows due to upstream `web/scripts/knip.mjs` lacking `.cmd` shell spawn).
- **Production Build (`npm run build`):** Passed (`1536` modules, SW built cleanly, `366` precached assets).
- **Bundle Budget (`node scripts/bundle-budget.mjs`):** Passed — `entry chunk: 356.8 KB gzip` (budget `360 KB`), `entry + 8 static imports: 623.1 KB gzip` (budget `712 KB`).
- **Brand Icon Suite (`node scripts/brand-icons.test.mjs`):** `16 / 16` passed.
- **Core & Phase 1 Vitest Suite (29 test files):** **`29 / 29` files passed (`563 / 563` tests passed, `0` failed, `0` skipped)** including `contrast.test.ts` (`51`), `lint.test.ts`, `theme.test.ts` (`13`), `resolve.test.ts` (`6`), `accentDerive.test.ts` (`33`), `chartRamp.test.ts` (`57`), `themes.test.ts` (`6`), `derive.test.ts` (`10`), `vscode.test.ts` (`9`), `catalogue.test.ts` (`63`), `appearance.test.ts` (`31`), `appearanceBoot.test.ts` (`16`), `themeChoice.test.tsx` (`6`), `aboutShell.test.tsx` (`4`), `welcomeDialog.test.tsx` (`10`), `sidebarBrandLine.test.tsx` (`5`), `pageFocus.test.tsx` (`7`), `settingsSections.test.tsx`, `screens.test.ts` (`3`), `features.test.tsx` (`16`), `shortcuts.test.ts` (`20`), `fewerDestinations.test.ts` (`9`), `homeView.test.tsx` (`2`), `sidebar.test.tsx` (`62`), `budget.test.tsx` (`4`), `demo.test.tsx` (`15`), `i18n.test.ts` (`30`), `serviceWorker.test.ts` (`6`), and `workbench.test.ts` (`2`).

---

## 14. Known Issues

- **`npm run lint` Windows Spawn Issue:** `web/scripts/knip.mjs` invokes `spawnSync('knip', ...)` without `shell: process.platform === 'win32'`, causing `ENOENT` via `npm run knip` on Windows; running `npx knip` directly passes with `0` findings.
- **`docs/home.md` & Pre-existing Phase 0 `docs:check` Warnings:** `npm run docs:check` exits `1` on 3 items (`docs/home.md` expects a real screenshot image right below `# Home` because it is in `section: Guides`; `docs/LICENSING_AND_ATTRIBUTION.md` and `docs/PROJECT_AUDIT.md` contain pre-existing Phase 0 links).
- **Community i18n Catalogs (`i18n-check.mjs`):** Community catalogs (`ar`, `cs`, `ja`, `ru`) remain `99.4%` (`7601/7648`, above the `90%` community threshold) and list newly branded strings (`About Kheyal`, `Capture a task or thought`, etc.) as missing until translators update them, alongside Windows path extraction noise when running `scripts/i18n-check.mjs` on Windows.
- **Vercel / GitHub CLI Absence & Sandbox Git Write Lock:** Neither `gh` nor `vercel` CLI is installed locally, and `.git/index.lock` cannot be written inside the sandbox; `vercel.json` and `VITE_KHEYAL_PREVIEW=1` static mode are ready to push and deploy once approved.

---

## 15. Deferred Work

- **Phase 2 (Core Productivity UI):** Dedicated visual polish and editorial refinement of Inbox processing, Task detail/rows, Projects overview/cards, and rich Notes workspace (`NoteEditor` / `NotesPage`).
- **Phase 3 (Planning & Focus):** Deeper UI polish for Upcoming, Calendar day/week/month grids, Focus timer environment, and Habits visualization.
- **Guides Screenshot & Translations:** Capturing desktop/mobile 1280px & 390px light/dark screenshots (`make shots`) to attach to `docs/home.md`, and adding Bengali (`bn`) UI localization catalog (`web/src/locales/`).

---

## 16. Backend and Data-Layer Preservation Confirmation

- **Confirmed (`git diff --name-only cmd/ internal/` empty):** Zero Go server files (`cmd/`, `internal/`), zero SQLite migrations or schemas, zero Dexie schemas (`web/src/lib/db.ts`), zero op-log schemas (`internal/sync/ops.go`), zero synchronization engine (`web/src/lib/sync.ts`), and zero E2EE cryptography modules were altered.
- **Preserved Features:** All existing routes, shortcuts, Sync, E2EE, OAuth/MCP/Webhooks/CalDAV integrations (still reachable via `/settings/integrations`), Offline IndexedDB storage, and JSON/Markdown export/import remain intact.
