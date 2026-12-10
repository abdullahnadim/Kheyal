---
title: Project Origin and Attribution
summary: "Product identity, upstream OpenTodo origin, AGPL-3.0 compliance, third-party components, and authorship boundaries for Kheyal."
audience: developer
section: Internals
specs: []
screens: []
order: 102
---
# Kheyal — Project Origin and Attribution

> **Distinction between Product Identity and Code Authorship:**  
> **Kheyal (খেয়াল)** is an independently branded personal productivity application, product identity, and ongoing development project maintained at `https://github.com/abdullahnadim/Kheyal`. It was derived from the **OpenTodo** open-source project (`https://github.com/OpenTodoApp/OpenTodo`), and does not claim sole original authorship over inherited upstream source code, third-party libraries, or inherited design/architecture modules.

---

## 1. Product Ownership and Brand Identity

- **Product Name:** **Kheyal (খেয়াল)**
- **Tagline:** *"A little more mindful, every day."*
- **Maintainer / Repository Owner:** `@abdullahnadim` (`https://github.com/abdullahnadim/Kheyal`)
- **Product Scope:** A calm, local-first productivity workspace combining tasks, projects, notes, daily planning, habits, and focus tracking with minimal operational overhead.

---

## 2. Original Upstream Project and Repository Relationship

- **Upstream Repository:** [`OpenTodoApp/OpenTodo`](https://github.com/OpenTodoApp/OpenTodo)
- **Upstream Baseline Version:** `v1.17.2`
- **Upstream Primary Creator & Contributors:** `@pixari` (Raffaele Pizzari) and OpenTodo contributors
- **Upstream License:** GNU Affero General Public License v3.0 (`AGPL-3.0-only`)
- **Relationship:** Kheyal originated as a derivative fork (`origin` initially `abdullahnadim/OpenTodo`, later pointed to `https://github.com/abdullahnadim/Kheyal.git` with `upstream` preserved as `https://github.com/OpenTodoApp/OpenTodo`).

---

## 3. Development History Summary

| Stage | Summary | Evidence / Artifact |
| --- | --- | --- |
| **Upstream Base (`v1.17.2`)** | Mature Go + SQLite backend, append-only op-log sync, React 19 PWA, Dexie IndexedDB, Yjs rich notes, E2EE, CalDAV, MCP/AI connectors, multi-platform assets. | [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) |
| **Phase 0 / Phase 0.1** | Full codebase audit, AGPL-3.0 licensing verification, infrastructure cost analysis, architecture evaluation (retaining hybrid local-first Go + SQLite + React/Dexie architecture). | [ARCHITECTURE_DECISION.md](./ARCHITECTURE_DECISION.md), [PHASE_0_1_READINESS_REPORT.md](./PHASE_0_1_READINESS_REPORT.md) |
| **Phase 1 (Kheyal Foundation)** | New geometric brand mark, Deep Sage & warm alabaster OKLCH color system, Bengali font stack, primary sidebar reorganization, calm `HomeView`, static Vercel preview support (`VITE_KHEYAL_PREVIEW=1`), and branding cleanup. | [PHASE_1_IMPLEMENTATION_REPORT.md](./PHASE_1_IMPLEMENTATION_REPORT.md) |
| **Repository Independence Prep** | Kheyal root [README.md](../README.md), `.github/` project ownership and issue template updates, attribution documentation, and clean-history migration plan (awaiting owner approval). | [REPOSITORY_INDEPENDENCE_REPORT.md](./REPOSITORY_INDEPENDENCE_REPORT.md) |

---

## 4. Inherited vs. Independently Developed Components

### Inherited Core Architecture (OpenTodo Derived — Preserved)
- **Backend (`cmd/`, `internal/`):** Go 1.27 server, SQLite storage, migrations, append-only sync (`internal/sync`), REST API (`internal/httpapi`), authentication/MFA/OIDC/WebAuthn (`internal/auth`), CalDAV, webhooks, E2EE (`internal/e2ee`), backup/restore, and MCP agent tools.
- **Client Sync, Data & Infrastructure (`web/src/lib/`):** Dexie IndexedDB schema (`db.ts`), field-level op mutator (`ops.ts`), sync engine (`sync.ts`), Yjs rich-text engine (`richtext/`), i18n message catalogs (`web/src/locales/`), and base UI primitives (`web/src/ui/`).
- **Platform Wrappers & Templates (`mobile/`, `extension/`, `deploy/`, `scripts/`):** Native Android/iOS bridges, browser extension, deployment blueprints, and build/verification scripts.

### Kheyal Original & Modified Contributions
- **Brand Identity & Vector Assets:** Original geometric horizon/arch/ring symbol ([brand.svg](../web/src/ui/icons/brand.svg)), Kheyal PWA titles/metadata, generated icon pipeline outputs, and Kheyal [README.md](../README.md).
- **Design System Calibration:** Warm alabaster (`#F5F4EF`), deep forest-charcoal (`#191E1C`), calibrated WCAG AA Deep Sage tokens (`#4D6C5F` / `#89A99A`) in [index.css](../web/src/index.css), synchronized derived accent/theme vectors, and system Bengali font support (`:lang(bn)`).
- **Product UI & Preview Mode:** [HomeView.tsx](../web/src/app/HomeView.tsx), Home route/shortcut integration, primary sidebar grouping (`Main`, `Organize`, `Personal`), Settings `Data`/`Integrations` ordering, static preview boot path (`VITE_KHEYAL_PREVIEW=1` in [App.tsx](../web/src/app/App.tsx)), and [vercel.json](../vercel.json).
- **Project Architecture & Governance Docs:** Phase 0/0.1/1 engineering documentation under `docs/`.

---

## 5. Open-Source License & Legal Obligations (`AGPL-3.0-only`)

Kheyal remains governed by **[AGPL-3.0-only](../LICENSE)** (`GNU Affero General Public License, Version 3, 19 November 2007`):

1. **Preserve Notices:** Keep [LICENSE](../LICENSE), copyright notices, [web/src/lib/theme/builtin/CREDITS.md](../web/src/lib/theme/builtin/CREDITS.md), and attribution notices intact across source, built bundles (`CREDITS-*.md`), and about screens.
2. **Modification Notices (AGPL Section 5(a)):** Prominent notices of changes are maintained in `docs/PHASE_1_IMPLEMENTATION_REPORT.md`, [REPOSITORY_INDEPENDENCE_REPORT.md](./REPOSITORY_INDEPENDENCE_REPORT.md), and commit history.
3. **Complete Corresponding Source (AGPL Section 5 & Section 13):** Anyone receiving distributed binaries or interacting remotely with a modified Kheyal server over a computer network must be offered the complete corresponding source code under `AGPL-3.0-only` (linked in-app via Settings → About → GitHub).

*(Detailed legal dependency inventory and risk notes appear in [LICENSING_AND_ATTRIBUTION.md](./LICENSING_AND_ATTRIBUTION.md).)*

---

## 6. Third-Party Components

Key open-source third-party components inherited and retained:
- **Frontend (`web/package.json`):** React (`MIT`), Vite (`MIT`), Tailwind CSS (`MIT`), Dexie (`Apache-2.0`), Lucide icons (`ISC`), Yjs (`MIT`), TipTap/ProseMirror (`MIT`), Inter font (`OFL-1.1`).
- **Built-in Theme Palettes (`web/src/lib/theme/builtin/CREDITS.md`):** Solarized, Nord, Dracula, Gruvbox, One Dark/Light, Catppuccin, Rosé Pine, Tokyo Night (`MIT` / attributed in `CREDITS.md`).
- **Backend (`go.mod`):** Go standard/ecosystem dependencies documented in [LICENSING_AND_ATTRIBUTION.md](./LICENSING_AND_ATTRIBUTION.md).
