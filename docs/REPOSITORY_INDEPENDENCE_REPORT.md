---
title: Repository Independence Report
summary: "Branding classification audit, README overhaul, GitHub identity guide, AGPL-3.0 compliance review, Git history analysis, and orphan-history migration plan awaiting approval."
audience: developer
section: Internals
specs: []
screens: []
order: 103
---
# Kheyal — Project Independence & Repository Identity Report

**Date:** `2026-12-11`  
**Repository:** `https://github.com/abdullahnadim/Kheyal`  
**Upstream Reference:** `https://github.com/OpenTodoApp/OpenTodo` (`v1.17.2`, `AGPL-3.0-only`)  
**Migration Status:** **STOPPED BEFORE GIT HISTORY REWRITE** — awaits explicit owner approval.

---

## 1. Repository Branding Audit & Classification

A full repository search across `README.md`, `.github/`, `web/`, `brand/`, `cmd/`, `internal/`, `deploy/`, `extension/`, `fastlane/`, and `docs/` classified `OpenTodo` / `open-todo.app` / `pixari` references into four strict categories (no blind global replacement performed):

| Category | Audited References | Decision |
| --- | --- | --- |
| **1. User-facing branding replaced / updated** | Root `README.md`; `.github/CODEOWNERS`, `.github/FUNDING.yml`, `.github/ISSUE_TEMPLATE/{config,bug_report,feature_request,translation}.yml`; `CONTRIBUTING.md` heading; `FirstRun.tsx` (`Installed, Kheyal...`), `BrandingPanel.tsx` placeholder (`Kheyal`), `CaptureSettings.tsx` / `settingsCopy.ts` (`Add to Kheyal`); earlier Phase 1 updates in `App.tsx`, `AuthScreen.tsx`, `UpdateBanner.tsx`, `AboutSection.tsx`, `WelcomeDialog.tsx` (`REPO_URL`, `ISSUES_URL`), `index.html`, `t.html`, `vite.config.ts`, `brand.svg`, and generated icons. | **Updated** cleanly with tests re-verified. |
| **2. Required legal attribution preserved** | `LICENSE` (`AGPL-3.0-only`), `web/src/lib/theme/builtin/CREDITS.md`, `WelcomeDialog.tsx` AGPL-3.0 / OpenTodo derivation text, `README.md` OpenTodo acknowledgment, `docs/LICENSING_AND_ATTRIBUTION.md`, and `docs/PROJECT_ORIGIN_AND_ATTRIBUTION.md`. | **Preserved** verbatim/cleanly. |
| **3. Historical & specification docs retained** | `CHANGELOG.md`, `changelog.d/`, `openspec/`, `docs/PROJECT_AUDIT.md`, `docs/ENVIRONMENT_SETUP.md`, and upstream reference guides under `docs/` (`open-todo.app` upstream documentation & historical context). | **Retained** as historical record. |
| **4. Technical identifiers & test-locked strings left untouched** | Go binary/packages (`cmd/opentodo/`, `go.mod`, `Makefile`, `Dockerfile`, `OPENTODO_*` env vars); IndexedDB / localStorage keys (`opentodo.user`, `opentodo.branding`); recovery key header `'OpenTodo recovery key'` (`EncryptionPanel.tsx`, asserted by `shellBridge.fixture.test.ts`); OpenTodo JSON importer (`ImportScreen.tsx` / `Import`); built-in theme IDs `opentodo-light` / `opentodo-dark`; `brand/svg/wordmark.svg` & `brand/README.md` (`brand-icons.test.mjs` asserts the wordmark path); `AboutSection.tsx` external `WEBSITE_URL` / `DOCS_URL` (`open-todo.app` tested by `aboutShell.test.tsx`); downstream packaging manifests (`deploy/`, `extension/`, `mobile/ios/OpenTodo/`, `mobile/android/app/src/main/java/app/opentodo/`). | **Untouched** without separate scoped changes. |

---

## 2. README Changes

Replaced root [README.md](../README.md) with a dedicated **Kheyal (খেয়াল)** project README containing:

- Kheyal geometric logo mark (`brand/svg/mark-colour.svg`), **KHEYAL — খেয়াল** title, tagline (*"A little more mindful, every day."*), and `AGPL-3.0-only` license badge.
- Clear AGPL-3.0 origin statement: *"Kheyal is an independently branded productivity application developed from the OpenTodo open-source project under AGPL-3.0-only."*
- Accurate feature summary, Go + React PWA + SQLite + IndexedDB stack overview, architecture diagram, `docs/stability.md` link, genuine source/Docker/binary install instructions, `VITE_KHEYAL_PREVIEW=1` Vercel preview note, verified test/build commands, roadmap links, contributing links (`abdullahnadim/Kheyal/issues`), and explicit upstream acknowledgment of OpenTodoApp/OpenTodo & `@pixari`.
- No invented live deployment URLs, CI status badges, binary download releases, or app store badges. Genuine Phase 2 UI screenshots are noted as upcoming.

---

## 3. GitHub Project Identity Recommendations

Suggested repository metadata settings in GitHub (`https://github.com/abdullahnadim/Kheyal/settings`):

- **Description:** `Kheyal (খেয়াল) — A thoughtful, local-first productivity app for tasks, notes, planning, and focus.`
- **Website URL:** Your live Vercel URL once connected via [vercel.json](../vercel.json) (leave unset until deployment finishes).
- **Topics:** `productivity`, `task-manager`, `notes`, `local-first`, `offline-first`, `react`, `typescript`, `go`, `sqlite`, `pwa`, `self-hosted`, `bengali`, `agpl-3-0`
- **Social Preview Image:** Upload existing generated `brand/png/github-social-preview-1280x640.png` (Settings → General → Social preview), or replace after a custom Kheyal lockup PNG is created in Phase 2.
- **Release Naming:** Tag Kheyal releases independently starting from `v0.1.0-kheyal` or `v1.0.0` (recording base OpenTodo `v1.17.2` in release notes).
- **Templates & Ownership Applied in Repo:** `.github/CODEOWNERS` (`@abdullahnadim`), `.github/FUNDING.yml` (unset upstream sponsor prompt), and `.github/ISSUE_TEMPLATE/*` (Kheyal issue links & `SECURITY.md` pointer).

---

## 4. Git History & GitHub Fork-Network Analysis

### Live GitHub API Verification (`abdullahnadim/Kheyal`)
Inspected live at `https://api.github.com/repos/abdullahnadim/Kheyal` (`2026-12-11`):

- **`fork`:** `false` (`parent: null`, `source: null`, `network_count: 0`)
- **`visibility`:** `public` (`private: false`)
- **`forks_count`:** `0` child forks
- **`size`:** `0` KB cached on GitHub right after creation/push (`327.32 MiB` local Git pack, well under GitHub's `1 GB` detachment limit)
- **`created_at` / `pushed_at`:** `2026-12-10T19:07:23Z` / `2026-12-10T20:24:45Z`
- **`open_issues_count`:** `4` reported in repository metadata, with `0` issues/PRs returned from `/issues?state=all`

**Finding:** Because `abdullahnadim/Kheyal` was created directly as a fresh repository rather than via GitHub's Fork action, GitHub **does not** identify it as a fork of `OpenTodoApp/OpenTodo`. GitHub's **Settings → General → Danger Zone → "Leave fork network"** option applies only to repositories with `fork: true` and is **not needed**. (Had it been a fork, it meets all three eligibility checks: `public`, `< 1 GB`, `0` child forks; per GitHub Docs, leaving a fork network permanently deletes issues, PRs, wikis, stars, watchers, comments, and child forks while preserving Git commits.) Running a clean orphan history migration preserves your exact `abdullahnadim/Kheyal` URL, `README.md`, source files, issues, and settings.

### Local Git State
- **Current Branch & Tracking:** `main` tracking `origin/main` (`https://github.com/abdullahnadim/Kheyal.git`).
- **Remotes:**
  - `origin`: `https://github.com/abdullahnadim/Kheyal.git`
  - `upstream`: `https://github.com/OpenTodoApp/OpenTodo`
- **Current `HEAD`:** `e5f27b770` (*"feat(phase-1): Kheyal identity, Deep Sage design system, Home view, and Vercel preview"*).
- **Commit Depth:** `1,946` first-parent commits (`4,347` reachable commits total; `327.32 MiB` packfile); `0` Git tags in this clone.
- **Relationship:** `e5f27b770` sits immediately atop upstream commit `4a846434b`. Why GitHub still displays OpenTodo commits and contributors is purely because that full `4,347`-commit DAG was pushed onto `main`.

### Comparison: Option A vs. Option B

| Dimension | Option A — Preserve Full History | Option B — Clean Orphan History (Recommended for New Product Repo) |
| --- | --- | --- |
| **GitHub Repo UI** | Displays all `4,347` OpenTodo commits and historical upstream contributors alongside Kheyal commits. | Starts cleanly with 1 initial Kheyal snapshot commit (plus upcoming Phase 1/repo-independence work) owned by `@abdullahnadim`. |
| **Clone / Push Speed** | ~`327 MiB` history pack (`HTTP 408` timeouts seen when pushing full history). | Small, fast single-commit snapshot push. |
| **Upstream Attribution** | Visible in Git log + docs. | Preserved legally & transparently via [LICENSE](../LICENSE), [PROJECT_ORIGIN_AND_ATTRIBUTION.md](./PROJECT_ORIGIN_AND_ATTRIBUTION.md), [LICENSING_AND_ATTRIBUTION.md](./LICENSING_AND_ATTRIBUTION.md), [README.md](../README.md), and `CREDITS.md`. |
| **Risk** | None to Git refs. | Rewrites `main` commit SHA; requires `git push --force-with-lease` on `origin/main` and backing up old `main` first. |

---

## 5. Open-Source Compliance Verification (`AGPL-3.0-only`)

- **License Retained:** [LICENSE](../LICENSE) remains unmodified (`AGPL-3.0-only`).
- **Copyright & Third-Party Credits Retained:** All source copyright headers and `web/src/lib/theme/builtin/CREDITS.md` (included in compiled `dist/assets/CREDITS-*.md`) stay intact.
- **Origin & Authorship Accuracy:** Created [PROJECT_ORIGIN_AND_ATTRIBUTION.md](./PROJECT_ORIGIN_AND_ATTRIBUTION.md) explicitly distinguishing Kheyal's brand identity from inherited OpenTodo source authorship.
- **Network Interaction Compliance (AGPL Section 13):** Settings → About → GitHub (`REPO_URL`) points directly to `https://github.com/abdullahnadim/Kheyal`, ensuring anyone interacting over a network can access the corresponding source code. *(Note: Deploying a static `vite build` on Vercel makes the complete frontend & backend repository available under `AGPL-3.0-only` via GitHub.)*

---

## 6. Backup and Recovery Plan (Before Rewriting History)

Before creating an orphan branch or rewriting `main`, preserve the entire existing history (`e5f27b770` + `4,346` inherited commits) in **both** a local backup branch and a tag (and keep `upstream` configured):

```powershell
# 1. Commit current documentation & README updates cleanly on existing main first
git add -A
git commit -m "docs: establish Kheyal README, GitHub metadata, and origin attribution"

# 2. Preserve full pre-migration history locally as backup branch & tag
git branch backup/opentodo-upstream-history main
git tag backup/pre-orphan-e5f27b770 main
```

**Recovery if anything goes wrong:**
```powershell
git checkout main
git reset --hard backup/opentodo-upstream-history
```

---

## 7. Revised Clean History Execution Order (Not Yet Executed)

Since `abdullahnadim/Kheyal` is already a standalone repository (`fork: false`), only the local-backup + orphan-history migration on `main` is required once **explicitly approved by the owner**:

```powershell
# Step 1: Commit pending README/.github/docs updates onto existing main
git add -A
git commit -m "docs: establish Kheyal README, GitHub metadata, and origin attribution"

# Step 2: Create local-only backup branch and tag BEFORE touching history (never pushed)
git branch backup/opentodo-upstream-history main
git tag backup/pre-orphan-e5f27b770 main
git rev-list --count backup/opentodo-upstream-history

# Step 3: Create an orphan branch with the exact verified working tree + AGPL-3.0 attribution
git checkout --orphan kheyal-clean-main
git add -A
git commit -m "feat(kheyal): initial Kheyal repository snapshot (derived from OpenTodo v1.17.2 under AGPL-3.0)"

# Step 4: Verify zero tree difference against backed-up main
git diff main --stat

# Step 5: Replace local main (backup/* stays purely local) and push ONLY main with lease
git branch -M kheyal-clean-main main
git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 push --force-with-lease -u origin main
```

---

## 8. Risks and Consequences

- **Consequence on GitHub (`abdullahnadim/Kheyal`):** Replacing `main` with an orphan commit rewrites the commit graph on GitHub to a single initial snapshot commit. Anyone who already forked or cloned `abdullahnadim/Kheyal` before this rewrite will need `git fetch origin && git reset --hard origin/main` (unlikely impact for a brand-new repo with no forks).
- **Existing Branches & Tags:** Only `main` currently exists (`0` upstream tags in clone). Pushing without pushing `backup/*` keeps GitHub's history clean while preserving full recovery locally in `backup/opentodo-upstream-history`.
- **i18n Catalog Note:** Updating strings in `FirstRun.tsx` and `CaptureSettings.tsx` / `settingsCopy.ts` leaves the community catalogs (`ar`, `cs`, `ja`, `ru`) above `99%` (> `90%` threshold), verified by `web/src/lib/i18n/i18n.test.ts` on shipped locales.

---

## 9. Files Created and Modified in This Task

- **Modified:** `README.md`, `.github/CODEOWNERS`, `.github/FUNDING.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `.github/ISSUE_TEMPLATE/feature_request.yml`, `.github/ISSUE_TEMPLATE/translation.yml`, `CONTRIBUTING.md`, `web/src/app/FirstRun.tsx`, `web/src/app/BrandingPanel.tsx`, `web/src/app/CaptureSettings.tsx`, `web/src/lib/settingsCopy.ts`.
- **Created:** `docs/PROJECT_ORIGIN_AND_ATTRIBUTION.md`, `docs/REPOSITORY_INDEPENDENCE_REPORT.md`.

---

## 10. Validation Results

- **README Local Links:** `26 / 26` relative markdown/image links verified present on disk (`0` missing).
- **TypeScript (`cd web; npm run typecheck`):** Passed (`0` errors).
- **ESLint (`cd web; npx eslint --max-warnings 0 src`):** Passed (`0` errors, `0` warnings).
- **Targeted Vitest Suites (`11` files):** **`11 / 11` files passed (`217 / 217` tests)** (`themes.test.ts`, `contrast.test.ts`, `appearance.test.ts`, `brandingSettings.test.tsx`, `homeView.test.tsx`, `welcomeDialog.test.tsx`, `aboutShell.test.tsx`, `settingsCopy.test.ts`, `demo.test.tsx`, `lint.test.ts`, `sidebar.test.tsx`).
- **Production Build (`cd web; npm run build`):** Passed (`366` precached SW entries).
- **Bundle Budget (`node scripts/bundle-budget.mjs`):** Passed (`entry chunk: 356.8 KB gzip` / `360 KB`; `entry + 8 static imports: 623.1 KB gzip` / `712 KB`).
- **Brand Icons (`node scripts/brand-icons.test.mjs`):** `16 / 16` passed.
- **Backend / Database Preservation (`git diff --name-only cmd/ internal/`):** Empty (`0` backend/SQLite/sync/encryption changes).

---

## 11. Exact Approval Required Before Final Git Operation

No Git history rewrite, branch deletion, or force-push has been run. To execute Section 7 cleanly, reply approving:

> **Approve clean history migration:** Commit current updates, create local `backup/opentodo-upstream-history`, replace `main` with a clean orphan snapshot commit (identical working tree + AGPL-3.0 attribution intact), and run `git push --force-with-lease -u origin main` to `https://github.com/abdullahnadim/Kheyal.git`.
