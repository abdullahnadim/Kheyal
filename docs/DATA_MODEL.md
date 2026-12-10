---
title: Data Model
summary: "Verified existing data entities, SQLite tables, IndexedDB stores, op-log sync, conflict resolution, and backup/export."
audience: developer
section: Internals
specs: []
screens: []
order: 97
---
# Data Model & Storage Architecture (Verified Baseline)

This document records **only verified data structures** present in the repository as of Phase 0.1 (`v1.17.2`). No new schema or migration has been introduced.

## 1. Dual-Store Local-First Design

Data is divided cleanly into two categories:
1. **Synced Entities (23 entity types):** Stored in SQLite as an append-only operation log (`ops` + `op_scopes`) materialized into `scope_fields`, and stored locally on each device in IndexedDB via Dexie (`OpenTodoDB`, schema `v34`). Every write goes through `mutate()` (client) or `sync.Apply` / `sync.ApplyStrict` (server).
2. **Account, Security & Operational Metadata (Non-Op):** Stored in normalized SQLite tables only (users, sessions, tokens, passkeys, MFA, project membership, workspaces, audit chain, backups, webhooks, push subscriptions, integrations).

## 2. Core Synced Entities (`internal/sync/ops.go` & `web/src/lib/types.ts`)

Declared in `internal/sync/ops.go` (`Schema`), which generates `web/src/generated/opSchema.ts`:

| Entity | Key Fields | Ownership / Scope | Relationships |
| --- | --- | --- | --- |
| `task` | `title`*, `description`*, `notes_doc`*, `project_id`, `parent_id`, `section_id`, `priority` (1–4), `due` (`{date,time?,tz?}`), `deadline`, `start` (`YYYY-MM-DD` / `"someday"`), `evening`, `span`, `day_part`, `energy`, `sector`, `labels[]`, `blocked_by[]`, `recurrence`, `series_id`, `occurrence_date`, `split_from`, `assignee_id`, `rotation[]`, `habit`, `skipped`, `habit_tiny`*, `habit_anchor`*, `habit_graduated_at`, `habit_color`, `habit_target`, `habit_period`, `habit_amount`, `habit_step`, `habit_unit`*, `tiny`, `estimate_minutes`, `origin`*, `location`*, `note_mentions[]`, `fields.<id>`, `appends.<id>`*, `billable`, `billing_text`*, `request_status`, `requester`*, `workspace_id`, `position`, `created_at`, `completed_at`, `completed_by`, `deleted_at` | Personal (`user:<id>`) or Project (`project:<id>`) | Belongs to `project`, optional `section`, optional parent `task` (`parent_id`), optional `series_id` (`task`), `workspace_id`. |
| `project` | `name`*, `color`, `icon`, `position`, `archived`, `parent_id`, `description`*, `notes_doc`*, `workspace_id`, `flow_mode`, `status`, `reusable`, `aisles`, `no_next_action`, `billable`, `desk`, `created_at`, `deleted_at` | `user:<id>` or `project:<id>` (when shared) | Self-nested via `parent_id`; belongs to `workspace_id`. |
| `note` | `title`*, `description`*, `notes_doc`*, `project_id`, `workspace_id`, `labels[]`, `template`, `day` (`YYYY-MM-DD` for daily notes), `appends.<id>`*, `position`, `created_at`, `deleted_at` | `user:<id>` or `project:<id>` | Optional `project_id`, `workspace_id`, `labels[]`. |
| `section` | `name`*, `project_id`, `color`, `icon`, `flow_mode`, `aisle`, `position`, `created_at`, `deleted_at` | Project scope (`project:<id>`) | Fixed `project_id`. |
| `label` | `name`*, `color`, `workspace_id`, `group_by`, `sort_by`, `sort_dir`, `row_layout`, `hidden_props[]`, `manual_order[]`, `position`, `created_at`, `deleted_at` | Personal scope (`user:<id>`) | Scoped to `workspace_id`; referenced by `task.labels` / `note.labels`. |
| `view` | `name`*, `query`*, `kind`, `group_by`, `sort_by`, `sort_dir`, `pinned`, `color`, `icon`, `layout`, `show_completed`, `hidden_props[]`, `row_layout`, `card_notes`, `subtasks`, `panels[]`, `on_drop`, `manual_order[]`, `workspace_id`, `position`, `created_at`, `deleted_at` | Personal scope (`user:<id>`) | Saved queries and dashboard panels (`panels[]`). |
| `reminder` | `task_id`, `kind` (`relative`/`absolute`/`deadline`/`arrive`/`leave`), `offset_minutes`, `fire_at`, `radius_m`, `urgent`, `delivered_at`, `dismissed_at`, `created_at`, `deleted_at` | **Always personal** (`user:<id>`), even on shared tasks | Linked to `task_id`. |
| `comment` | `task_id`, `parent_id`, `body`*, `author_id`, `mentions[]`, `reactions.<uid>[]`, `guest_name`*, `page_id`, `visibility`, `created_at`, `edited_at`, `deleted_at` | Task's scope | Belongs to `task_id`, threaded via `parent_id`. |
| `attachment` | `task_id`, `comment_id`, `note_id`, `file_id`, `name`*, `mime`*, `size`, `sha256`, `url`*, `encrypted`, `author_id`, `created_at`, `uploaded_at`, `deleted_at` | Task/Note's scope | Metadata synced via ops; binary blobs stored separately in `<data>/attachments/`. |
| `time_entry` | `task_id`, `user_id`, `started_at`, `ended_at`, `device_id`, `note`*, `focus_mode`, `focus_session`, `planned_end_at`, `created_at`, `deleted_at` | Task's scope | Linked to `task_id` and `user_id`. |
| `habit_tally` | `series_id`, `date`, `device`, `count`, `created_at`, `deleted_at` | Habit series' scope | One row per `(series_id, date, device)` via deterministic `NameID`. |
| `field` | `name`*, `project_id`, `workspace_id`, `type` (`text`/`number`/`date`/`choice`/`link`/`checkbox`), `options`*, `position`, `created_at`, `deleted_at` | Project or Personal scope | Defines custom fields stored in `task.fields.<id>`. |
| `place` | `name`*, `address`*, `geo`*, `managed_by`, `position`, `created_at`, `deleted_at` | Personal scope | Saved locations referenced by tasks. |
| `rule` | `name`*, `enabled`, `trigger`, `condition`, `actions`, `steps`, `ai_apply`, `ai_budget`, `project_id`, `workspace_id`, `position`, `created_at`, `deleted_at` | Personal or Project scope | Automation rules & multi-step routines. |
| `frame` / `slot` | Calendar recurring frames (`weekdays`, `start`, `end`, `source`) & multi-task calendar slots (`date`, `start`, `minutes`, `task_ids[]`) | Personal scope | Overlaid on Day/Week calendar. |
| `objective` | `title`*, `period` (`YYYY-Qn`/`YYYY-Www`), `position`, `done_at`, `created_at`, `deleted_at` | Personal scope | Quarterly/weekly goals. |
| `theme` | `doc` (validated JSON theme doc <= 16 KB), `position`, `created_at`, `deleted_at` | Personal scope | Custom themes (always plaintext). |
| `form` | `project_id`, `name`*, `fields`*, `presets`, `confirmation`*, `redirect_url`, `origins[]`, `attachments`, `confirm_email`, `position`, `created_at`, `deleted_at` | Project scope | Service desk request forms (off by default). |
| `memory` | `text`*, `position`, `created_at`, `deleted_at` | Personal scope | Assistant memory items. |
| `project_prefs` | `feed_seen_at`, `reviewed_at`, `group_by`, `sort_by`, `sort_dir`, `row_layout`, `hidden_props[]`, `review_every`, `card_notes` | Personal scope (keyed by project id) | Per-user display/review prefs on a project. |
| `user_prefs` | `date_format`, `time_format`, `week_start`, `day_start`, `theme_mode`, `theme_accent`, `theme_accent_custom`, `theme_light`, `theme_dark`, `language`, `density`, `row_layout`, `full_titles`, `focus_*`, `habits`, `today_*`, `upcoming_*`, `inbox_*`, `priority_name_1..4`*, `daily_notes*`, `away`, `billing*`, etc. | Personal scope (`entityId = "me"`) | Per-account synced preferences. |
| `review` | `completed_at`, `daily_at`, `monthly_at`, `focus_date`, `focus`, `closed_at`, `tomorrow_note`*, `closed_day`, `carry_over`, `slots_date`, `slots`, `focus_slots` | Personal scope (`entityId = "me"`) | Review & daily focus state. |

*\* Fields marked with `*` are `Content: true` (`internal/e2ee/contentfields.go`) and are client-side encrypted when E2EE is enabled for personal data.*

## 3. SQLite Storage (`internal/store/migrations/`)

- **Engine:** Pure-Go `modernc.org/sqlite` with WAL mode (`synchronous=NORMAL`), one writer connection (`BEGIN IMMEDIATE`), and a query-only reader pool (`OpenReader`).
- **81 Migrations (`0001_init.sql`–`0081_form_pending.sql`), grouped by domain:**
  - **Sync Engine:** `ops` (`seq`, `user_id`, `op_id`, `entity`, `entity_id`, `field`, `value`, `ts`, `device`, `received_at`), `op_scopes`, `scope_fields` (materialized winners), `purges`.
  - **Sharing & Workspaces:** `project_scopes`, `project_grants`, `project_members`, `member_backfills`, `member_backfill_served`, `project_invites`, `member_invitations`, `workspaces`, `workspace_members`, `workspace_invites`, `groups`, `group_members`.
  - **Auth & Sessions:** `users`, `user_status`, `user_profiles`, `sessions`, `session_auth`, `session_oidc`, `session_wipe_keys`, `revoked_sessions`, `api_tokens`, `api_token_scopes`, `api_token_agent`, `api_token_admin`, `api_token_app`, `api_token_expiry`, `api_token_workspaces`, `app_passwords`, `app_password_scopes`, `app_password_events`, `passkeys`, `identities`, `mfa_totp`, `mfa_recovery_codes`, `trusted_devices`, `invitations`, `password_resets`, `signup_verifications`, `email_changes`, `encryption_keys`.
  - **Integrations, Delivery & Ops:** `settings`, `audit_events`, `audit_chain`, `backup_runs`, `limit_windows`, `notifications`, `push_subscriptions`, `apple_devices`, `notification_channels`, `notification_deliveries`, `webhooks`, `webhook_deliveries`, `import_jobs`, `import_items`, `caldav_resources_v2`, `dav_push_subscriptions`, `calendar_subscriptions`, `calendar_events`, `calsync_*`, `issue_connections`, `issue_links`, `rule_events`, `rule_runs`, `rule_step_runs`, `assistant_*`, `task_pages*`, `form_links`, `request_pages*`, `demo_*`.

## 4. Client IndexedDB Storage (`web/src/lib/db.ts`)

`OpenTodoDB` (`v34`) stores:
- **23 Synced Entity Tables:** `projects`, `tasks`, `labels`, `views`, `reminders`, `sections`, `fields`, `comments`, `prefs` (`project_prefs`), `userPrefs` (`user_prefs`), `attachments`, `review`, `timeEntries`, `places`, `rules`, `frames`, `slots`, `notes`, `themes`, `objectives`, `memories`, `habitTallies`, `forms`. Each row retains `_clock` (`Record<field, {ts, device}>`) and optional `_e2ee` metadata.
- **Local-Only Tables (Never Synced as Ops):** `outbox` (queued `OutboxOp` mutations), `meta` (device cursor, device id, collapse states), `activity` (derived local activity), `memberships`, `notifications`, `assistantThreads`, `assistantUndo`, `pickHistory`, `attachmentBlobs` (pending uploads), `calendarEvents`, `calendarSubscriptions`, `eventOutbox`, `focus` (`FocusState` working copy), `workspaces`, `workspaceMembers`, `groups`.

## 5. Synchronization & Conflict Resolution (`docs/sync.md`, `web/src/lib/sync.ts`)

1. **Local-First Mutation:** UI actions call `mutate()` / `mutateMany()` (`web/src/lib/ops.ts`), which stamps each field change with a **Hybrid Logical Clock (`hlc.ts`)** `{ts, device}`, updates IndexedDB immediately, and appends to `outbox`.
2. **Batch Exchange (`POST /api/v1/sync`):** Client pushes `outbox` ops and pulls ops since its last `seq` cursor. Server validates schema/permissions, inserts into `ops`, updates `scope_fields` by LWW, and returns accepted/refused ops + new ops.
3. **Deterministic LWW Convergence:** For any field, higher `ts` wins; ties break deterministically by lexicographically greater `device` ID. Deleting is a tombstone (`deleted_at`); permanent deletion from Trash removes ops and writes `purges` markers.
4. **Rich-Text CRDT (`Yjs`):** `notes_doc` holds `ydoc:v1:<base64>`. Incoming ops merge commutatively with local Yjs state (`applyOps`) and republish a new `(notes_doc, description)` pair only if the union adds unseen state.
5. **Live Wake-ups:** `GET /api/v1/sync/events` (SSE) sends cursor-only notifications to trigger an immediate sync cycle.

## 6. Data Ownership, Import/Export & Backup/Recovery

- **Exports (`GET /api/v1/export` + `web/src/lib/readableExport.ts`):**
  - Full `opentodo-export` v1 **JSON** (all 23 entity collections, including Trash).
  - **ZIP** export bundling JSON + attachment files.
  - **Decrypted Readable JSON** (when E2EE is on, assembled locally in browser without sending plaintext to server).
  - **Readable CSV** for Tasks and Notes (round-trippable for Tasks, with formula-injection quoting).
  - **Markdown Vault (`ot vault`)** via CLI (Phase 2 plans adding direct browser Markdown export).
- **Import (`internal/importer/`):** Preview + duplicate detection + single-step **Undo** for OpenTodo exports, CSV, Todoist, Notion, ICS, TickTick, Things, Microsoft To Do, etc.
- **Backups & Restore (`internal/backup/`):** SQLite consistent `VACUUM INTO` snapshots packed as `.tar.gz` (optionally encrypted with `OTBK1` Argon2id + AES-256-GCM) to local disk, S3 (SigV4), or WebDAV, with CLI (`opentodo restore`) and owner web-restore workflows.
