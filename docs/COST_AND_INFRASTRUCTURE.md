---
title: Cost and Infrastructure Analysis
summary: "Verified free-tier capabilities, limits, and realistic deployment scenarios for Kheyal (verified 2026-12-09)."
audience: developer
section: Internals
specs: []
screens: []
order: 93
---
# Cost and Infrastructure Analysis (Verified — Phase 0.1)

**Verification Date:** `2026-12-09`
**Principle:** Kheyal must be runnable and maintainable at **$0/month** for development and personal/private use, with no hidden billing-card traps or temporary free-trial dependencies.

> [!NOTE]
> All platform limits below were checked against official documentation on `2026-12-09`. Cloud providers can change free-tier terms at any time; no free cloud tier should be treated as an unconditional perpetual guarantee.

## 1. Platform-by-Platform Capability & Limit Evaluation

### 1.1 Local Installation (Desktop / Laptop / Existing Home Hardware)

- **Official Reference:** [docs/self-hosting/README.md](self-hosting/README.md) (local binary / Docker Compose)
- **What it can host:** Complete Kheyal stack (Go server + SQLite DB + attachments + embedded React PWA).
- **What it cannot host:** Public internet reachability without a tunnel, reverse proxy, or port forwarding.
- **Limits:** Local hardware only (~`20 MB` idle RAM, `< 60 MB` at 10,000 tasks, local disk capacity).
- **Billing requirement:** None (`$0`).
- **Unexpected costs:** `$0` (uses existing hardware).
- **Operational complexity:** Very low (run single binary or `docker compose up -d`).
- **Suitability for Kheyal:** **Ideal** for local development and personal single-user / household use.

### 1.2 Self-Hosting on Own Hardware + Cloudflare Tunnel (`cloudflared`)

- **Official Docs:** [Cloudflare Tunnel Docs](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/), [Cloudflare Account Limits](https://developers.cloudflare.com/cloudflare-one/account-limits/), [Cloudflare Zero Trust Pricing](https://www.cloudflare.com/plans/zero-trust-services/) (checked `2026-12-09`)
- **What it can host:** Exposes a locally running Go + SQLite instance over HTTPS (`*.trycloudflare.com` quick tunnels or custom domain via free Cloudflare DNS) with zero open router ports.
- **What it cannot host:** Cloudflare does **not** run your Go server or store your SQLite file — your own machine/Pi/NAS must stay powered on when remote devices sync (offline PWA still works while disconnected).
- **Free-tier limits:** Up to `1,000` tunnels, `50,000` routes, `25` active replicas per tunnel; Cloudflare Zero Trust Free plan supports up to `50` users (`$0`).
- **Storage / Database / Bandwidth:** Tunnel traffic has no metered GB fee on the Free plan (subject to Cloudflare Self-Serve Subscription Agreement acceptable use, e.g., non-abusive personal/app traffic; SSE streams work, though long-lived idle connections should respect proxy timeouts).
- **Billing requirement:** No credit card required for free Cloudflare DNS + Tunnel (domain registration itself is optional if using a free/existing domain, or ~$10/yr at cost if registering a custom `.com`/`.app`).
- **Unexpected costs:** `$0` unless opting into paid Zero Trust (>50 Access users at `$7/user/mo`) or buying a custom domain.
- **Operational complexity:** Low (run `cloudflared` container alongside Kheyal container).
- **Suitability for Kheyal:** **Excellent** for `$0/month` personal or small family/private multi-device sync over the internet.

### 1.3 Cloudflare Pages (Static Frontend / Docs / Landing Site Only)

- **Official Docs:** [Cloudflare Pages Limits](https://developers.cloudflare.com/pages/platform/limits/), [Cloudflare Pages Pricing / Workers Plans](https://developers.cloudflare.com/workers/platform/pricing/) (checked `2026-12-09`)
- **What it can host:** Kheyal's static marketing landing page, documentation site, and static SPA assets.
- **What it CANNOT host:** **Cannot host Kheyal's persistent Go + SQLite backend.** Pages only serves static files and stateless Cloudflare Pages Functions (Workers isolates). It has no persistent mounted SQLite volume.
- **Free-tier limits:**
  - **Bandwidth & static requests:** Unlimited / unmetered for static assets.
  - **Builds:** `500` builds/month, `1` concurrent build, `20 min` max build duration.
  - **Storage / Files:** Up to `20,000` files per site, `25 MiB` max per file, `100` projects.
  - **Pages Functions (if used):** Shares Workers Free quota (`100,000` requests/day, `10 ms` CPU time/invocation).
- **Billing requirement:** None (`$0`, no credit card required).
- **Unexpected costs:** None on Free tier (hard limit blocks excess Functions/builds rather than billing automatically).
- **Operational complexity:** Very low (connect GitHub repo, auto-deploy on push).
- **Suitability for Kheyal:** **Ideal for Kheyal's landing page and documentation**, **not** a complete backend host.

### 1.4 Cloudflare Workers / Durable Objects / R2 (Evaluated & Deferred)

- **Official Docs:** [Cloudflare Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/) (checked `2026-12-09`)
- **What it can host:** Edge TypeScript/Wasm APIs + SQLite-backed Durable Objects + R2 object storage.
- **Why not chosen now:** Using Workers/Durable Objects requires rewriting the Go backend into JS/TS Workers, and Workers Paid (`$5/mo`) is required for production Durable Object scale/features. Not justified for Phase 1.

### 1.5 Oracle Cloud Infrastructure (OCI) Always Free

- **Official Docs:** [Oracle Cloud Free Tier](https://www.oracle.com/cloud/free/), [OCI Price List](https://www.oracle.com/cloud/price-list/) (checked `2026-12-09`)
- **What it can host:** Full Linux ARM/AMD VM running Kheyal's Go binary / Docker container + SQLite + persistent block volume + backups.
- **What it cannot host:** Managed serverless scaling without VM administration.
- **Free-tier limits:** Up to `4` Ampere A1 ARM OCPUs + `24 GB` RAM (or `2` AMD E2.1.Micro VMs), up to `200 GB` Block Volume storage total, `10 TB/month` outbound data transfer.
- **Billing requirement:** **Credit/debit card required during signup for identity verification** (even though Always Free resources cost `$0`).
- **Critical Caveats & Risks:**
  - Free ARM capacity is frequently out of stock in popular regions (`Out of host capacity`).
  - Oracle can reclaim idle Always Free instances under policy or alter free-tier terms; **never rely on a free cloud VM without automated off-site backups** (e.g., encrypted WebDAV/S3 backups).
  - Accidentally provisioning non-Always-Free resources incurs real charges if upgraded to Pay-As-You-Go.
- **Operational complexity:** Moderate (Linux VPS setup, firewall, Caddy/Nginx reverse proxy, OS updates, off-site backups).
- **Suitability for Kheyal:** **Viable `$0/mo` cloud VM option** for private or small public use *if* signup & ARM capacity succeed and automated off-site backups are enabled.

### 1.6 Firebase Spark Plan (Evaluated as Alternative)

- **Official Docs:** [Firebase Pricing](https://firebase.google.com/pricing), [Firestore Quotas](https://firebase.google.com/docs/firestore/quotas), [Cloud Storage Pricing / Plans](https://firebase.google.com/docs/storage) (checked `2026-12-09`)
- **What it can host:** Static SPA hosting, Firebase Auth, Cloud Firestore NoSQL DB.
- **What it CANNOT host on Spark (`$0`):**
  - **Cloud Storage for Firebase** (file attachments): Requires **Blaze** (billing-enabled) plan since September 2024; Spark bucket API calls fail with `402`/`403`.
  - **Cloud Functions** (background push reminders, webhooks, calendar sync, email-to-task): Requires **Blaze** plan.
  - **Go binary / SQLite:** Not supported on Firebase Hosting Spark.
- **Free-tier limits on Spark:**
  - **Firestore:** `1 GiB` stored data, `50,000` reads/day, `20,000` writes/day, `20,000` deletes/day, `10 GiB/month` egress. **Hard cutoff** when any daily/monthly quota is hit.
  - **Auth:** `50,000` MAUs (standard providers; **no SMS/Phone auth on Spark**; `3,000` DAU limit if upgraded to Identity Platform on Spark).
  - **Hosting:** `10 GB` storage, `360 MB/day` (~`10 GB/month`) transfer.
- **Billing requirement:** None on Spark; **credit card required for Blaze** (which Storage & Functions mandate).
- **Suitability for Kheyal:** **Unsuitable as primary backend** due to rewrite cost, loss of E2EE/CRDT/attachments on Spark, and hard `50k` reads/day ceiling.

### 1.7 Other Hosting Options Checked

| Provider | Official Docs (checked `2026-12-09`) | Persistent Disk on Free Tier? | Limits / Cost | Suitability |
| --- | --- | --- | --- | --- |
| **GitHub Free & GitHub Pages** | [GitHub Actions Billing](https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions), [GitHub Pages Limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | No (static sites only) | Public repos: unlimited CI minutes; Pages: `1 GB` site, `100 GB/mo` soft bandwidth (public repos only on Free). Private repos: `2,000` Linux CI min/mo. | **Ideal** for source control, CI/CD, and public static docs. |
| **Render** | [Render Pricing / Disks](https://render.com/docs/disks) | **No** (paid instances only, `$0.25/GB-mo`) | Free web service spins down after 15 min idle and **wipes ephemeral disk on restart**. | **Unsuitable** on Free tier for SQLite. |
| **Fly.io** | [Fly.io Pricing](https://fly.io/docs/about/pricing/) | Paid (`$0.15/GB-mo` provisioned) | Usage-billed per second; requires payment method; small always-on VM + 1 GB disk is typically a few USD/mo (check Fly calculator at deploy time). | Low-cost paid cloud container option, not guaranteed `$0`. |
| **Railway** | [Railway Pricing](https://docs.railway.com/reference/pricing/plans) | Usage-metered (`~$0.15/GB-mo`) | Free trial/limited credit (`$1–$5`); Hobby floor is `$5/mo`. | Low-cost paid option after trial, not `$0` long-term. |

## 2. Three Realistic Deployment Scenarios

### Scenario 1 — Personal / Local Use (Target: `$0/month`)

- **Setup:** Run Kheyal locally as a Go binary or Docker container on your personal computer, home PC, or Raspberry Pi (`~20–60 MB` RAM), plus optional **Cloudflare Pages** (`$0`) for static docs.
- **Sync & Mobile:** Use LAN access (`http://<local-ip>:8080`) or add **Cloudflare Tunnel** (`$0`) for HTTPS remote sync, PWA install, and Web Push across phone + laptop.
- **Limitations:** Sync server is only reachable while the host machine is powered on and online; **local offline edits in IndexedDB always work** and sync automatically once the machine is back online.

### Scenario 2 — Small Private Deployment (Family / Small Team, 2–15 Users; Target: `$0/month`)

- **Setup Option 2A (Home Hardware + Tunnel):** Always-on low-power home device (Raspberry Pi / mini-PC / NAS) + Docker + Cloudflare Tunnel (`$0/mo`, up to 50 Zero Trust Free users if adding Cloudflare Access, or Kheyal's built-in invitation/auth + TOTP/Passkeys).
- **Setup Option 2B (OCI Always Free VM):** Single ARM VM (`1–4` OCPUs, `6–24 GB` RAM, `50 GB` block volume) running Docker + Caddy HTTPS + automated encrypted off-site backups (e.g., WebDAV or Cloudflare R2 `10 GB` free tier).
- **Limitations:** Option 2A depends on home power/ISP uptime; Option 2B requires card verification at OCI signup, region capacity availability, and basic Linux/VM patching. Neither guarantees 99.99% commercial SLA.

### Scenario 3 — Public Multi-User Deployment (100–1,000+ Users; Lowest Sustainable Cost)

- **Setup:** Single small cloud VPS (e.g., 1–2 vCPU, 1–2 GB RAM, 20–40 GB SSD, typically `$4–$12/month` from standard VPS providers — verify exact current pricing at deployment time) running Kheyal in **`internal/host` multi-tenant mode** or single-server mode + Cloudflare DNS/CDN (`$0`) + off-site encrypted S3/R2 backups (Cloudflare R2 offers `10 GB/month` storage free tier) + optional free-tier transactional email (e.g., SMTP / Resend / Brevo free tiers) for password resets.
- **Static Docs / Marketing:** Cloudflare Pages (`$0/month`, unmetered bandwidth).
- **Why this scales cheaply:** Go + SQLite avoids per-read/per-write database metering (`$0` per op regardless of user activity), and one `1–2 GB` VPS easily serves hundreds of active accounts.
- **Limitations:** Vertical scaling ceiling of one host (`OPENTODO_HOST_MAX_OPEN` defaults to 500 concurrent open tenants); public operator bears VPS cost, uptime, abuse/rate-limit monitoring, and AGPL-3.0 Section 13 source availability obligations.
