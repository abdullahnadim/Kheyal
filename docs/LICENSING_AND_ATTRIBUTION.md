---
title: Licensing and Attribution
summary: "Verified AGPL-3.0-only obligations, copyright notices, third-party licenses, and legal vs technical review items."
audience: developer
section: Internals
specs: []
screens: []
order: 92
---
# Licensing and Attribution (Phase 0.1)

## 1. Upstream Repository License & Provenance

- **Upstream Project:** OpenTodo (`https://github.com/OpenTodoApp/OpenTodo`), maintained by Raffaele Pizzari (`pixari`) and contributors.
- **Fork Source:** `https://github.com/abdullahnadim/OpenTodo`.
- **Root License File:** [LICENSE](../LICENSE) — **GNU Affero General Public License, Version 3 (AGPL-3.0-only)** (`19 November 2007`), explicitly cited in [README.md](../README.md#L229-L231), [Dockerfile](../Dockerfile#L90) (`org.opencontainers.image.licenses="AGPL-3.0-only"`), and [obsidian/package.json](../obsidian/package.json#L5).
- **Preservation Rule:** [LICENSE](../LICENSE), [web/src/assets/fonts/OFL.txt](../web/src/assets/fonts/OFL.txt), and [web/src/ui/icons/LICENSE-lucide.txt](../web/src/ui/icons/LICENSE-lucide.txt) **must remain intact** in the repository and distributions.

## 2. Technical Compliance Requirements (AGPL-3.0-only)

Because Kheyal is a derivative work ("modified version" / "work based on the Program") of OpenTodo, AGPL-3.0-only imposes the following mandatory technical obligations:

1. **Keep License & Notices Intact (Sections 4 & 5b):**
   - Retain [LICENSE](../LICENSE) verbatim and preserve all upstream copyright, warranty-disclaimer, and attribution notices in unmodified and modified files.
2. **Prominent Modification Notices (Section 5a):**
   - Modified files and releases must carry prominent notices stating that they were modified and giving a relevant date (e.g., `Modified for Kheyal, 2026-12` in modified file headers, `CHANGELOG.md`, and `NOTICE`).
3. **Whole-Work Copyleft on Conveyed Copies (Sections 5c & 6):**
   - Any conveyed copy (source archive, compiled Go binary, Docker image, Android APK, iOS build, browser extension, or Obsidian plugin) must license the entire work as a whole under **AGPL-3.0-only** and provide the machine-readable **Corresponding Source** under Section 6 (e.g., public Git tag/archive matching the exact released binary/container).
4. **Remote Network Interaction — Network Service Obligation (Section 13):**
   - Operating a modified version of Kheyal over a computer network (including a self-hosted web instance or hosted multi-user SaaS) triggers **AGPL-3.0 Section 13**: you **must prominently offer all remote users interacting with it an opportunity to receive the Corresponding Source of that exact modified version at no charge** from a network server (for example, a prominent "Source code" link in Settings → About and on the sign-in footer pointing to Kheyal's public source repository and exact commit/tag).
5. **Interactive User Interface Legal Notices (Section 5d & Section 0):**
   - Interactive UIs must preserve/display Appropriate Legal Notices (copyright/attribution notice, no-warranty notice, AGPL-3.0 licensing notice, and how to view the full license text).
6. **Upstream Credit & Brand Separation:**
   - Kheyal must clearly credit OpenTodo (`OpenTodoApp/OpenTodo`) as its upstream foundation and **must not** imply Kheyal is completely independent of OpenTodo or claim original authorship of inherited files.
   - Conversely, OpenTodo's own brand marks (`brand/`, `brand.svg`, `wordmark.svg`) must be replaced with original Kheyal branding so users are not confused about project identity or endorsement.

## 3. Third-Party Assets & Dependencies

### 3.1 Bundled Assets

| Asset | Path | License | Obligation |
| --- | --- | --- | --- |
| Inter Variable 4.1 (Latin subset) | [InterVariable-latin.woff2](../web/src/assets/fonts/InterVariable-latin.woff2), [OFL.txt](../web/src/assets/fonts/OFL.txt) | SIL Open Font License 1.1 (`OFL-1.1`) | Preserve `OFL.txt`; do not sell font standalone. |
| Lucide Icons (vendored SVG paths) | [web/src/ui/icons/](../web/src/ui/icons/), [LICENSE-lucide.txt](../web/src/ui/icons/LICENSE-lucide.txt) | ISC License | Preserve copyright & `LICENSE-lucide.txt`. |
| OpenTodo Brand Kit & Marks | [brand/](../brand/), `brand.svg`, `wordmark.svg` | Upstream repo (AGPL-3.0) | Replace with original Kheyal artwork in Phase 1. |

### 3.2 Go Modules (`go.mod`)

| Module | Version | License | Compatibility |
| --- | --- | --- | --- |
| `github.com/anthropics/anthropic-sdk-go` | v1.84.0 | Apache-2.0 (prior contributions MIT) | Compatible with AGPL-3.0 |
| `github.com/fxamacker/cbor/v2` | v2.10.0 | MIT | Compatible with AGPL-3.0 |
| `modernc.org/sqlite` | v1.63.0 | BSD-3-Clause | Compatible with AGPL-3.0 |
| `golang.org/x/crypto` | v0.59.0 | BSD-3-Clause | Compatible with AGPL-3.0 |
| `golang.org/x/net` | v0.63.0 | BSD-3-Clause | Compatible with AGPL-3.0 |
| `golang.org/x/text` | v0.44.0 | BSD-3-Clause | Compatible with AGPL-3.0 |
| `go.yaml.in/yaml/v3` | v3.0.6 | MIT / Apache-2.0 | Compatible with AGPL-3.0 |
| `go.opentelemetry.io/otel/trace` | v1.47.0 | Apache-2.0 | Compatible with AGPL-3.0 |

### 3.3 Web Runtime Packages (`web/package.json` & `package-lock.json`)

| Package | Version | License | Compatibility |
| --- | --- | --- | --- |
| `react` / `react-dom` | 19.3.1 | MIT | Compatible with AGPL-3.0 |
| `dexie` / `dexie-react-hooks` | 4.4.7 / 4.4.0 | Apache-2.0 | Compatible with AGPL-3.0 |
| `prosemirror-*` (8 packages) | 1.2.3–1.44.0 | MIT | Compatible with AGPL-3.0 |
| `yjs` | 13.6.33 | MIT | Compatible with AGPL-3.0 |
| `@floating-ui/dom` | 1.8.0 | MIT | Compatible with AGPL-3.0 |
| `maplibre-gl` | 6.20.0 | BSD-3-Clause | Compatible with AGPL-3.0 |
| `qrcode-generator` | 2.0.4 | MIT | Compatible with AGPL-3.0 |
| `react-easy-crop` | 6.2.5 | MIT | Compatible with AGPL-3.0 |
| `use-stick-to-bottom` | 1.1.6 | MIT | Compatible with AGPL-3.0 |

### 3.4 Build, Test & Plugin DevDependencies

- **Web devDependencies (`web/package.json`):** `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `happy-dom`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `marked`, `openapi-typescript`, `storybook`, `@storybook/*` (**MIT**); `typescript`, `@typescript/native`, `fake-indexeddb` (**Apache-2.0**); `knip` (**ISC**); `axe-core` (**MPL-2.0**, dev/test only, not bundled into production app).
- **Obsidian plugin devDependencies ([obsidian/package.json](../obsidian/package.json)):** `esbuild` `0.28.2`, `obsidian` `1.14.4` (**MIT**).

## 4. Technical Compliance vs. Legal Questions Requiring Professional Review

The repository documentation can confirm **technical facts** (what licenses files carry and what AGPL-3.0 text states), but **cannot render formal legal advice**. The following questions require qualified legal counsel if Kheyal changes distribution model or licensing:

1. **Scope of "Corresponding Source" for hosted SaaS deployments:** If Kheyal is later offered as a public hosted service with custom deployment scripts, reverse-proxy config, or external connectors, counsel should confirm whether any auxiliary infrastructure scripts constitute "Corresponding Source" under AGPL-3.0 Section 1. *(Current safe path: keep the entire deployed Kheyal repo public under AGPL-3.0-only.)*
2. **Clean-room independence threshold:** Adding Firebase or rewriting the React UI while retaining any OpenTodo sync/CRDT/UI/Go code does **not** remove AGPL-3.0 obligations. Only legal counsel can evaluate if a hypothetical clean-room rewrite is sufficiently independent; **Kheyal's planned path avoids that risk entirely by remaining open-source under AGPL-3.0-only**.
3. **App Store / Play Store distribution of AGPL-3.0 mobile shells:** Upstream already prepares F-Droid & Play Store metadata and TestFlight builds (`mobile/`); however, Apple App Store terms vs GPL/AGPL compatibility have historical legal nuances — consult counsel before distributing proprietary modifications or paid app store builds.
4. **Bengali font choice in Phase 1:** Any Bengali typeface added to `web/src/assets/fonts/` must carry an AGPL-3.0-compatible open font license (such as `OFL-1.1` for Noto Sans Bengali / Hind Siliguri).
