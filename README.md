<p align="center">
  <img src="brand/svg/mark-colour.svg" width="84" height="84" alt="Kheyal mark">
</p>

<h1 align="center">KHEYAL — খেয়াল</h1>

<p align="center"><strong>A little more mindful, every day.</strong></p>

<p align="center">
  A calm, local-first personal productivity workspace for tasks, notes, projects, daily planning, habits, and focus.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: AGPL-3.0-only" src="https://img.shields.io/badge/license-AGPL--3.0--only-4d6c5f.svg"></a>
</p>

> Kheyal is an independently branded productivity application developed from the [OpenTodo](https://github.com/OpenTodoApp/OpenTodo) open-source project under [AGPL-3.0-only](LICENSE). See [Project Origin and Attribution](docs/PROJECT_ORIGIN_AND_ATTRIBUTION.md) and [Licensing and Attribution](docs/LICENSING_AND_ATTRIBUTION.md).

---

## Visual Preview

Kheyal's Phase 1 foundation establishes a warm alabaster light surface (`#F5F4EF`), deep forest-charcoal dark mode (`#191E1C`), calibrated Deep Sage accents (`#4D6C5F` / `#89A99A`), native Bengali font support (`খেয়াল`), and a quiet **Home** overview (`HomeView`).

- **Screenshots:** Genuine desktop and mobile screenshots of the updated Kheyal interface will be added here after Phase 2 visual polish is finalized.
- **Static Browser Preview (Vercel):** [vercel.json](vercel.json) is configured to build the React PWA in offline-first preview mode (`VITE_KHEYAL_PREVIEW=1`) for hosting on Vercel (`internal/web/dist`).

---

## Features

- **Home (`HomeView`):** Calm daily overview combining greeting, inline Quick Capture (`Inbox` or `Today`), today's priorities, upcoming tasks, active Focus launcher, habit progress, and active projects.
- **Inbox & Capture:** Quick task and note capture with natural-language dates, priorities, and project routing.
- **Today, Upcoming & Calendar:** Focused daily execution, overdue tracking, upcoming horizons, and day/week/month scheduling.
- **Projects & Subtasks:** Nested tasks, checklists, labels, filters, deadlines, start dates, and recurring tasks.
- **Notes:** Integrated Markdown/rich-text notes backed by Yjs CRDT merging, note templates, links, and pin support.
- **Focus & Habits:** Built-in focus timer (Pomodoro / Flowtime / countdown) and habit streak tracking.
- **Local-First & Privacy-First:** IndexedDB (Dexie) local source of truth paired with field-level op-log sync, optional end-to-end encryption (E2EE), zero default telemetry, and JSON/CSV/Markdown data export.

---

## Technology Stack

- **Web Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (OKLCH design tokens), Dexie (IndexedDB), Yjs, Service Worker PWA
- **Backend & Storage:** Go 1.27+, SQLite (pure Go driver), append-only field-level op-log sync, REST API, SSE, CalDAV, optional OIDC/WebAuthn MFA

---

## Architecture

```text
┌───────────────────────── Device ─────────────────────────┐      ┌──────────── Server ────────────┐
│ React PWA  ──►  IndexedDB (local source of truth)        │      │ Go binary + SQLite             │
│                 │ every edit = field op {ts, device}     │ sync │  ops log (append-only)         │
│                 └► outbox ──────────────────────────────►├─────►│  fields (last-writer-wins)     │
│                 ◄─ ops from other devices ◄──────────────┤◄─────┤  REST, CalDAV, email, import   │
└──────────────────────────────────────────────────────────┘      └────────────────────────────────┘
```

All client mutations flow through `web/src/lib/ops.ts`, and server writes go through `internal/sync` (`ApplyStrict`). Compatibility and stability guarantees are documented in [docs/stability.md](docs/stability.md).

---

## Install

### Prerequisites

- **Go** `1.27+`
- **Node.js** `22+` and npm
- **Docker** (optional, for containerized deployment)

### From source

```bash
git clone https://github.com/abdullahnadim/Kheyal.git
cd Kheyal
make run
```

`make run` builds the web frontend and embeds it into the Go server binary (`bin/opentodo`), serving at <http://localhost:8080> with persistent storage in `./data`.

### Single binary

Building with `make build` compiles a self-contained Go binary with the embedded React PWA. Run the compiled binary directly with a configurable data directory:

```bash
OPENTODO_DATA_DIR=./data ./bin/opentodo
```

### Docker Compose

Run locally with the repository's `Dockerfile` and `docker-compose.yml`:

```bash
git clone https://github.com/abdullahnadim/Kheyal.git
cd Kheyal
docker compose up --build -d
```

### Configuration

Kheyal runs with safe defaults and requires no mandatory environment variables. Optional settings (base URL, data directory, logging, backups, OIDC, email, or push relay) are documented in [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md) and [docs/self-hosting/configuration.md](docs/self-hosting/configuration.md).

### Privacy

Kheyal includes zero telemetry or analytics by default. Local-first data stays in browser IndexedDB and your own SQLite database; optional external integrations (maps, web push, webhooks, backups, SSO, email, or AI providers) remain opt-in. Details are documented in [docs/SECURITY.md](docs/SECURITY.md) and [SECURITY.md](SECURITY.md).

---

## Local Development

Run the Go API and Vite dev server with hot module reload:

```bash
cd web && npm ci && cd ..
make dev
```

- Web UI (Vite HMR): <http://localhost:5173>
- Go API: <http://localhost:8080>

For Windows-specific commands and environment details, see [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md).

---

## Build and Test

```bash
# Frontend checks and production build
cd web
npm run typecheck
npx eslint --max-warnings 0 src
npx vitest run
npm run build
cd ..
node scripts/bundle-budget.mjs

# Backend Go tests
go test ./...
```

Further details on test suites and CI checks are recorded in [docs/TESTING.md](docs/TESTING.md).

---

## Deployment

- **Self-hosted binary or Docker:** Single Go binary + SQLite volume (`$0` licensing cost on your own machine or VPS).
- **Static Frontend Preview (Vercel):** Push to GitHub and import the repository in Vercel; [vercel.json](vercel.json) runs `cd web && npm ci` and `cd web && VITE_KHEYAL_PREVIEW=1 npm run build` to serve `internal/web/dist` cleanly in offline-first preview mode.

Infrastructure tradeoffs and free-tier boundaries are analyzed in [docs/COST_AND_INFRASTRUCTURE.md](docs/COST_AND_INFRASTRUCTURE.md).

---

## Roadmap

- **Phase 0 / 0.1:** Repository audit, AGPL-3.0 review, and hybrid local-first architecture decision ([ARCHITECTURE_DECISION.md](docs/ARCHITECTURE_DECISION.md)) — *Complete*
- **Phase 1:** Kheyal brand identity, Deep Sage design tokens, navigation groups, `HomeView`, and Vercel preview ([PHASE_1_IMPLEMENTATION_REPORT.md](docs/PHASE_1_IMPLEMENTATION_REPORT.md)) — *Complete*
- **Phase 2+:** Editorial polish for Inbox, Tasks, Projects, Notes, Calendar, Focus, and Habits ([DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md)) — *Planned*

See also [ROADMAP.md](ROADMAP.md) for upstream 1.x compatibility context.

---

## Contributing

Contributions, bug reports, and ideas are welcome:

- Report bugs or suggest features in [GitHub Issues](https://github.com/abdullahnadim/Kheyal/issues).
- Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) before modifying code or specs.
- Report security concerns privately following [SECURITY.md](SECURITY.md).

---

## License

Kheyal is licensed under **[AGPL-3.0-only](LICENSE)** (GNU Affero General Public License v3.0). You may run, study, modify, and redistribute it under AGPL-3.0 terms; if you operate a modified version over a network for users, Section 13 requires offering its complete corresponding source code under AGPL-3.0.

---

## Acknowledgment and Upstream Attribution

Kheyal is derived from **[OpenTodo](https://github.com/OpenTodoApp/OpenTodo)** (`v1.17.2`), created by **[@pixari](https://github.com/pixari)** and the OpenTodo contributors under `AGPL-3.0-only`. All inherited source files, third-party licenses, and copyright notices remain preserved and documented in:

- [LICENSE](LICENSE)
- [docs/PROJECT_ORIGIN_AND_ATTRIBUTION.md](docs/PROJECT_ORIGIN_AND_ATTRIBUTION.md)
- [docs/LICENSING_AND_ATTRIBUTION.md](docs/LICENSING_AND_ATTRIBUTION.md)
- [web/src/lib/theme/builtin/CREDITS.md](web/src/lib/theme/builtin/CREDITS.md)
