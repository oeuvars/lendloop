# LendLoop system design

> Short technical overview for human reviewers. The full specification (field-by-field schemas, wire payloads, edge cases, and verification notes) is in [system-design.agent.md](system-design.agent.md).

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

| Service | Owns | Does not own |
|---|---|---|
| Next.js | UI, routing, Clerk route gate (`src/proxy.ts`) | Business rules, RBAC |
| Clerk | Auth, sessions, JWT issuance | Roles, app data |
| Convex | All data, RBAC, loan rules, notification outbox, idempotency | Email transport |
| n8n | Templates, SMTP send, daily reminder cron, error reporting | Any business state |
| Photos Worker and R2 | EXIF stripping, magic-byte checks, storage, deletion (optional) | Authorization, ownership, lifecycle |

### Trust boundaries

- The browser is untrusted. Every public Convex function runs through an auth wrapper enforced by ESLint, so hiding buttons in the UI is cosmetic.
- The n8n webhook and Convex `/automation/*` routes are public URLs. Both reject missing, invalid, or stale (`> 300s`) HMAC-SHA256 signatures with `401`.
- n8n can read overdue loans and write notification claim, result, and failure records, and nothing else.
- The Photos Worker is public. `PUT` and `DELETE` require a Convex-signed ticket scoped to one key and method (`300s` TTL). `GET` relies on random UUID keys returned only to signed-in users.

## Core decisions

- Convex is the only system of record. n8n keeps no state and can be wiped and re-imported without losing data.
- Roles live in Convex (`users.role`), not in Clerk. Protected mutations read the role inside the same serializable transaction, so role changes apply on the next call.
- Email delivery is at-most-once. Unknown send outcomes become `unconfirmed` and are never retried automatically, which prevents duplicates while there is no provider idempotency API.
- The browser uploads photos straight to the Photos Worker using a Convex-signed `PUT` ticket, and Convex attaches the photo only after verifying the Worker's signed receipt. Files never pass through Convex.
- Overdue is derived at query time (`status === "approved"` and `endDate < today` in `Asia/Kolkata`) and is never stored as a status.

## Access control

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

- Non-participants who call a loan mutation get `NOT_FOUND` so IDs cannot be probed.
- Admin listing removals and Trusted Lender toggles write rows to `auditLog`.
- CLI-only mutations are `users:promote`, `seed:fill`, `seed:standIn`, and `seed:standDown`.

## Data model

Convex has no unique constraints, so uniqueness on `users.tokenIdentifier` and `notifications.key` is enforced inside serializable mutations.

| Table | Key fields and indexes | Notes |
|---|---|---|
| `users` | `tokenIdentifier` (`by_token`), `firstName`, `lastInitial`, `email`, `role`, `isTrustedLender` | Roles default to `"user"` |
| `tools` | `ownerId`, `name`, `category`, `condition`, `description`, `isListed`, `photo` | Removed listings stay for loan history (`isListed: false`) |
| `loans` | `toolId`, `lenderId`, `borrowerId`, `startDate`, `endDate`, `status` | Overdue is derived at query time |
| `notifications` | `key` (`by_key`), `kind`, `loanId` (`by_loan`), `status`, `attempts`, `nextAttemptAt`, `claimedAt`, `claimedBy` (`by_claimedBy`) | Transactional outbox and idempotency ledger; stores no body or email |
| `photos` | `key` (`by_key`), `ownerId`, `toolId?`, `status` (`reserved` \| `attached` \| `discarded`), `ticketEndsAt`, `dueAt` (`by_dueAt`) | Tracks every R2 object until confirmed deletion |
| Supporting | `automationFailures` (`by_executionId`), `automationHeartbeats` (`by_workflow`), `auditLog`, `communityDay` | Health metrics, admin trail, midnight query invalidation |

## Loan lifecycle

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

A new request requires that the borrower does not own the tool and the tool is listed. `startDate` must be today or later, the range can be at most `14` days, and it must start within `60` days. Borrowers can have one open request per tool and at most `5` open requests in total, and the dates cannot overlap an approved unreturned loan.

Approval checks inside one serializable mutation that no approved unreturned loan overlaps the range (overdue loans occupy every day up to today). Any overlapping `requested` loans move to `declined` in the same transaction, each with its own notification. Serializable execution prevents concurrent double bookings.

Owners cannot remove a listing while an approved unreturned loan exists. Admins can remove a listing at any time, keeping open loans tracked until returned. In both cases, open requests are declined and the listing's photo is discarded.

## Automation and idempotency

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

- Only `queued`, `dispatched`, `failed`, or a new reminder key can be claimed. `claimed`, `sent`, `unconfirmed`, and `dead` refuse claims.
- Writes to `result` must match the `executionId` stored during the claim, so a late failure cannot overwrite a newer claim. `sent` is terminal.
- Convex sends a reminder when a loan is overdue, has fewer than `6` reminders total, and has no `claimed`, `sent`, or `unconfirmed` reminder from the last `2` community calendar days. It checks again at claim time so returned tools get skipped.

### HMAC signing contract

Every receiver verifies HMAC-SHA256 in constant time (using double-HMAC in n8n), enforces `<= 300s` clock skew, and accepts both current and previous secrets during rotation.

| Direction | Secret | Signed bytes | Headers |
|---|---|---|---|
| Convex to n8n | `CONVEX_TO_N8N_SECRET` | Raw JSON body (`sentAt` inside) | `X-LendLoop-Signature: v1=<hex>` |
| n8n to Convex | `N8N_TO_CONVEX_SECRET` | `<ts>.<METHOD>.<path+query>.<rawBody>` | `X-LendLoop-Timestamp`, `X-LendLoop-Signature` |
| Convex to Photos Worker | `PHOTOS_SECRET` | `<ts>.<METHOD>.<path>` | `X-LendLoop-Timestamp`, `X-LendLoop-Signature` |
| Photos Worker to Convex | `PHOTOS_SECRET` | `stored.<key>.<w>x<h>` | `receipt` field (single-use) |

### Endpoints from n8n to Convex

| Endpoint | Purpose |
|---|---|
| `GET /automation/loans/overdue` | Lists loans due a reminder today and updates the heartbeat |
| `POST /automation/notifications/claim` | `{ key, executionId }` returns `{ claimed, reason? }` |
| `POST /automation/notifications/result` | `{ key, executionId, outcome, channel, error? }` (idempotent) |
| `POST /automation/failures` | Error workflow report, upserted on `executionId` |

### Failure handling and retries

| Layer | Behavior |
|---|---|
| Convex dispatch | Immediate attempt, then backoff at `30s`, `2m`, `10m`, and `1h`. Marks `dead` after 5 attempts or immediately on non-retryable `4xx` (`401`). Retries `404`, `408`, `425`, and `429`. |
| Convex sweep (5m cron) | Re-dispatches `queued`, unclaimed `dispatched`, and `failed` rows past `nextAttemptAt`. Moves `claimed` rows older than 15 minutes with no result to `unconfirmed`. |
| n8n send | Zero retries per claim so an SMTP timeout cannot trigger a duplicate email. |
| n8n crash | `error-handler` posts to `/automation/failures`. Convex moves `claimed` to `failed` if the crash happened before sending, or `unconfirmed` if it happened after. |
| Dead n8n | The admin health view flags a heartbeat older than `26h`. |

## Security and data minimization

- Personal data is limited to first name, last initial, email, Clerk ID, and optional listing photos. The app collects no phone numbers or home addresses.
- Email addresses are visible only to admins and the other party of an `approved` loan.
- Lenders see a requester's return and late counts for that lender's own tools only. Cross-lender history is admin-only.
- n8n receives only the recipient's first name and email, the tool name, loan dates, and a deep link. The `notifications` table stores no message text or email addresses, failure text has emails redacted before reaching Convex, and Convex logs contain only the function name, actor ID, and result code.
- The Photos Worker validates file bytes (JPEG and still WebP only), strips EXIF data, caps sizes at `2 MB / 1200px` and `200 KB / 256px`, writes immutable keys, and serves files with `nosniff` and a restrictive CSP. Orphaned uploads are deleted after about an hour.
- `next.config.ts` sets CSP and security headers, and `@convex-dev/rate-limiter` enforces per-user rate limits.

## Production changes

1. Move hosting to Convex Cloud, Vercel, and n8n queue mode (Postgres, Redis, and at least two workers), with separate staging and production environments deployed from CI.
2. Send email through a provider HTTP API using the notification key as the idempotency key so `unconfirmed` rows can retry safely inside the provider's dedup window (24 hours on Resend). Add SPF, DKIM, DMARC, bounce handling, unsubscribe links, and notification preferences.
3. Add Sentry, a Datadog log drain, paging alerts for `dead` rows, stale heartbeats, and error spikes, plus scheduled Convex exports with restore drills.
4. Put secrets in a managed store with scheduled rotation, add a WAF and edge rate limits, handle Clerk `user.updated` and `user.deleted` webhooks (anonymize users and close open loans), and add retention cleanup jobs.
5. Maintain an availability index past roughly 5,000 listings, add per-community timezones for multiple neighborhoods, and upgrade to the Workers paid plan or cache purges past 100k reads a day.
