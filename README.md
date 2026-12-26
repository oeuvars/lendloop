# LendLoop

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/instrument/package/svg/lockup-dark.svg">
  <img src="brand/instrument/package/svg/lockup-color.svg" alt="The LendLoop logo, a carabiner with its gate open" height="64">
</picture>

LendLoop is a tool-lending board for one neighborhood. Neighbors list the tools they can lend, ask to borrow a tool for a range of dates, and approve or decline the requests they receive. n8n emails people when a loan changes and reminds borrowers whose loan is overdue.

A visitor who is not signed in sees each tool's name, its category and whether it is on loan. Signed-in neighbors also see the condition, the description, the booked dates, the day a tool on loan is due back, and the lender's first name and last initial. Admins can see every loan, remove any listing, mark a lender as a Trusted Lender and check the health of the automation.

[SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) is the full design. It covers the data model, the loan rules, the message contracts and the reasons for each decision.

## Stack

| Part | Used for |
|---|---|
| Next.js 16, React 19, Tailwind CSS 4 | Pages and the interface |
| Clerk | Sign-in and sessions |
| Convex | Database, business rules, access control and the notification queue |
| n8n 2 | Email templates, sending, and the daily reminder schedule |
| Mailpit | Catches every email in the local setup |
| TypeScript, Vitest, Playwright | Types and tests |

## Architecture

The browser talks to Convex over a WebSocket and sends a Clerk token with it. Convex decides what each caller may read or change. The interface hides controls a person cannot use, but no rule depends on that.

When a loan changes, the same Convex transaction writes a row to the `notifications` table. A Convex action then sends a signed request to n8n. Before n8n sends an email it claims that notification in Convex, and a notification can be claimed again only after a report that the earlier attempt did not send. If the outcome of a send is unknown, the row becomes `unconfirmed` and no second email goes out.

Overdue reminders start in n8n. Every day at 09:00 in `Asia/Kolkata` it asks Convex which loans are due a reminder, then claims and sends each one the same way.

n8n holds no business data. If n8n or the mail server is down, lending still works and the emails wait. Convex is the one service the app cannot run without.

The code is laid out as follows.

| Path | Contents |
|---|---|
| `convex/` | Schema, functions, and the domain services in `convex/model/` |
| `shared/` | Limits and types used by Convex and the interface |
| `src/app/` | The routes and the style guide |
| `src/components/shell/` | The frame around every signed-in page |
| `src/components/ui/` | The components the sections share |
| `src/components/{loans,tools,listings,admin}/` | What each section shows |
| `src/components/home/` | The homepage |
| `src/lib/` | Wording, dates, booking rules, sorting and addresses, in classes with no component |
| `n8n/workflows/` | The four exported workflows |
| `scripts/` | Local setup, the n8n import, the webhook check and the secret scan |
| `e2e/` | The Playwright test of one loan from listing to return |
| `art/` | Blender sources of the tool renders |
| `brand/instrument/` | The logo: its recipe, the finished files in `package/`, and the directions that were not chosen |

Sections 2, 3 and 8 of the design hold the diagrams, the decision table and the automation contracts.

## Pages

A signed-in page has three panes: the sidebar, a list, and the thing opened from the list. They stand side by side from a width of 64rem, which is 1024 pixels at the browser's default text size. A narrower window shows either the list or the opened thing, and the sidebar becomes a bar at the top with a menu that fills the screen.

The address names the opened thing, so a reload and the back button keep it. When the address names nothing and the window is wide, the first row of the list is opened beside it. Admin Loans and Admin Automation have no list. Each is one wide pane beside the sidebar.

| Route | What is there |
|---|---|
| `/` | The homepage, with the tools anyone can see |
| `/sign-in` | Sign-in and sign-up. They lead to `/home`, or back to the page that sent the visitor there. |
| `/home`, `/home/<loan>` | What needs the person now: late loans, requests to answer, what is coming up to hand over or give back, and requests that wait for a neighbor |
| `/tools`, `/tools/<tool>` | Every listed tool, and an opened one with the calendar to choose days and ask for it. `?category=` narrows the list. |
| `/listings`, `/listings/<tool>`, `/listings/new` | The person's own listings, an opened one to change or remove, and the form for a new one |
| `/requests`, `/requests/<loan>` | What the person asked to borrow |
| `/incoming`, `/incoming/<loan>` | What neighbors asked to borrow from the person |
| `/admin/loans` | Every loan. `/admin` leads here. |
| `/admin/listings`, `/admin/listings/<tool>` | Every listed tool, with the control that removes one |
| `/admin/lenders`, `/admin/lenders/<user>` | Everybody who has listed a tool, with the switch for Trusted Lender |
| `/admin/automation` | The emails counted by delivery stage, the scheduled workflows and the recent failures |

The proxy (`src/proxy.ts`) asks a visitor who is not signed in to sign in before it serves `/home`, `/tools`, `/listings`, `/requests`, `/incoming`, `/admin` or any route below them. Convex refuses the admin queries to anyone who is not an admin.

`/styleguide` shows the components in the light and the dark theme. `/styleguide/sample/loans` is a whole section in the real frame, written the way a page is, with made-up loans. The same frame links to a section with nothing in it and to a page that is one wide pane. These pages need no account and exist in development only. A production build answers 404.

## Local setup

You need Node.js 22.21.1, pnpm 11.1.2, and Docker with Compose. Clerk is the only cloud service. Everything else runs on your machine, and no tunnel is needed.

Run the commands from the root of the repository.

### 1. Install and create `.env`

```bash
pnpm install
cp .env.example .env
```

### 2. Set up Clerk

Convex reads a person's email and name from the token Clerk issues, and refuses an account without an email. To prepare a Clerk application of your own:

1. Create an application in the Clerk dashboard with sign-in by email and password, and name it LendLoop. Clerk's emails and screens use that name.
2. Require a first and last name at sign-up.
3. Activate the Convex integration, which adds what Convex needs to the session token.

If you received this project with a `.clerk` folder, it holds an unclaimed development instance. Run `npx clerk@latest auth login` from the root of the repository to claim it, then do steps 2 and 3 and rename the application. An unclaimed instance cannot activate the integration, so this one has a JWT template named `convex` in its place. You can delete the template once the integration is active.

Put three values in `.env`: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `CLERK_JWT_ISSUER_DOMAIN`. The last one is the Clerk Frontend API URL, such as `https://<your-instance>.clerk.accounts.dev`.

### 3. Generate the signing secrets and start the containers

```bash
node scripts/setup/index.ts n8n
docker compose up -d
```

The script writes two signing secrets to `.env`, and creates the n8n credentials file and its encryption key in `n8n/credentials/`. Git ignores all of them. Compose then starts Convex, its dashboard, n8n and Mailpit. The `n8n-init` container imports and publishes the workflows and exits before n8n starts.

Ports 3210 and 3211 must be free, so stop any `convex dev` that runs on this machine.

### 4. Deploy the Convex functions

Print the admin key and put it in `.env` as `CONVEX_SELF_HOSTED_ADMIN_KEY`. The key is the whole second line of the output, including the part before the `|`.

```bash
docker compose exec backend ./generate_admin_key.sh
```

Set the deployment's variables, then deploy. The deploy fails while `CLERK_JWT_ISSUER_DOMAIN` is unset, so keep this order.

```bash
node scripts/setup/index.ts convex
npx convex deploy --env-file .env
```

Pass `--env-file .env` to every Convex command in this setup. Without it, a `CONVEX_DEPLOYMENT` in `.env.local` can point the command at another deployment. Next.js also prefers `.env.local` to `.env`, so if you have that file, check its `NEXT_PUBLIC_CONVEX_URL`.

### 5. Add demo data

This step is optional, and it has to come before anyone signs in, because the seed refuses to run on a deployment that has users, tools or loans.

```bash
npx convex run --env-file .env seed:fill
```

It adds five fictional neighbors, their tools and a set of loans in different states. Seeding sends no email. Nobody can sign in as these neighbors, so use two accounts of your own to try a loan from both sides, or let a test account stand in for one of them, as described below.

### 6. Start the app

```bash
pnpm dev
```

| Address | What is there |
|---|---|
| http://localhost:3000 | LendLoop |
| http://localhost:8025 | Mailpit, with every email the workflows send |
| http://localhost:5678 | n8n editor |
| http://localhost:6791 | Convex dashboard, which asks for the admin key |

### Make yourself an admin

Sign in once so that your account exists, then run the command below with your email. No function that a browser can call changes a role.

```bash
npx convex run --env-file .env users:promote '{"email":"you@example.com"}'
```

### Stand in for a demo neighbor

The five demo neighbors are Archer, Barbarian, Healer, Dragon and Witch. To see one neighbor's tools and loans, sign in once with a Clerk test account, whose address has `+clerk_test` before the @, and let it stand in. The second command ends that, and what the account did as the neighbor stays with the neighbor. Archer is an admin, so only an admin account can stand in for her.

```bash
npx convex run --env-file .env seed:standIn '{"email":"you+clerk_test@example.com","for":"Barbarian"}'
npx convex run --env-file .env seed:standDown '{"for":"Barbarian"}'
```

### Check the webhook

With the containers running, this script posts signed and unsigned events to n8n and checks that it answers 202 or 401 as it should.

```bash
node scripts/webhook-check/index.ts
```

### Rotate a signing secret

For the secret Convex signs with:

1. In `.env`, move the value of `CONVEX_TO_N8N_SECRET` to `CONVEX_TO_N8N_SECRET_PREVIOUS` and leave the first one blank.
2. Run `node scripts/setup/index.ts n8n`, `docker compose up -d`, and `node scripts/setup/index.ts convex`, in that order. n8n now accepts both secrets and Convex signs with the new one.
3. Blank `CONVEX_TO_N8N_SECRET_PREVIOUS`, then run the first two commands again.

For the secret n8n signs with, Convex has to learn the new one first:

1. In `.env`, move the value of `N8N_TO_CONVEX_SECRET` to `N8N_TO_CONVEX_SECRET_PREVIOUS` and leave the first one blank.
2. Run `node scripts/setup/index.ts n8n`, `node scripts/setup/index.ts convex`, and `docker compose up -d`, in that order. Convex accepts both secrets before n8n starts to use the new one.
3. Blank `N8N_TO_CONVEX_SECRET_PREVIOUS`, then run `node scripts/setup/index.ts convex` again.

n8n can answer 404 for a few seconds while it restarts. Convex tries those events again.

### Export a workflow after changing it

A raw n8n export contains the name and email of the n8n account's owner. Keep only the fields the repository stores, then run the secret scan, which fails on anything else.

```bash
jq --tab '{id,name,active:false,nodes,connections,settings,pinData,meta,tags}' raw.json > n8n/workflows/<name>.json
node scripts/secret-scan/index.ts
```

If you delete the n8n volume, delete the Convex volume too. n8n starts its execution ids again at 1, and Convex uses those ids to match a report to its claim.

### Load a changed workflow

n8n runs the workflows from its own database, so a changed file in `n8n/workflows/` has no effect until it is imported.

```bash
docker compose stop n8n
docker compose up -d n8n
```

The second command runs the `n8n-init` container again, which imports and publishes the workflows, and then starts n8n. Stop n8n first, so that only the import writes to its database. Convex tries the events of that time again.

## Environment variables

`.env.example` lists every variable, with defaults for the ones that are not secret.

| Variable | Read by | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Next.js and the browser | Address of the Convex API |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js and the browser | Clerk publishable key |
| `CLERK_SECRET_KEY` | Next.js server | Clerk secret key |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | The issuer whose tokens Convex accepts |
| `APP_BASE_URL` | Convex, and Next.js at build time | Base of the links and the logo in emails, and of the image on share cards |
| `N8N_LOAN_EVENTS_WEBHOOK_URL` | Convex | Where Convex posts loan events |
| `CONVEX_TO_N8N_SECRET` | Convex, and n8n as a credential | Signs requests from Convex to n8n |
| `N8N_TO_CONVEX_SECRET` | Convex, and n8n as a credential | Signs requests from n8n to Convex |
| `CONVEX_TO_N8N_SECRET_PREVIOUS` | n8n, as a credential | The old secret, still accepted during a rotation. Usually blank. |
| `N8N_TO_CONVEX_SECRET_PREVIOUS` | Convex | The old secret, still accepted during a rotation. Usually blank. |
| `CONVEX_SITE_URL` | n8n | Address of the Convex endpoints n8n calls |
| `NOTIFICATION_FROM_EMAIL` | n8n | Sender of every email |
| `OPS_ALERT_EMAIL` | n8n | Who is emailed when a workflow fails |
| `N8N_ENCRYPTION_KEY_FILE` | n8n | Where the key that encrypts n8n's credentials is mounted |
| `GENERIC_TIMEZONE` | n8n | Time zone of the reminder schedule. It must equal `COMMUNITY.TIME_ZONE` in `shared/constants.ts`. |
| `CONVEX_SELF_HOSTED_URL` | Convex CLI | The local backend to deploy to |
| `CONVEX_SELF_HOSTED_ADMIN_KEY` | Convex CLI | Admin key of that backend |

`node scripts/setup/index.ts convex` copies the Convex variables from `.env` to the deployment. Run it again after changing one of them.

## Security and data minimization

### Access control

- Every function a browser can call goes through a wrapper that checks who is calling. A lint rule rejects functions built without one.
- Roles are stored in Convex and read in the same transaction as the change they guard, so a role change applies to the next call.
- Convex takes the acting user from the verified token and never from an argument.
- Someone who is not part of a loan gets `NOT_FOUND` when they try to change it, whether or not the loan exists.
- Creating listings and requesting loans are rate limited for each person.

### Automation

- The n8n webhook and the Convex endpoints that n8n calls accept only requests signed with HMAC-SHA256. Each direction has its own secret, and a request more than 300 seconds old is refused.
- The signing secrets live in Convex environment variables and in n8n credentials. They are absent from the workflow files and from the environment of the n8n containers.
- The secret scan fails if a workflow file contains a secret or the details of an n8n account.
- Compose publishes every port on 127.0.0.1 only. In a hosted setup only the n8n `/webhook/*` path should be public.

### Personal data

LendLoop stores a first name, a last initial, an email address and the Clerk user identifier. It collects no phone number, address or photo.

| Data | Anyone | Signed-in neighbor | Other party of an approved loan | Admin |
|---|---|---|---|---|
| Tool name, category, on loan or not | yes | yes | yes | yes |
| Condition and description | no | yes | yes | yes |
| Booked dates, and the day a tool on loan is due back | no | yes | yes | yes |
| Lender's first name, last initial and badge | no | yes | yes | yes |
| Email | no | no | yes | yes |

- Other neighbors see the dates a tool is booked and never who borrows it.
- A lender sees the first name and last initial of a neighbor who asks, how many of the lender's own loans that neighbor returned, and how many of those were late. Only an admin sees what that neighbor did with other lenders.
- Each party sees the other's email address only while the loan is approved.
- A message to n8n holds the recipient's first name and email, the tool's name, the dates and a link to the loan. It says nothing about the other person beyond what the email needs.
- The `notifications` table stores no message text and no address.
- n8n keeps no data from successful runs and deletes failed runs after 14 days. Email addresses are removed from error text before it reaches Convex.
- Convex logs a function name, a user id and a result code, and never an email.

## Tests and CI

`.github/workflows/ci.yml` runs on every push and pull request. It checks types, runs ESLint and the Vitest suite, and scans the n8n workflows for secrets. It needs no repository secret.

`.github/workflows/end-to-end.yml` runs the Playwright test in `e2e/` against the full Compose stack, then builds the app. A push to a branch whose name begins with `e2e/` starts it, and GitHub can start it by hand once the file is on the default branch. It needs three repository secrets from a Clerk development instance: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` and `CLERK_JWT_ISSUER_DOMAIN`. The test creates two Clerk users without a password and deletes them when it ends. It signs one of them in with an email code, so the instance has to offer that way to sign in. A failed test keeps its screenshots for seven days.

| Command | What it does |
|---|---|
| `pnpm typecheck` | Generates the Next.js route types, then checks the project and the Convex functions |
| `pnpm lint` | Runs ESLint |
| `pnpm test` | Runs the Vitest suite in one worker |
| `node scripts/secret-scan/index.ts` | Scans `n8n/workflows/` |

## What changes for production

- Convex runs on Convex Cloud and Next.js on Vercel. n8n runs in queue mode with Postgres, Redis and at least two workers. Staging and production are separate, and CI deploys both.
- Email goes through a provider's HTTP API with the notification key as the idempotency key. An `unconfirmed` email can then be tried again without a duplicate while the provider remembers the key, which is 24 hours for Resend.
- The sending domain gets SPF, DKIM and DMARC. Bounces mark an address as undeliverable, and every email has an unsubscribe link and follows the person's notification preferences.
- Secrets move to a managed store and rotate on a schedule.
- Clerk webhooks report changed and deleted accounts. A deleted account is anonymized in Convex and its open loans are closed.
- A retention job deletes old notifications, resolved failures, and removed listings that no loan refers to.
- Sentry collects errors and Datadog receives the Convex logs. Alerts page someone about `dead` notifications, a missed reminder run and spikes in errors.
- A web application firewall and rate limiting sit in front of Next.js, and the limits for each person in Convex get stricter.
- Convex exports run on a schedule, and restoring one is practiced.
- Availability moves to a maintained index once the board outgrows about 5,000 listings. A second neighborhood would also need its own time zone.

## Not verified

The setup above was followed once from step 1 to step 6, with empty volumes, in a checkout that already had its packages installed. One loan went from listing to return between two accounts, with all three emails in Mailpit. The following was not checked:

- The Clerk steps for claiming an instance or creating a new one were not run. The setup used the unclaimed instance with its JWT template.
- The containers were run with Colima on an Apple silicon Mac, and on Ubuntu in the end-to-end workflow. Docker Desktop was not tried.
- Email was sent to Mailpit only, never through a real provider.
- The workflow gives up after 30 failed attempts to report a result, about an hour. Two failed attempts and a recovery were seen, and the end of the hour was not.
- The pages were opened in Chromium only. Safari and Firefox, a screen reader and a real phone were not tried.
- Signing in was tried with an email address and a password, and with an email code in the end-to-end workflow. A password reset, a second factor and sign-in through Google were not.
