# LendLoop

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/lockup-dark.svg">
  <img src="brand/lockup-color.svg" alt="LendLoop" height="64">
</picture>

Neighborhood tool-lending board built with Next.js, Clerk, Convex, and n8n. Neighbors list tools, request date ranges, approve/decline loans, and get email notifications and daily overdue reminders via n8n.

See [system-design.md](system-design.md) for the concise architecture overview, or [system-design.agent.md](system-design.agent.md) for the full agent/contributor specification.

## Stack

| Part | Role |
|---|---|
| Next.js 16, React 19, Tailwind CSS 4 | Frontend and routing |
| Clerk | Auth and sessions |
| Convex | Database, RBAC, business logic, notification queue |
| n8n 2 | Email workflows and daily overdue schedule |
| Mailpit | Local SMTP sink |
| Cloudflare Workers + R2 | Optional tool photo uploads |
| TypeScript, Vitest, Playwright, k6 | Types, unit/integration, E2E, load tests |

## Architecture

![LendLoop architecture](docs/architecture.png)

- **Web → Convex:** Browser sends a Clerk token over WebSocket. Convex enforces all auth and RBAC; UI hiding is cosmetic.
- **Request notifications (push):** Loan mutations write a `notifications` row in the same transaction. A Convex action posts an HMAC-signed event to n8n. n8n claims the row in Convex before sending; unknown send outcomes stay `unconfirmed` so nothing sends twice.
- **Overdue reminders (pull):** n8n runs daily at 09:00 `Asia/Kolkata`, fetches overdue loans from Convex, then claims and emails each borrower through the same path.
- **Fault isolation:** n8n holds no business state. Lending keeps working if n8n or SMTP is down.
- **Photos (optional):** Convex signs a ticket, the browser uploads directly to the Cloudflare Worker (strips EXIF, stores in R2, returns a signed receipt), and Convex attaches the receipt. Files never pass through Convex.

| Path | Contents |
|---|---|
| `convex/` | Schema, queries/mutations/actions, domain services (`convex/model/`) |
| `workers/photos/` | Cloudflare Worker for R2 uploads, reads, deletes |
| `shared/` | Shared types, limits, HMAC signer, photo message contracts |
| `src/app/` | App Router routes and dev-only `/styleguide` |
| `src/components/` | `shell/`, `ui/`, `home/`, `tools/`, `loans/`, `listings/`, `admin/` |
| `src/lib/` | Pure logic (dates, booking rules, copy, sorting, URLs) |
| `n8n/workflows/` | Exported workflows (`request-notification`, `overdue-reminders`, `deliver-notification`, `error-handler`) |
| `scripts/` | Setup, n8n import, webhook verifier, secret scanner |
| `e2e/` | Playwright (functional, axe, visual), automation, and k6 load tests |
| `art/`, `brand/` | Blender tool render sources and logo assets |

## Routes

Signed-in pages use a 3-pane layout (sidebar, list, detail) at `>= 64rem`, collapsing to list-or-detail on mobile. Selection lives in the URL.

| Route | Purpose |
|---|---|
| `/` | Public tool list (name, category, availability only) |
| `/sign-in` | Clerk sign-in / sign-up |
| `/home` | Today's summary, pending requests, upcoming loans, free tools |
| `/tools`, `/tools/<tool>` | Catalog with `?category=` filter and borrow request calendar |
| `/listings`, `/listings/new`, `/listings/<tool>` | Manage own listings |
| `/requests`, `/requests/<loan>` | Outgoing borrow requests |
| `/incoming`, `/incoming/<loan>` | Incoming requests on own tools |
| `/admin/loans` | All loans (`/admin` redirects here) |
| `/admin/listings`, `/admin/listings/<tool>` | Remove any listing |
| `/admin/lenders`, `/admin/lenders/<user>` | Toggle Trusted Lender |
| `/admin/automation` | Email delivery counts, schedules, recent failures |

`src/proxy.ts` gates signed-in routes behind Clerk; Convex rejects non-admin callers on admin functions. `/styleguide` and `/styleguide/sample/loans` are dev-only (404 in production).

## Local setup

Requires **Node.js 22.21.1**, **pnpm 11.1.2**, and **Docker Compose**. Only Clerk runs in the cloud; ports `3210` and `3211` must be free.

### 1. Install and configure env

```bash
pnpm install
cp .env.example .env
```

### 2. Configure Clerk

1. Create a Clerk app named `LendLoop` with email + password sign-in.
2. Require first and last name at sign-up (Convex rejects tokens without an email).
3. Activate the **Convex** integration. *(If `.clerk/` already exists, run `pnpx clerk@latest auth login` to claim the dev instance; it uses a `convex` JWT template until you activate the integration.)*
4. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `CLERK_JWT_ISSUER_DOMAIN` in `.env`.

### 3. Generate secrets and start containers

```bash
node scripts/setup/index.ts n8n
docker compose up -d
```

Writes signing secrets to `.env` and creates gitignored credentials + encryption key in `n8n/credentials/`. `n8n-init` imports and publishes workflows before n8n starts.

### 4. Deploy Convex functions

```bash
docker compose exec backend ./generate_admin_key.sh
```

Copy the full second line (including prefix before `|`) into `.env` as `CONVEX_SELF_HOSTED_ADMIN_KEY`, then:

```bash
node scripts/setup/index.ts convex
pnpx convex deploy --env-file .env
```

> Always pass `--env-file .env` to Convex commands so `.env.local` cannot redirect to another deployment.

### 5. Seed demo data (optional, before first sign-in)

```bash
pnpx convex run --env-file .env seed:fill
```

Adds 5 fictional neighbors (`Archer` [admin], `Barbarian`, `Healer`, `Dragon`, `Witch`), tools, and sample loans without sending emails. Refuses to run on a non-empty database.

### 6. Start Next.js

```bash
pnpm dev
```

| Service | URL |
|---|---|
| LendLoop | http://localhost:3000 |
| Mailpit | http://localhost:8025 |
| n8n | http://localhost:5678 |
| Convex dashboard | http://localhost:6791 |

## Common tasks

### Promote an admin

Sign in once, then run (no browser-callable function changes roles):

```bash
pnpx convex run --env-file .env users:promote '{"email":"you@example.com"}'
```

### Stand in for a demo neighbor

Sign in once with a `+clerk_test` address, then swap in/out:

```bash
pnpx convex run --env-file .env seed:standIn '{"email":"you+clerk_test@example.com","for":"Barbarian"}'
pnpx convex run --env-file .env seed:standDown '{"for":"Barbarian"}'
```

### Verify webhook signatures

```bash
node scripts/webhook-check/index.ts
```

Sends signed and unsigned payloads to n8n and asserts `202` / `401`.

### Edit, export, and reload n8n workflows

Strip owner metadata from raw exports and scan before committing:

```bash
jq --tab '{id,name,active:false,nodes,connections,settings,pinData,meta,tags}' raw.json > n8n/workflows/<name>.json
node scripts/secret-scan/index.ts
```

Reload into n8n (stop first so only `n8n-init` writes to the DB):

```bash
docker compose stop n8n && docker compose up -d n8n
```

> If you wipe the n8n volume, wipe the Convex volume too — execution IDs restart at `1` and Convex matches reports by execution ID.

### Rotate signing secrets

- **Convex → n8n:** Move `CONVEX_TO_N8N_SECRET` to `CONVEX_TO_N8N_SECRET_PREVIOUS` (blank the first) → run `node scripts/setup/index.ts n8n`, `docker compose up -d`, `node scripts/setup/index.ts convex` → blank `_PREVIOUS` and repeat the first two.
- **n8n → Convex:** Move `N8N_TO_CONVEX_SECRET` to `N8N_TO_CONVEX_SECRET_PREVIOUS` (blank the first) → run `node scripts/setup/index.ts n8n`, `node scripts/setup/index.ts convex`, `docker compose up -d` → blank `_PREVIOUS` and rerun `convex`.

### Optional: enable tool photos (Cloudflare R2 + Worker)

Without `PHOTOS_URL` and `PHOTOS_SECRET`, the upload field stays hidden.

```bash
pnpm dlx wrangler@4 login
pnpm dlx wrangler@4 r2 bucket create lendloop-tool-photos
openssl rand -hex 32 # set as PHOTOS_SECRET in .env

secrets="$(mktemp)"
grep '^PHOTOS_SECRET=' .env > "$secrets"
(cd workers/photos && pnpm dlx wrangler@4 deploy --route "<host>/photos/*" --secrets-file "$secrets")
rm "$secrets"
```

Set `PHOTOS_URL=https://<host>/photos` (no trailing slash) in `.env`, run `node scripts/setup/index.ts convex`, and restart Next.js.

- **No custom domain:** set `workers_dev: true` in `workers/photos/wrangler.jsonc`, deploy without `--route`, and use `https://lendloop-photos.<subdomain>.workers.dev/photos`.
- **Rotate secret:** update `.env`, run `pnpm dlx wrangler@4 secret put PHOTOS_SECRET` inside `workers/photos/`, then rerun `node scripts/setup/index.ts convex`.
- **Disable:** blank both `PHOTOS_URL` and `PHOTOS_SECRET`, rerun `node scripts/setup/index.ts convex`, and restart Next.js (existing objects remain in R2 until re-enabled).

## Environment variables

See `.env.example` for defaults. Re-run `node scripts/setup/index.ts convex` after editing Convex variables.

| Variable | Consumer | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Next.js / browser | Convex API URL |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js / browser | Clerk publishable key |
| `CLERK_SECRET_KEY` | Next.js server | Clerk secret key |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | Accepted Clerk token issuer |
| `APP_BASE_URL` | Convex, Next.js build | Base URL for email links, logo, and OG images |
| `APP_BASE_URL_PREVIOUS` | Next.js build | Optional old origin redirected to `APP_BASE_URL` |
| `N8N_LOAN_EVENTS_WEBHOOK_URL` | Convex | n8n webhook URL for loan events |
| `CONVEX_TO_N8N_SECRET` | Convex, n8n credential | HMAC secret (Convex → n8n) |
| `N8N_TO_CONVEX_SECRET` | Convex, n8n credential | HMAC secret (n8n → Convex) |
| `CONVEX_TO_N8N_SECRET_PREVIOUS` | n8n credential | Retired secret accepted during rotation |
| `N8N_TO_CONVEX_SECRET_PREVIOUS` | Convex | Retired secret accepted during rotation |
| `CONVEX_SITE_URL` | n8n | Convex HTTP actions base URL |
| `NOTIFICATION_FROM_EMAIL` | n8n | Outbound sender address |
| `OPS_ALERT_EMAIL` | n8n | Error workflow alert recipient |
| `N8N_ENCRYPTION_KEY_FILE` | n8n | Mounted encryption key path |
| `PHOTOS_URL` | Next.js, Convex | Photos Worker URL ending in `/photos` (blank disables) |
| `PHOTOS_SECRET` | Convex, Worker secret | HMAC secret for upload tickets, receipts, deletes |
| `GENERIC_TIMEZONE` | n8n | Cron timezone (must match `COMMUNITY.TIME_ZONE` in `shared/constants.ts`) |
| `CONVEX_SELF_HOSTED_URL` | Convex CLI | Local backend URL |
| `CONVEX_SELF_HOSTED_ADMIN_KEY` | Convex CLI | Local backend admin key |

## Security and data minimization

- **Access control:** Every browser-callable Convex function uses an auth wrapper (enforced by ESLint). Roles are read from Convex inside each transaction. Acting user comes from the verified token only. Non-participants receive `NOT_FOUND` on loan mutations regardless of whether the ID exists. Listing creation, requests, and photo uploads are rate-limited per user.
- **Automation:** Both directions require HMAC-SHA256 with separate secrets and a 300s timestamp window. Secrets live only in Convex env vars and n8n credentials (never in workflow JSON or container env); CI runs `scripts/secret-scan/` to enforce this. Compose binds all ports to `127.0.0.1` (expose only `/webhook/*` in production).
- **Photos:** Worker verifies Convex signatures (scoped to one photo ID + HTTP method, 300s window), validates magic bytes (JPEG / still WebP only), never overwrites objects, and strips EXIF metadata. Stored as `1200px` max + `256px` square. URLs use random keys (1-day browser cache); deleted on replace/remove/listing deletion (with retries) and orphaned uploads expire after ~1 hour.

### Data visibility

Stores first name, last initial, email, Clerk ID, and listing photos. No phone numbers or home addresses.

| Field | Public | Signed-in neighbor | Approved loan counterparty | Admin |
|---|---|---|---|---|
| Tool name, category, on-loan status | yes | yes | yes | yes |
| Condition, description, booked dates, due date | no | yes | yes | yes |
| Photo URL, lender first name / last initial / badge | no | yes | yes | yes |
| Email | no | no | yes | yes |

- Booked dates never expose borrower identity to third parties.
- Lenders see a requester's return/late history **only for that lender's own tools**; cross-lender history is admin-only.
- n8n payloads contain only recipient first name/email, tool name, dates, and loan link. `notifications` stores no body text or emails.
- n8n discards successful execution logs and deletes failed runs after 14 days; emails are redacted from error text before reaching Convex. Convex logs only function name, user ID, and result code.

## Tests and CI

| Command | Purpose |
|---|---|
| `pnpm typecheck` | Route types + `tsc` (app and Convex) |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest suite (single worker) |
| `node scripts/secret-scan/index.ts` | Scan `n8n/workflows/` for secrets / owner data |

- **`ci.yml`** (pushes & PRs, no secrets required): typecheck, lint, Vitest, secret scan.
- **`end-to-end.yml`** (`main`, `e2e/*`, manual): webhook check → Playwright (`e2e/`) → k6 load test (`e2e/load/`). Skips doc/asset-only pushes. Needs `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `CLERK_JWT_ISSUER_DOMAIN` secrets (email-code sign-in enabled; tests create/delete passwordless users).

| Suite | Coverage |
|---|---|
| Functional | Full loan lifecycle, decline/cancel/competing requests, edit/remove listings, admin pages, Mailpit assertions |
| Guards & races | Auth/admin checks, security headers, concurrent approvals, concurrent notification claims |
| Automation | Overdue reminder idempotency across reruns, error workflow routing |
| Accessibility | axe WCAG 2.1 A/AA (light + dark; known exception: cream on orange 2.46:1) |
| Layout & visual | Mobile horizontal overflow (Pixel 7) and screenshot diffs (`e2e/screenshots/`) |

Chromium runs all suites; Firefox/Android run a full loan; WebKit/iPhone run unauthenticated checks only. Update visual baselines via:

```bash
gh workflow run end-to-end.yml --ref <branch> -f playwright="--project=visual --update-snapshots"
```

## What changes for production

- **Hosting:** Convex Cloud, Vercel for Next.js, n8n in queue mode (Postgres, Redis, 2+ workers), separate staging/prod deployed from CI.
- **Email:** Switch to a provider HTTP API using the notification key as idempotency key (so `unconfirmed` sends retry safely within provider dedup windows, e.g. 24h on Resend). Add SPF/DKIM/DMARC, bounce handling, unsubscribe links, and notification preferences.
- **Security & lifecycle:** Managed secret store with scheduled rotation, WAF + edge rate limits, stricter Convex limits, Clerk webhooks for account updates/deletions (anonymize + close open loans), retention jobs for old notifications/failures/orphaned listings.
- **Observability & backups:** Sentry + Datadog log drain, paging alerts for `dead` notifications / missed reminder runs / error spikes, scheduled Convex exports with restore drills.
- **Scale:** Maintain an availability index past ~5,000 listings and add per-community timezones for multi-neighborhood support.
