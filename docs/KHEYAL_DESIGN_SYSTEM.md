---
title: Kheyal Design System Foundation
summary: "Brand identity, proposed warm-neutral design tokens, themes, typography, component specs, and accessibility rules."
audience: developer
section: Internals
specs: []
screens: []
order: 96
---
# Kheyal Design System Foundation

> [!NOTE]
> **Windows Filename Note:** Upstream OpenTodo already tracks `docs/design-system.md` (referenced by `CONTRIBUTING.md`, `docs/interface-guide.md`, and `docs/themes.md`). On Windows NTFS (`core.ignorecase=true`), creating `docs/DESIGN_SYSTEM.md` would overwrite that tracked file. This foundation document is therefore maintained at `docs/KHEYAL_DESIGN_SYSTEM.md`.

**Implementation Status (Phase 1):** Core visual identity, Deep Sage + warm-neutral OKLCH tokens, light/dark themes, system Bengali typography stack, brand mark/assets, reorganized primary navigation groups, and the `/home` dashboard view are **implemented and verified**. Individual deep module visual overhauls (Tasks, Projects, Notes rich-text workspace, Calendar, Focus, Habits) are **deferred to Phases 2–3**.

---

## 1. Brand Identity

- **Product Name:** **খেয়াল / Kheyal** (meaning *thought, mindful attention, gentle awareness* in Bengali).
- **Brand Personality:** Calm, thoughtful, intelligent, organized, friendly, modern, dependable.
- **Proposed Tagline (Implemented in Auth/Brand Kit; easily configurable):**
  - *"Your space to think, plan and do."* (Auth card subtitle) / *"A little more mindful, every day."*
- **Implemented Brand Mark (`web/src/ui/icons/brand.svg`):** Minimal geometric horizon + mindful arch + centered Deep Sage awareness ring on `#191e1c` rounded canvas (`#f5f4ef` strokes, `#89a99a` sage ring; zero checkmarks).
- **Visual Direction:** Warm alabaster and paper surfaces in light mode paired with deep calm charcoal-sage surfaces in dark mode, inspired by Linear's structural precision and Apple Notes' editorial warmth.

## 2. Core Design Principles

1. **Calm Content First:** Neutral surfaces step back; color carries meaning (focus, priority, due state, project identity).
2. **Spacious Restraint:** Generous breathing room without wasting vertical density; clean hairlines replace heavy card borders.
3. **Typography-Led Hierarchy:** Clear weight, size, and contrast steps drive scanability over decorative icons or helper taglines.
4. **One Accessible Primitive System:** Reuse and restyle the existing `web/src/ui/` component architecture and token linting rather than duplicating UI logic.
5. **Bilingual Polish (English & Bengali):** First-class rendering of both Latin and Bengali (`বাংলা`) scripts with proper line height and weight balance.

## 3. Design Tokens (Implemented in Phase 1)

OpenTodo's OKLCH token engine (`web/src/index.css`) and derived accent/theme pipelines (`web/src/lib/accentDerive.ts`, `web/src/ui/tokens/accents.ts`, `web/public/appearance.js`) are preserved and calibrated for Kheyal, validated automatically by `web/src/ui/tokens/contrast.test.ts` and `lint.test.ts`:

### 3.1 Implemented Color System (WCAG AA Calibrated)

| Semantic Token | Implemented Light Mode (`oklch`) | Implemented Dark Mode (`oklch`) | Role |
| --- | --- | --- | --- |
| `--ot-canvas` (Window / Sidebar) | `oklch(0.9665 0.0067 97.35)` *(warm `#F5F4EF` alabaster)* | `oklch(0.2291 0.0084 169.54)` *(deep `#191E1C` forest-charcoal)* | App canvas & sidebar |
| `--ot-surface` (Primary Content) | `oklch(1 0 0)` *(crisp `#FFFFFF` paper)* | `oklch(0.268 0.0095 164.15)` *(elevated `#242A27` surface)* | Main workspace, cards, inputs |
| `--ot-raised` / `--ot-sunken` | `oklch(0.978 0.005 97)` / `oklch(0.9482 0.0081 98.88)` | `oklch(0.295 0.01 164)` / `oklch(0.245 0.009 167)` | Group headers, secondary/sunken wells |
| `--ot-pop` (Popovers / Menus) | `oklch(1 0 0)` | `oklch(0.302 0.01 164)` | Modals, sheets, command bar |
| `--ot-border` / `--ot-border-soft` | `oklch(0.892 0.0094 99.99)` / `oklch(0.902 0.008 99)` | `oklch(0.365 0.01 164)` / `oklch(0.355 0.01 164)` | Subtle dividers & container edges |
| `--ot-text` / `--ot-text-strong` | `oklch(0.278 0.0101 164.15)` *(deep `#242A27` ink)* | `oklch(0.942 0.005 97)` *(soft warm off-white)* | Primary copy & headings |
| `--ot-muted` / `--ot-faint` | `oklch(0.485 0.011 164.15)` / `oklch(0.51 0.01 164.15)` | `oklch(0.775 0.01 140)` / `oklch(0.735 0.011 140)` | Metadata, secondary labels |
| `--ot-accent` *(Implemented: Deep Sage)* | `oklch(0.502 0.042 166.7)` *(calibrated `#4D6C5F`)* | `oklch(0.502 0.042 166.7)` *(buttons)* / `oklch(0.755 0.046 166.7)` *(text/focus `#89A99A`)* | Primary actions, active nav, focus rings |
| Semantic Status (`success`, `warning`, `danger`, `info`) | Preserved WCAG AA semantic hues | Preserved dark WCAG AA hues | Completion, deadlines, overdue, info |

*Calibration note:* The initial `#668477` sage proposal sits at ~4.1:1 contrast against white; it was calibrated to `#4D6C5F` (`oklch(0.502 0.042 166.7)`) for `--ot-accent` in light mode so white text and small accent links satisfy WCAG AA (`>= 4.5:1`), verified by `contrast.test.ts` (80/80 passing).

### 3.2 Typography (Implemented Phase 1 vs Deferred)

- **Latin Typeface (Implemented):** Bundled `InterVariable-latin.woff2` (`OFL-1.1`) for crisp UI numerals (`tabular-nums`) and Latin copy.
- **Bengali Typeface (Implemented Phase 1 — Option 1):** System Bengali font stack (`"Noto Sans Bengali", "Hind Siliguri", "Kalpurush", "Bangla Sangam MN", "Vrinda"`) added after `"OpenTodo Inter"` in `--font-sans`, paired with `:lang(bn) { line-height: 1.6; }` in `web/src/index.css`.
- **Deferred (Phase 2+):** Optional on-demand subsetted `Noto Sans Bengali` WOFF2 if stricter cross-OS font uniformity is requested.
- **Type Scale (Inherited Verified Baseline + Refinements):**
  - `text-hint` (`11.5px` / `500`), `text-meta` (`12.5px`), `text-body` (`13–14px` list & control step), `text-prose` (`15px`, `1.5rem` line-height for notes), `text-h3` (`14px` / `600`), `text-title` (`16px` / `600`), `text-h2` (`20px`), `text-h1` (`22px`), `text-display` (`28px`).
  - Avoid excessive uppercase eyebrows, decorative display sizes, or bold clutter.

### 3.3 Spacing, Radii, Shadows & Layout Dimensions

- **Base Grid:** `4 px` rhythm (`page-gutter`: `16 px` mobile, `24 px` desktop; `page-row`: `40 px` compact header; `page-gap`: `12 px`).
- **Border Radii:** `6 px` (`chip`/row), `7 px` (`control`), `8 px` (`card`), `10 px` (`surface`), `12 px` (`popover`), `16 px` (`phone-card`).
- **Shadows:** Flat lists/cards (`shadow-1: none`); restrained dual-layer shadows (`shadow-2`, `shadow-3`) **only on floating surfaces** (menus, popovers, dialogs, command bar).
- **Layout Dimensions:**
  - Desktop 3-column shell: Sidebar (`~240 px` resizable, collapsible to icon rail) + Main Content inset surface + Contextual Detail Panel (`26–30 rem`, opened only when inspecting a task/note).
  - Interface Budget (`web/src/app/budget.json`): `<= 3` vertical scroll regions, `<= 2` chrome rows above a list, `<= 2` visible header actions, `<= 6` primary sidebar destinations.

### 3.4 Motion Principles

- Restrained transitions (`120 ms` UI feedback, `250 ms` emphasis, `400 ms` completion/reflow moment) using smooth ease-out curves (`--ease-calm`, `--ease-spring`) with zero bounce.
- Respect `prefers-reduced-motion: reduce` (opacity/color fades only, `<= 120 ms`) and `data-motion="none"`.

## 4. Themes

- **Supported Modes:** **Light**, **Dark**, and **System preference** (`prefers-color-scheme`), plus optional high-contrast override (`data-contrast="high"`).
- **Consistency Rule:** All views, modals, sheets, calendar grids, and rich-text editors consume semantic tokens (`bg-surface`, `text-default`, `border-soft`) — raw palette classes or hex literals in UI components are forbidden by ESLint/token lint.
- **Contrast Requirements:** WCAG 2.2 AA (`>= 4.5:1` normal text, `>= 3:1` UI borders/icons/focus rings), verified automatically across all light/dark token pairs in `web/src/ui/tokens/pairs.ts`.

## 5. Component Specifications (Foundation)

All components live in `web/src/ui/` and expose consistent states (default, hover, active/pressed, keyboard focus, disabled, loading, error):

| Component | Rules & Behavior |
| --- | --- |
| **Buttons** | `primary`, `secondary`, `ghost`, `danger`; sizes `sm` (`32px`), `md` (`40px`), `lg` (`48px`); async loading spinner + `aria-busy`; icon-only `<IconButton>` requires accessible `label`. |
| **Inputs & Pickers** | `<Field label description error>` wires `aria-describedby` & `aria-invalid`; `>= 16px` font-size on touch (`pointer: coarse`) to prevent iOS Safari zoom; `<Combobox>` for searchable entity selection. |
| **Cards** | Flat `surface-card` (`1px` subtle border, no shadow) for Dashboard widgets, active project summaries, and Note cards. |
| **Dialogs & Bottom Sheets** | Desktop modal dialogs (`bg-pop`, `shadow-3`); convert smoothly to draggable bottom sheets (`<= 90 dvh`, `>= 44px` touch controls) on `< 640px` viewports; trap focus and make background `inert`. |
| **Dropdowns & Action Menus** | `Menu` (`kind="menu"`) with arrow-key wrap, Home/End, type-ahead, and destructive actions placed last in a separated group. |
| **Navigation & Sidebar** | Desktop collapsible sidebar (Home, Inbox, Today, Upcoming, Calendar, Projects, Notes, Focus, Habits + Settings footer); mobile bottom tab bar (`56px`) + drawer (`20rem` max). |
| **Task Items** | Clean single-line desktop / 1–2 line mobile `TaskRow`: priority ring checkbox, title, essential metadata chips (due, project/label, subtask count), hover/keyboard action cluster on desktop, swipe gestures + long-press on touch. |
| **Note Cards** | Calm card/row displaying title, 1–2 line plain-text preview, collection/project & tags, attachment count, last-updated relative time, and pin indicator. |
| **Calendar Elements** | `ui-block` event/task blocks tinted softly in project hue with clear left edge bar; distinct overdue/deadline markers; dashed outline for unscheduled estimates. |
| **Toast Notifications** | Non-blocking bottom/corner toasts with single-step **Undo** support, automatically clearing keyboard focus area. |
| **Empty & Loading States** | `EmptyState` with quiet line illustration, one calm sentence, and at most one primary action; layout-matched `Skeleton` placeholders (`0` layout jump on load). |

## 6. Responsive Behavior & Accessibility

- **Breakpoints:** Mobile (`< 768 px`: bottom tab bar, sheet pickers, `>= 44–48 px` touch targets, no horizontal overflow), Tablet (`768–1023 px`: auto-folding sidebar rail when detail panel opens), Desktop (`>= 1024 px`: full 3-column layout with edge-toggle sidebar).
- **Keyboard & Screen Readers:** Full keyboard navigation (`g` sequences, `j`/`k`, `Ctrl+K`, `q`/`Shift+Q`, `?` cheat sheet), visible 2px token focus ring only on keyboard navigation (`:not([data-tap])`), semantic landmarks/roles, visually hidden descriptive text (`ReadAs`) instead of bare `aria-label` on non-interactive spans, and automated `axe-core` WCAG 2.2 AA gates.
