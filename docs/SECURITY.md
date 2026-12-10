---
title: Security Architecture
summary: "Verified implemented security controls, E2EE model, API hardening, known risks, and Phase 1–4 recommendations."
audience: developer
section: Internals
specs: []
screens: []
order: 98
---
# Security Architecture & Hardening Baseline (Phase 0.1)

This document separates **currently implemented controls** (verified in code) from **known risks** and **recommended improvements** for Kheyal.

## 1. Implemented Protections (Verified in Repository)

### 1.1 Authentication & Credentials (`internal/auth/`)
- **Password Hashing (`internal/auth/password.go`):** Argon2id (`m=19456` / 19 MiB, `t=2`, `p=1`, `salt=16B`, `key=32B`), max length 1,024 bytes, concurrency-bounded `hashSlots`, constant-time comparison, and `dummyHash` verification on unknown accounts to mitigate timing enumeration.
- **Sessions:** 256-bit random secrets stored hashed (`sessions.token_hash`), delivered as `HttpOnly`, `SameSite=Lax` cookies (`Secure` when `OPENTODO_BASE_URL` or forwarded proto is HTTPS). Revoked sessions support remote device local-wipe proof (`session_wipe_keys`, `revoked_sessions`).
- **Multi-Factor & Passwordless:** Optional or policy-enforced TOTP (RFC 6238, HMAC-SHA1) with 10 hashed single-use recovery codes (`mfa_totp`, `mfa_recovery_codes`) and optional WebAuthn Passkeys (`internal/webauthn`, ES256/Ed25519/RS256).
- **Single Sign-On (`internal/oidc`):** OpenID Connect Authorization Code + PKCE (S256), JWKS verification rejecting `none`/HMAC algorithms, signed flow cookie, and strict owner/admin/MFA linking protections.
- **Scoped API Tokens:** 256-bit hashed tokens shown once, enforced by scope (`full`, `read`, `agent`, `admin`, `app`) and optional workspace restrictions (`api_token_workspaces`).

### 1.2 Authorization & Route Policies (`internal/httpapi/policy.go`, `middleware.go`)
- **Default-Deny Route Wrapper:** Every HTTP route must register via `routes.handle(pattern, policy, handler)` declaring `signedIn`, `adminsOnly`, `ownerOnly`, or `public("reason")`. `policy_test.go` fails on unregistered raw `ServeMux.Handle` calls.
- **Step-Up Freshness:** Sensitive credential/admin routes require a session authenticated/reconfirmed within 10 minutes (`FreshWindow`) or an `admin`-scoped token.
- **Cross-Site Protection (`cookieWriteAllowed`):** State-changing cookie requests must match `Origin` (and `OPENTODO_BASE_URL` host to prevent DNS rebinding), else pass `Sec-Fetch-Site: same-origin` or non-form `application/json` checks. No CORS headers unless `OPENTODO_CORS_ORIGINS` is explicitly configured (and never `Access-Control-Allow-Credentials`).

### 1.3 HTTP Hardening & Outbound SSRF Guard (`internal/httpapi/middleware.go`, `internal/outbound/`)
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`, `Permissions-Policy: camera=(), geolocation=(self)`, `Strict-Transport-Security: max-age=31536000` (on HTTPS), and strict `Content-Security-Policy` on non-API routes.
- **SSRF Protection (`internal/outbound`):** User/admin-configured outbound URLs (webhooks, push, calendar subscriptions, issue connections, compatible AI endpoints) validate scheme (`http`/`https`), block loopback/private/link-local/metadata/CGNAT/ULA/multicast IPs by default, disable redirects, and pin connections to the checked IP.
- **Rate Limiting (`internal/ratelimit`):** Persistent SQLite-backed sliding/fixed windows (`limit_windows`, keys salted per DB) across login, registration, passkeys, MFA, comments, and API abuse vectors.

### 1.4 End-to-End Encryption (`web/src/lib/crypto.ts`, `e2ee.ts`, `internal/e2ee/`)
- **Client-Side Web Crypto:**
  - Account Data Encryption Key (DEK): 256-bit random `AES-256-GCM` key kept non-extractable in IndexedDB when unlocked.
  - Key Wrapping: `AES-KW` (RFC 3394) under a `PBKDF2-HMAC-SHA-256` (`600,000` iterations, 16-byte random salt, min 12-char passphrase, bounded `600,000–10,000,000`) and a 256-bit HKDF-derived recovery key.
  - Field Ciphertext: `enc:v1:` and rollback-stamped `enc:v2:` envelopes binding AAD to `(entity, entityId, field[, stamp])`.
  - Attachments: 1 MiB chunked `AES-256-GCM` (`OTAT1` header).
- **Tamper-Evident Audit Log (`internal/audit`, `0060_audit_chain.sql`):** Hash-chained security event log (`GET /api/v1/audit/verify`) recording auth/admin events with strict allow-lists so task content is never logged.
- **Secret Files & Backups:** OIDC, backup, AI, and channel secrets reside in `0600` files under `<data>/secrets/` outside the SQLite database and backup archives. Encrypted backups use `OTBK1` (Argon2id + AES-256-GCM).
- **Signed App Code (`internal/websign`, `web/src/lib/appCode.ts`):** Builds emit `app-manifest.json` with SHA-256 hashes of all web assets verified by the Service Worker (currently in report-only mode).

## 2. Known Risks & Architectural Limits

1. **Web-Delivered E2EE Trust Boundary:** Because the browser downloads JavaScript from the server, a compromised server can serve tampered JS to capture passphrases. (`websign` mitigates this only once enforced with Kheyal's own keys.)
2. **Metadata Visibility Under E2EE:** Even with E2EE enabled, due dates, priorities, labels IDs, counts, timestamps, project IDs, and shared projects remain plaintext on the server.
3. **Cloudflare Tunnel TLS Termination (Approach C):** If using Cloudflare Tunnel, HTTPS terminates at Cloudflare's edge before re-encrypting to `cloudflared` (and plaintext content without E2EE is technically inspectable at Cloudflare's edge). Enabling E2EE protects personal task/note text even from edge proxies.
4. **Local Device Boundary:** Unlocked IndexedDB holds plaintext data and the DEK; shared devices require signing out (`clearLocalData()`) or using E2EE lock.
5. **Untested Go Security Suites Locally:** `policy_test.go`, `route_matrix_test.go`, `security_headers_test.go`, and `gosec` have not yet executed on this workstation because Go is missing locally.

## 3. Recommended Security Improvements for Kheyal (Phases 1–4)

- **[Phase 1 — Mandatory for Rebrand]:** Generate dedicated Kheyal ECDSA P-256 signing keys (`cmd/websign`) or configure clean reporting so users do not see upstream OpenTodo key mismatch warnings.
- **[Phase 1]:** Ensure `OPENTODO_TRUSTED_PROXIES=cloudflare` and `OPENTODO_BASE_URL` configuration are clearly surfaced in Kheyal's setup docs when deploying behind Cloudflare Tunnel.
- **[Phase 4]:** Run full Go security/policy test suites (`policy_test.go`, `route_matrix_test.go`, `gosec`) in Linux CI / local Go environment after every Phase 1–3 change.
- **[Phase 4]:** Enforce safe Markdown/link sanitization review on any new Dashboard or Note preview components (never inject raw HTML).
- **[Phase 4 — Optional]:** Evaluate enforcing `websign` refusal mode (beyond report-only) once Kheyal release signing is automated in CI.
