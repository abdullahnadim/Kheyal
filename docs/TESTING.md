---
title: Testing and Quality Baseline
summary: "Verified test, lint, build, E2E, and CI commands plus root-cause analysis of the 12,446-test Windows baseline."
audience: developer
section: Internals
specs: []
screens: []
order: 99
---
# Testing and Quality Baseline (Phase 0.1)

## 1. Command Reference

### 1.1 Frontend (`web/`)

| Check | Command | Notes |
| --- | --- | --- |
| Type check | `npm run typecheck` | Runs `npm run help` -> `tsc --noEmit` + `tsc --noEmit -p tsconfig.sw.json`. |
| ESLint | `npx eslint --max-warnings 0 src` | Enforces React hooks, layering, token/UI lints, and `no-fixed-wait`. |
| Dead code / exports | `npm run knip` | Runs `scripts/knip.mjs`. *(Broken natively on Windows PowerShell due to `spawnSync('knip')` without `.cmd`; run `npx knip --no-progress` directly.)* |
| Unit & UI tests | `npm test` (`vitest run`) | Runs `1,054` test files (`src/**/*.test.{ts,tsx}`, `scripts/**/*.test.mjs`), excluding `*.perf.test.*` and `*.contract.test.ts`. |
| Performance tests | `npm run test:perf` | Runs `vitest.perf.config.ts` (2,000-row UI scale tests). |
| Contract tests | `npm run test:contract` | Runs sync client against compiled Go server binary (`bin/opentodo`). |
| Production build | `npm run build` | Builds into `internal/web/dist/`, writes `app-manifest.json`, gzip-compresses assets. |
| Bundle budget | `node ../scripts/bundle-budget.mjs` | Checks `entryGzipKB <= 360` and `initialGzipKB <= 712`. |
| Docs validation | `npm run docs:check` | Validates front matter, headings, links, and CSS token extraction. |

### 1.2 Backend, Integration & E2E (Requires Go `1.27+`, POSIX `make`, Playwright)

| Check | Command | Purpose |
| --- | --- | --- |
| Full CI suite | `make check` | Runs `lint`, `web-lint`, `staticcheck`, `deadcode`, `modernize`, `test`, `fmt-check`, `ui-lint`, `i18n-check`, `docs-check`, `templates-check`, `openspec-validate`, `deploy-check`, `repo-check`. |
| Go unit/integration tests | `go test ./...` | Runs 956 `*_test.go` files across `internal/` and `cmd/` (requires `web` built once for `internal/web` embed). |
| Build verification | `go build ./cmd/opentodo` | Compiles combined server + embedded web app binary. |
| Browser E2E & layout | `make layout-check`, `make safe-area-check`, `scripts/e2e.sh` | Chromium/WebKit end-to-end tests against throwaway Go server. |
| Accessibility & UX audit | `make ui-check`, `make ux-audit` | Storybook visual/a11y (`axe-core`) and multi-width (`360/768/1280 px`) interface budget checks. |

### 1.3 CI Workflows (`.github/workflows/`)

- [ci.yml](../.github/workflows/ci.yml): Path-filtered fast tier on PRs (`changes`, web, server, container image, small packages) and full tier on `merge_group` / release tags / `nightly.yml` (including race detector, upgrade fixtures, Playwright layout/a11y).
- [security.yml](../.github/workflows/security.yml), [perf.yml](../.github/workflows/perf.yml), [ux-audit.yml](../.github/workflows/ux-audit.yml), [ui-baselines.yml](../.github/workflows/ui-baselines.yml).

## 2. Reinvestigation of the `12,446`-Test Vitest Baseline (`2026-12-09`)

Executing `npm test` (`vitest run`) on Windows (`node v26.5.0`, `npm 11.17.0`) produced:

- **Files:** `1,018 passed | 35 failed | 1 skipped` (`1,054` total)
- **Tests:** `12,392 passed | 50 failed | 4 skipped` (`12,446` total), duration `563.74s`

### 2.1 Root-Cause Classification (Verified by Direct Log & File Inspection)

Every one of the `50` failed tests (`54` failure blocks including `6` module-level suite CSS parse throws) falls into **four reproducible Windows-specific or full-suite-load categories** — **zero** failures indicate broken Kheyal/OpenTodo product logic:

| Category | Count (Failure Blocks) | Verified Root Cause & Evidence | Reproducible on Linux CI? |
| --- | --- | --- | --- |
| **1. Windows CRLF (`\r\n`) in `index.css`, `.md`, `.json` fixtures** | **34 blocks** | Default Windows `git clone` checked out files with CRLF. CSS parsers in `scripts/tokens.mjs` / `lint.test.ts` / `pressed.test.ts` / `density.test.tsx` / `rowGrid.test.tsx` / `taskRow.test.tsx` / `fullTitles.test.tsx` / `pageTransition.test.ts` / `touchKeyboardHints.test.tsx` / `floatingSurfaces.test.ts` / `derive.test.ts` / `nativeRoles.test.ts`, plus `filter.test.ts` (` ```filter\n `) and JSON golden comparisons (`templates.test.ts`, `template.test.ts`, `vocab.test.ts`, `vocabExport.test.ts`, `builder.test.ts`, `docs/lib.test.mjs` `favicon.svg` hash) assume LF (`\n`). | **No** (Linux uses LF). |
| **2. Windows Path Separators (`\`) & `URL.pathname` (`%20` / `C:\C:\`)** | **17 blocks** | `src/layering.test.ts` (`new URL('..', import.meta.url).pathname` yields `/C:/...%20...`, 7 tests failed); `scripts/docs/lib.test.mjs` & `src/phone/panes.test.ts` (`C:\C:\...`); `scripts/docs/check.test.mjs`, `src/lib/plainHttp.test.ts`, `src/lib/a11y/dragAlternatives.test.ts`, `src/app/connections/connections.test.tsx`, `src/app/notes-graph/notesGraph.test.tsx` (expect `/` instead of `\`). | **No** (Linux uses `/`). |
| **3. Windows `.cmd` Binary Invocation** | **1 block** | `scripts/openapi-client.test.mjs` calls `execFileSync(join(web, 'node_modules/.bin/tsc'), ...)` without `.cmd` on `win32`. | **No** (Linux uses `tsc`). |
| **4. Parallel Worker CPU Contention Timeouts** | **2 blocks** | `src/app/assistantRamble.test.tsx` (timed out at 10s `waitFor`) and `src/app/sidebarNewProject.test.tsx` (timed out at 30s). **Verified by isolated re-run (`npx vitest run`):** both **PASSED 100%** (`assistantRamble.test.tsx` `10/10` in `1,329 ms`; `sidebarNewProject.test.tsx` `5/5`). | **Unlikely** on dedicated runners; avoidable with targeted runs or fewer workers. |

### 2.2 Remaining Baseline Warnings & Unverified Suites

- **Non-fatal Vitest warnings:** React 19 `act(...)` warnings and `Accessing element.ref was removed in React 19` in several component tests; Node `ExperimentalWarning: localStorage is not available...`.
- **Unverified Locally (Missing Go / Playwright):** `go test ./...`, `npm run test:contract`, `npm run test:perf`, `make ui-check`, `make e2e`, and `make ux-audit`.
- **Reliable Reference Baseline:** Upstream **GitHub Actions Linux runners** (`.github/workflows/ci.yml` on `ubuntu-latest`) serve as the authoritative clean LF/POSIX baseline. Phase 1 will also enable CI on your fork and resolve the Windows CRLF/path helpers so Windows developers get a green local `npm test`.
