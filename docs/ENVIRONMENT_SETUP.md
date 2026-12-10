---
title: Environment Setup
summary: "Accurate prerequisites, OS notes, dependency installation, env vars, build, test, and local run instructions."
audience: developer
section: Internals
specs: []
screens: []
order: 95
---
# Environment Setup (Phase 0.1)

## 1. Prerequisites & Supported Operating Systems

| Tool | Required Version | Purpose | Local Status (2026-12-09) |
| --- | --- | --- | --- |
| **Node.js & npm** | Node `22+` (verified on `v26.5.0` / `npm 11.17.0`) | Frontend build, Vite dev server, Vitest, ESLint, docs scripts | Installed (`H:\Node.js\`) |
| **Go** | Go `1.26.0` / toolchain `1.27.4` ([go.mod](../go.mod)) | Backend server, SQLite migrations, Go tests, `ot` CLI | **Missing locally** (required before backend runs) |
| **Git** | Modern Git | Version control (`origin` fork + `upstream` OpenTodo) | Installed |
| **GNU Make / POSIX sh** | Optional (Linux/macOS native; Git Bash or WSL2 on Windows) | Convenience targets in [Makefile](../Makefile) | Missing natively on Windows PowerShell |
| **Docker** | Optional | Reproducible multi-stage container build & runtime | Missing locally |

**Supported Operating Systems:**
- **Linux / macOS:** Fully supported natively (`make check`, `make dev`, `make build`).
- **Windows:** Frontend dev (`npm run dev`, `npm run build`, `npm run typecheck`, `eslint`) works natively in PowerShell. Full `Makefile` targets, `go test`, and Playwright visual checks work best via **Go for Windows** + **Git Bash or WSL2** (see Section 8 for Windows-specific caveats observed in Phase 0.1).

## 2. Remotes Verification

```sh
git remote -v
# origin    https://github.com/abdullahnadim/OpenTodo
# upstream  https://github.com/OpenTodoApp/OpenTodo
```

## 3. Dependency Installation

Frontend dependencies (`web/`):

```sh
cd web
npm ci --no-audit --no-fund
```

Go modules download automatically on `go test` / `go build` (or explicitly via `go mod download`).

## 4. Database Initialization

- **Server (SQLite):** Requires **zero manual database setup**. On startup, `cmd/opentodo` creates `./data` (or `OPENTODO_DATA_DIR`), acquires `opentodo.lock`, opens `opentodo.db` in WAL mode (`modernc.org/sqlite`), and automatically applies all embedded migrations (`0001_init.sql`–`0081_form_pending.sql`). The first visitor creates the owner account.
- **Client (IndexedDB):** Automatically initialized in the browser by Dexie (`OpenTodoDB` schema v34 in [web/src/lib/db.ts](../web/src/lib/db.ts)).

## 5. Key Environment Variables

All environment variables are optional ([internal/config/config.go](../internal/config/config.go), [.env.example](../.env.example)):

| Variable | Default | Purpose |
| --- | --- | --- |
| `OPENTODO_ADDR` | `:8080` | Server listen address (`127.0.0.1:8080` recommended behind reverse proxy) |
| `OPENTODO_DATA_DIR` | `./data` | Directory holding `opentodo.db`, `attachments/`, `backups/`, `secrets/` |
| `OPENTODO_BASE_URL` | inferred | Public HTTPS URL (required for `Secure` cookies, Passkeys, Origin checks, Web Push) |
| `OPENTODO_ALLOW_SIGNUP` | `false` | Open self-registration beyond the first owner account |
| `OPENTODO_SETUP_TOKEN` | empty | Optional 16+ char secret guarding first-run owner creation on public hosts |
| `OPENTODO_SETUP_CODE` | empty | Set `required` to require startup-logged one-time code for remote first setup |
| `OPENTODO_TRUSTED_PROXIES` | private ranges | Set `cloudflare` when behind Cloudflare Tunnel / Cloudflare proxy |
| `OPENTODO_PUSH` | enabled | Set `off` to disable Web Push scheduler and routes |
| `OPENTODO_LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |

## 6. Running in Development

### Frontend Only (UI / Component / Offline Mock Work)
```sh
cd web
npm run dev
# Serves Vite HMR on http://localhost:5173 (proxies /api and /healthz to :8080)
```

### Full Stack (Frontend + Go Backend — requires Go `1.27+`)
```sh
# Terminal 1: build web assets once so internal/web embeds a valid dist, then run Go server
cd web && npm run build && cd ..
go run ./cmd/opentodo

# Terminal 2: run Vite dev server with hot reload on http://localhost:5173
cd web && npm run dev
```

## 7. Production Build & Local Deployment

```sh
# 1. Build web PWA into internal/web/dist/
cd web && npm run build && cd ..

# 2. Check bundle budget (360 KB entry / 712 KB initial gzip)
node scripts/bundle-budget.mjs

# 3. Compile single static Go binary (Go 1.27+)
go build -trimpath -ldflags="-s -w" -o bin/opentodo ./cmd/opentodo
./bin/opentodo
```

Or via Docker Compose:
```sh
docker compose up -d
```

## 8. Test Execution & Windows-Specific Notes

See [docs/TESTING.md](TESTING.md) for the complete command reference and baseline report.

**Windows caveats verified during Phase 0.1 (`2026-12-09`):**
1. **`core.autocrlf` CRLF checkouts:** Git on Windows checking out files with `\r\n` causes `npm run docs:check` (`scripts/tokens.mjs`) and ~25 CSS/fixture Vitest files to fail line-ending checks. Setting `git config core.autocrlf input` (or running tests in WSL2 / Linux CI) avoids CRLF mismatches.
2. **`npm run knip` (`web/scripts/knip.mjs`):** Fails with `spawnSync knip ENOENT` on Windows because `knip` is spawned without `.cmd` / `shell`. Run `npx knip --no-progress` directly on Windows until patched in Phase 1.
3. **High worker isolation overhead in Vitest:** Running all 1,054 test files simultaneously on Windows spawns 1,054 workers and caused 2 CPU-contention timeouts (`assistantRamble.test.tsx`, `sidebarNewProject.test.tsx`, both confirmed passing in isolation). Run targeted test files during active dev (`npx vitest run <path>`).
