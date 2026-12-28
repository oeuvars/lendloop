# LendLoop — System Design

> Concise technical overview for human reviewers. Full spec (field-by-field schemas, wire payloads, edge cases, verification notes): [SYSTEM_DESIGN.agent.md](SYSTEM_DESIGN.agent.md).

## Architecture

```mermaid
flowchart LR
  B[Browser] --> N[Next.js App Router]
  B --> C[Clerk]
  B -- "WebSocket + Clerk JWT" --> F[Convex]
  F --> D[(Convex DB)]
  F -- "signed POST" --> W1[n8n: request-notification]
  W1 --> W3[n8n: deliver-notification]
  W2[n8n: overdue-reminders] -- "signed GET/POST" --> H[Convex /automation/*]
  W2 --> W3
  W3 -- "signed claim/result" --> H
  W3 --> M[SMTP / Mailpit]
  W4[n8n: error-handler] -- "signed POST failure" --> H
  B -- "ticketed PUT / GET" --> P[Photos Worker]
  F -- "signed DELETE" --> P
  P --> R[(R2)]
```

| Service | Owns | Does NOT own |
|---|---|---|
| **Next.js** | UI, routing, Clerk route gate (`src/proxy.ts`) | Business rules, RBAC |
| **Clerk** | Auth, sessions, JWT issuance | Roles, app data |
| **Convex** | All data, RBAC, loan rules, notification outbox, idempotency | Email transport |
| **n8n** | Templates, SMTP send, daily reminder cron, error reporting | Any business state |
| **Photos Worker + R2** | EXIF stripping, magic-byte validation, storage, deletion (optional) | Authorization, ownership, lifecycle |

### Trust boundaries
- **Browser is untrusted.** Every Convex public function runs through an auth wrapper (enforced by ESLint). UI hiding is cosmetic.
- **Public HTTP endpoints are signature-gated.** Both the n8n webhook and Convex `/automation/*` reject missing, invalid, or stale (`> 300s`) HMAC-SHA256 signatures with `401`.
- **n8n is semi-trusted.** It can only read overdue loans and write notification claim/result/failure records.
- **Photos Worker is public.** `PUT`/`DELETE` require a Convex-signed ticket scoped to one key + method (`300s` TTL). `GET` relies on unguessable UUID keys served only to signed-in users.

## Core Decisions

- **Convex is the sole system of record.** n8n holds no state and can be wiped/re-imported cleanly.
- **Roles live in Convex (`users.role`), not Clerk.** Read inside the same serializable transaction as every protected mutation — role changes take effect immediately.
- **At-most-once email delivery.** Unknown send outcomes transition to `unconfirmed` and are never retried automatically (prevents duplicates without a provider idempotency API).
- **Direct browser → Worker photo uploads.** Files never pass through Convex; Convex issues a signed `PUT` ticket and only attaches a listing after verifying the Worker's signed receipt.
- **Derived overdue state.** A loan is overdue when `status === "approved"` and `endDate < today` in `Asia/Kolkata`. Never stored as a status.

## Access Control

| Action | Public | User | Admin |
|---|---|---|---|
| Public catalog (`name`, `category`, `isOnLoan`) | yes | yes | yes |
| Browse full tools, availability, booked dates | no | yes | yes |
| Create / edit / remove listing | no | own | own (`remove`: any) |
| Upload tool photo | no | new / own tool | new / own tool |
| Borrow request / cancel | no | non-owned / own | non-owned / own |
| Approve / decline / mark returned | no | own tools | own tools |
| View loan | no | participant | all |
| Toggle Trusted Lender / view automation health | no | no | yes |

- Non-participants calling a loan mutation receive `NOT_FOUND` (no ID probing).
- Admin removals and Trusted Lender toggles write to `auditLog`.
- CLI-only internal/admin mutations: `users:promote`, `seed:fill`, `seed:standIn`, `seed:standDown`.

## Data Model

Uniqueness (`users.tokenIdentifier`, `notifications.key`) is enforced inside serializable Convex mutations.

| Table | Key fields & indexes | Notes |
|---|---|---|
| `users` | `tokenIdentifier` (`by_token`), `firstName`, `lastInitial`, `email`, `role`, `isTrustedLender` | Roles default to `"user"` |
| `tools` | `ownerId`, `name`, `category`, `condition`, `description`, `isListed`, `photo` | Removed listings stay for loan history (`isListed: false`) |
| `loans` | `toolId`, `lenderId`, `borrowerId`, `startDate`, `endDate`, `status` | Overdue derived at query time |
| `notifications` | `key` (`by_key`), `kind`, `loanId` (`by_loan`), `status`, `attempts`, `nextAttemptAt`, `claimedAt`, `claimedBy` (`by_claimedBy`) | Transactional outbox + idempotency ledger; stores no body or email |
| `photos` | `key` (`by_key`), `ownerId`, `toolId?`, `status` (`reserved` \| `attached` \| `discarded`), `ticketEndsAt`, `dueAt` (`by_dueAt`) | Tracks every R2 object until confirmed delete |
| Supporting | `automationFailures` (`by_executionId`), `automationHeartbeats` (`by_workflow`), `auditLog`, `communityDay` | Health metrics, admin trail, midnight query invalidation |

## Loan Lifecycle

```mermaid
stateDiagram-v2
  [*] --> requested: borrower requests
  requested --> approved: lender approves
  requested --> declined: lender declines or dates taken
  requested --> cancelled: borrower cancels
  requested --> expired: start date passes (10m cron)
  approved --> cancelled: borrower cancels before start
  approved --> returned: lender marks returned
```

- **Request rules:** borrower ≠ owner, tool is listed, `startDate >= today`, range `<= 14` days, starts within `60` days, no duplicate open request on same tool, max `5` open requests total, no overlap with an approved unreturned loan.
- **Approval rules (atomic):** no overlapping approved/unreturned loan (overdue loans occupy through today). Overlapping `requested` loans auto-decline in the same transaction with notifications. Serializable execution prevents double-booking races.
- **Listing removal:** owner blocked if approved/unreturned loan exists. Admin can always remove (open loans remain tracked until returned). Open requests auto-decline and photos are discarded.

## Automation & Idempotency

```mermaid
stateDiagram-v2
  [*] --> queued: loan mutation commits
  [*] --> claimed: n8n claims reminder key
  queued --> dispatched: n8n returns 202
  queued --> dead: retries exhausted / 401
  dispatched --> claimed: n8n claims key
  dispatched --> dead: never claimed
  claimed --> sent: result=sent
  claimed --> failed: result=failed (proven unsent)
  claimed --> unconfirmed: result=unknown or 15m timeout
  unconfirmed --> sent: late result=sent
  unconfirmed --> failed: late result=failed
  failed --> claimed: retried
  failed --> dead: retries exhausted
```

- **Claim gate:** only `queued`, `dispatched`, `failed`, or a new reminder key can be claimed. `claimed`, `sent`, `unconfirmed`, and `dead` refuse claims.
- **Result ownership:** `executionId` from the claim must match on `result` writes, so a stale failure cannot overwrite a newer claim. `sent` is terminal.
- **Reminder policy (checked in Convex):** overdue, `< 6` reminders total, no `claimed`/`sent`/`unconfirmed` reminder in the last `2` community calendar days. Re-verified at claim time so returned tools are skipped.

### HMAC Signing Contract

All receivers enforce HMAC-SHA256, constant-time comparison (including double-HMAC in n8n), `<= 300s` clock skew, and dual-secret acceptance during rotation.

| Direction | Secret | Signed bytes | Headers |
|---|---|---|---|
| Convex → n8n | `CONVEX_TO_N8N_SECRET` | Raw JSON body (`sentAt` inside) | `X-LendLoop-Signature: v1=<hex>` |
| n8n → Convex | `N8N_TO_CONVEX_SECRET` | `<ts>.<METHOD>.<path+query>.<rawBody>` | `X-LendLoop-Timestamp`, `X-LendLoop-Signature` |
| Convex → Photos Worker | `PHOTOS_SECRET` | `<ts>.<METHOD>.<path>` | `X-LendLoop-Timestamp`, `X-LendLoop-Signature` |
| Photos Worker → Convex | `PHOTOS_SECRET` | `stored.<key>.<w>x<h>` | `receipt` field (single-use) |

### Endpoints (n8n → Convex)

| Endpoint | Purpose |
|---|---|
| `GET /automation/loans/overdue` | Lists loans due a reminder today; updates heartbeat |
| `POST /automation/notifications/claim` | `{ key, executionId }` → `{ claimed, reason? }` |
| `POST /automation/notifications/result` | `{ key, executionId, outcome, channel, error? }` (idempotent) |
| `POST /automation/failures` | Error workflow report (upserted on `executionId`) |

### Failure Handling & Retries

| Layer | Behavior |
|---|---|
| Convex dispatch | Immediate attempt + backoff (`30s`, `2m`, `10m`, `1h`), `dead` after 5 attempts or immediate on non-retryable `4xx` (`401`). Retries `404`/`408`/`425`/`429`. |
| Convex sweep (5m cron) | Re-dispatches `queued`, unclaimed `dispatched`, and `failed` rows past `nextAttemptAt`. Moves `claimed` > 15m with no result to `unconfirmed`. |
| n8n send | **Zero retries per claim** (prevents duplicate send after SMTP timeout). |
| n8n crash | `error-handler` posts to `/automation/failures`; Convex moves `claimed` to `failed` if pre-send, or `unconfirmed` if post-send. |
| Dead n8n | Admin health view flags heartbeat older than `26h`. |

## Security & Data Minimization

- **Minimal PII:** first name, last initial, email, Clerk ID, optional photos. No phone numbers or addresses.
- **Email visibility:** shown only to admins and the counterparty of an `approved` loan.
- **Lending history:** lenders see a requester's return/late counts **only on that lender's own tools**; cross-lender history is admin-only.
- **Payload hygiene:** n8n receives only recipient first name/email, tool name, dates, and deep link. `notifications` stores no text/emails. Emails are redacted from failure messages before reaching Convex. Convex logs only function name, actor ID, and result code.
- **Photo safety:** magic-byte validated (JPEG / still WebP), EXIF stripped, size-capped (`2 MB / 1200px` + `200 KB / 256px`), immutable keys, served with `nosniff` + restrictive CSP, orphaned uploads deleted after ~1h.
- **Headers & rate limits:** strict CSP/security headers in `next.config.ts`; per-user caps enforced with `@convex-dev/rate-limiter`.

## Production Delta

1. **Hosting:** Convex Cloud, Vercel, n8n queue mode (Postgres + Redis + 2+ workers), separate staging/prod CI deploys.
2. **Email:** Provider HTTP API with notification key as idempotency key (allows safely retrying `unconfirmed` rows inside e.g. Resend's 24h window). Add SPF/DKIM/DMARC, bounce handling, unsubscribe links, preferences.
3. **Ops:** Sentry + Datadog log drain, paging alerts (`dead` rows, stale heartbeat, error spikes), scheduled Convex exports with restore drills.
4. **Hardening:** Managed secret store + scheduled rotation, WAF + edge rate limits, Clerk `user.updated`/`user.deleted` webhooks (anonymize + close open loans), retention cleanup jobs.
5. **Scale:** Maintained availability index past ~5,000 listings; per-community timezone for multi-neighborhood support; Workers paid plan or cache purge past 100k reads/day.
