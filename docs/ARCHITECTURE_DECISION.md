---
title: Architecture Decision
summary: "Evaluation of Approach A (Go + SQLite + Dexie), Approach B (Firebase Spark), and Approach C (Hybrid) across 10 criteria."
audience: developer
section: Internals
specs: []
screens: []
order: 91
---
# Architecture Decision: Kheyal Foundation (Phase 0.1)

## 1. Decision Context

Kheyal (খেয়াল) is a personal productivity platform uniting Tasks, Notes, Projects, Daily Planning, Focus, and Habits. It is forked from **OpenTodo v1.17.2**, which already implements local-first IndexedDB persistence, deterministic field-level sync, Yjs rich-text merging, optional end-to-end encryption, and a single-binary Go + SQLite server.

This evaluation compares three concrete architectural paths against 10 engineering and product criteria, without assuming a rewrite is beneficial unless justified by hard technical requirements.

## 2. Candidate Approaches

### Approach A — Retain & Streamline Existing Architecture (Go + SQLite + React/Dexie Op-Log)

- **Stack:** Go `1.27+` static binary (`CGO_ENABLED=0`) + pure-Go SQLite (`modernc.org/sqlite`, WAL mode) + React `19` / Vite `8` / Tailwind `4` / Dexie `4` PWA + Yjs `13`.
- **Sync:** Append-only field-level HLC/LWW op log (`POST /api/v1/sync`) + SSE cursor wake-ups (`GET /api/v1/sync/events`).
- **Scope Change:** Keep the backend and sync engine intact; incrementally redesign the UI/UX into Kheyal, consolidate 46 settings screens, add Home/Dashboard + Bengali support, and hide non-core enterprise integrations (Service Desks, Billing, etc.) by default.

### Approach B — Full Migration to Firebase Backend (Auth + Firestore + Hosting)

- **Stack:** React SPA on Firebase Hosting + Firebase Authentication + Cloud Firestore + Firestore Security Rules + Firebase Local Emulator Suite, behind an abstract repository/DAL layer.
- **Implication:** Replace 60+ Go packages, 81 SQLite migrations, `internal/sync`, `internal/auth`, `internal/blobs`, and `web/src/lib/sync.ts` / `ops.ts` with Firestore documents and `onSnapshot` listeners.

### Approach C — Hybrid Architecture (Local-First Core + Optional Managed Edge/Hosting)

- **Model:** Keep **Approach A**'s local-first React/Dexie + Go/SQLite engine as the core application, while pairing it with **optional zero-cost managed edge/static services**:
  - **Static marketing site & public docs:** Hosted on Cloudflare Pages (`$0/mo`, unmetered bandwidth).
  - **Personal remote HTTPS access (optional):** Home PC / Raspberry Pi running Go + SQLite behind a free **Cloudflare Tunnel** (`cloudflared`, `$0/mo`, zero open router ports).
  - **Future optional cloud mode (deferred, post-v1 only if demanded):** If a purely serverless public SaaS tier is ever built later, abstract `web/src/lib/` sync transport behind a `SyncAdapter` interface so a Firebase/Cloudflare backend can be plugged in without breaking the self-hosted Go+SQLite core.
  - *Note:* What Hybrid **cannot** do on Cloudflare Pages alone is run the persistent Go + SQLite server — Cloudflare Pages only serves static assets and stateless edge functions (not stateful SQLite disks).

## 3. Ten-Criteria Architectural Comparison

| Criteria | Approach A: Existing Go + SQLite + Dexie | Approach B: Firebase (Auth + Firestore + Hosting) | Approach C: Hybrid (Local-First Core + Optional Edge/Tunnel) |
| --- | --- | --- | --- |
| **1. Maintainability** | **High** for existing features (1,759 Go + 2,697 TS files already structured by package & OpenSpec contracts), **but** carrying unused upstream modules (CalDAV/MCP/Desks) adds surface weight unless gated. | **Low initially, high rewrite burden:** Eliminates Go maintenance, but introduces Security Rules, composite index management, quota-aware query refactoring, and permanent divergence from upstream OpenTodo fixes. | **Highest practical balance:** Preserves battle-tested core while delegating TLS/CDN/static docs to zero-maintenance edge services. |
| **2. Development Complexity** | **Low:** Phase 1 focuses 100% on Kheyal UX, brand, navigation, and Dashboard rather than rebuilding sync, auth, recurrence, or E2EE. | **Very High:** Months of risky backend/sync replacement (rewriting LWW field ops, Yjs merge transport, recurrence/habit calculations, E2EE key wrapping, import/export). | **Low–Moderate:** Same low complexity as Approach A in Phase 1; optional `SyncAdapter` abstraction only added if cloud-only mode is later approved. |
| **3. Offline-First Reliability** | **Best-in-class:** Full IndexedDB copy, offline outbox, deterministic `(ts, device)` HLC convergence, Yjs CRDT rich-text merge, offline search/calendar/export, offline PWA shell. | **Limited (offline cache, not true CRDT):** Firestore offline persistence caches visited queries and queues document writes, but lacks field-level HLC op logs, Yjs CRDT merge, and cold-start availability of unqueried collections. | **Best-in-class:** Identical to Approach A (full local-first PWA). |
| **4. Data Ownership** | **100% Sovereign:** Single SQLite file + local attachments folder + full JSON/ZIP/CSV/Markdown export. | **Platform-hosted:** Data stored inside Google Cloud Firestore; bulk server-side backup/export requires Blaze-tier GCS tools or custom client exporter. | **100% Sovereign:** Identical to Approach A. |
| **5. Synchronization Reliability** | **Proven & Deterministic:** Idempotent `ops` log + `scope_fields` LWW + character-level Yjs merge + SSE wake-up; tested against 10,000-task scale budgets. | **Fast live listeners, fragile on Spark:** `onSnapshot` syncs rapidly, but concurrent offline document edits risk field clobbering without custom sub-collection ops, and reconnects consume daily read quotas fast. | **Proven & Deterministic:** Identical to Approach A (Cloudflare Tunnel proxies SSE cleanly). |
| **6. Security** | **Strong & Audited:** Argon2id, `HttpOnly`/`SameSite=Lax` cookies, Origin checks, policy-enforced router (`policy.go`), TOTP MFA, Passkeys, OIDC, SSRF-pinned `outbound`, audit chain, optional **AES-256-GCM E2EE**. | **Strong Managed Auth & Rules:** Firebase Auth + `request.auth.uid` rules + App Check. However, loses built-in E2EE, Passkeys, audit chain, and server-side SSRF proxy unless rebuilt with Blaze Cloud Functions. | **Strong + Edge WAF/TLS:** Approach A security plus Cloudflare edge DDoS/TLS termination (note: Cloudflare Tunnel terminates TLS at Cloudflare edge before forwarding to origin, so E2EE remains valuable for end-to-end content privacy). |
| **7. Scalability** | **Vertical + Multi-tenant:** Single `512 MB` container handles households or hundreds of accounts via `internal/host`. Horizontal multi-region scaling is out of scope for SQLite without sharding/Postgres. | **Auto-scales on Blaze, Hard-stops on Spark:** Spark plan caps **entire app** at 50k reads/day & 20k writes/day (cuts off all users at limit). | **Matches Approach A** for backend (`host` mode / VPS), while static docs/landing scale infinitely on Cloudflare Pages. |
| **8. Hosting Flexibility** | **Maximum:** Local PC, Raspberry Pi, Docker, Fly.io, VPS, Kubernetes, OCI Always Free — zero vendor lock-in. | **Locked to GCP/Firebase:** Tied to Firebase Auth UIDs, Firestore rules, and GCP regions. | **Maximum:** Self-host anywhere + optional zero-cost Cloudflare edge for TLS/static assets. |
| **9. Operational Cost** | **$0/mo** personal/self-hosted; **$0–$5/mo** public VPS. Zero per-read/write fees. | **$0/mo** on Spark **only without attachments or server jobs** (Cloud Storage & Cloud Functions require Blaze credit card since 2024). Unpredictable usage bills on Blaze. | **$0/mo** personal/private (`localhost`, home server + Cloudflare Tunnel, OCI Always Free, Cloudflare Pages); **$0–$5/mo** public multi-user VPS. |
| **10. Future Extensibility** | **High:** Clean Go packages, REST API (`/api/v1`), OpenAPI 3.1, CLI (`ot`), MCP, CalDAV, webhooks, Android/iOS shells already built. | **Constrained on Spark:** Any scheduled job, webhook, email-to-task, AI proxy, or file upload forces an upgrade to Blaze billing. | **Highest:** Retains all Go/API/mobile extensibility while keeping edge/static distribution decoupled. |

## 4. Real Advantages, Disadvantages & Risks

### Approach A (Existing Go + SQLite + React/Dexie)
- **Advantages:** Zero rewrite risk; preserves E2EE, Yjs, Focus, Habits, Calendar, Export/Import; `$0` local/self-hosted operation; 100% data ownership.
- **Disadvantages:** Requires running a Go process + persistent disk for multi-device sync; Windows dev ergonomics need minor script fixes; upstream UI/settings complexity must be carefully decluttered.
- **Risks:** Breaking existing sync/E2EE invariants if UI changes bypass `mutate()`; exceeding the tight `360 KB` entry gzip budget.

### Approach B (Firebase Spark)
- **Advantages:** Zero server process to manage for multi-device sync; built-in Google/Email auth UI and global CDN.
- **Disadvantages / Dealbreakers:**
  1. **Attachments (Cloud Storage) and server tasks (Cloud Functions) cannot run on Spark** — both require a Blaze billing account.
  2. **50k reads/day Spark cliff** shuts down the entire app for all users if real-time listeners fire frequently.
  3. **Massive rewrite cost** that discards E2EE, Yjs, local-first op-log convergence, and export/backup pipelines without adding a single user feature Kheyal doesn't already have.

### Approach C (Hybrid: Local-First Core + Optional Managed Edge)
- **Advantages:** Captures every advantage of Approach A while solving static website/docs hosting (`Cloudflare Pages`, `$0`) and zero-port remote personal access (`Cloudflare Tunnel`, `$0`) without needing a Firebase rewrite.
- **Disadvantages:** Using Cloudflare Tunnel introduces an optional dependency on Cloudflare's network for remote access (though the app remains 100% portable and works offline/LAN without it).

## 5. Final Recommendation

**Adopt Approach C (Approach A's Go + SQLite + React/Dexie core, paired with zero-cost Cloudflare Pages for static landing/docs and optional Cloudflare Tunnel for remote self-hosted access).**

- **Do NOT migrate to Firebase.** There is no technical or product requirement in Kheyal that justifies sacrificing local-first CRDT sync, Yjs notes, E2EE, attachments, and zero-billing portability for Firebase Spark's quota-capped database.
- **Keep backend & database migrations untouched in Phase 1.** Focus Phase 1–3 cleanly on Kheyal's brand identity, warm-neutral design system, simplified navigation, Home/Dashboard, and Bengali typography/localization.
- **Preservation rule:** Keep `web/src/lib/ops.ts` (`mutate()`) and `internal/sync` as the sole write path so existing sync, offline mode, E2EE, and exports remain 100% intact.

**Status:** Pending owner approval before any Phase 1 code or UI edits begin.
