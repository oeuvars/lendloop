# LendLoop

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/instrument/package/svg/lockup-dark.svg">
  <img src="brand/instrument/package/svg/lockup-color.svg" alt="The LendLoop logo, a carabiner with its gate open" height="64">
</picture>

LendLoop is a tool-lending board for one neighborhood. Neighbors list the tools they can lend, ask to borrow a tool for a range of dates, and approve or decline the requests they receive. n8n emails people when a loan changes and reminds borrowers whose loan is overdue. A lender can give a listing a picture of the tool, once the [photos service](#turn-on-pictures-of-tools) is set up.

A visitor who is not signed in sees each tool's name, its category and whether it is on loan. Signed-in neighbors also see the picture, the condition, the description, the booked dates, the day a tool on loan is due back, and the lender's first name and last initial. Admins can see every loan, remove any listing, mark a lender as a Trusted Lender and check the health of the automation.

[SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) is the full design. It covers the data model, the loan rules, the message contracts and the reasons for each decision.

## Stack

| Part | Used for |
|---|---|
| Next.js 16, React 19, Tailwind CSS 4 | Pages and the interface |
| Clerk | Sign-in and sessions |
| Convex | Database, business rules, access control and the notification queue |
| n8n 2 | Email templates, sending, and the daily reminder schedule |
| Mailpit | Catches every email in the local setup |
| Cloudflare Workers and R2 | Pictures of tools, which are optional |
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
| `convex/photos.ts`, `convex/model/photos/` | Who may store a picture, which listing shows it and when its files are deleted |
| `workers/photos/` | The Cloudflare Worker that takes, serves and deletes the picture files |
| `shared/` | Limits and types used by Convex and the interface |
| `shared/signer/`, `shared/photo-messages/` | The HMAC signature, and the text Convex and the Worker sign for a picture |
| `src/app/` | The routes and the style guide |
| `src/components/shell/` | The frame around every signed-in page |
| `src/components/ui/` | The components the sections share |
| `src/components/{loans,tools,listings,admin}/` | What each section shows |
| `src/components/home/` | The homepage |
| `src/lib/` | Wording, dates, booking rules, sorting and addresses, in classes with no component |
| `n8n/workflows/` | The four exported workflows |
| `scripts/` | Local setup, the n8n import, the webhook check and the secret scan |
| `e2e/` | The browser, accessibility, screenshot, automation and load tests |
| `art/` | Blender sources of the tool renders |
| `brand/instrument/` | The logo: its recipe, the finished files in `package/`, and the directions that were not chosen |

A picture does not pass through Convex. Convex signs a ticket, the browser sends two files with it to the Worker, and the Worker removes the camera's data, stores them in R2 and answers with a receipt. A listing takes a picture only with a receipt that Convex can verify.

Sections 2, 3 and 8 of the design hold the diagrams, the decision table and the automation contracts.

## Pages

A signed-in page has three panes: the sidebar, a list, and the thing opened from the list. They stand side by side from a width of 64rem, which is 1024 pixels at the browser's default text size. A narrower window shows either the list or the opened thing, and the sidebar becomes a bar at the top with a menu that fills the screen.

The address names the opened thing, so a reload and the back button keep it. When the address names nothing and the window is wide, the first row of the list is opened beside it. Home, Admin Loans and Admin Automation have no list. Each is one wide pane beside the sidebar.

| Route | What is there |
|---|---|
| `/` | The homepage, with the tools anyone can see |
| `/sign-in` | Sign-in and sign-up. They lead to `/home`, or back to the page that sent the visitor there. |
| `/home` | A headline about the day, the requests to answer, the loans by the day that comes next, and the tools that are free today. With nothing open, a free tool to borrow, the others and a way to list one. Any address below `/home` leads here. |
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

You need Node.js 22.21.1, pnpm 11.1.2, and Docker with Compose. Clerk is the only cloud service the app needs. Everything else runs on your machine, and no tunnel is needed. Pictures of tools are optional and [use Cloudflare](#turn-on-pictures-of-tools).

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

### Turn on pictures of tools

This step is optional. Without it the listing form has no picture field, and everything else works.

The pictures need a Cloudflare account. The Worker in `workers/photos/` answers on `/photos/*` of the site's host, so that host has to be on a zone of the account and proxied by Cloudflare. Sign Wrangler in and create the bucket.

```bash
pnpm dlx wrangler@4 login
pnpm dlx wrangler@4 r2 bucket create lendloop-tool-photos
```

Make the secret that Convex and the Worker share, and put it in `.env` as `PHOTOS_SECRET`.

```bash
openssl rand -hex 32
```

Deploy the Worker with your host in the route. The Worker's configuration requires `PHOTOS_SECRET`, so a first deploy has to bring the secret along. These commands pass that one line of `.env` through a temporary file outside the repository.

```bash
secrets="$(mktemp)"
grep '^PHOTOS_SECRET=' .env > "$secrets"
(cd workers/photos && pnpm dlx wrangler@4 deploy --route "<your host>/photos/*" --secrets-file "$secrets")
rm "$secrets"
```

Put `PHOTOS_URL=https://<your host>/photos` in `.env`, without a closing slash. Then copy both settings to Convex, and start Next.js again.

```bash
node scripts/setup/index.ts convex
```

Without a domain, set `workers_dev` to `true` in `workers/photos/wrangler.jsonc`, deploy without `--route`, and use `https://lendloop-photos.<subdomain>.workers.dev/photos` as `PHOTOS_URL`. The address always ends in `/photos`, because the Worker answers under that path only.

To change the secret later, put the new value in `.env`, run `pnpm dlx wrangler@4 secret put PHOTOS_SECRET` in `workers/photos/` and give it the same value, then run the setup script again. Uploads and deletes are refused while the two values differ, and Convex tries the deletes again.

To turn pictures off, blank `PHOTOS_URL` and `PHOTOS_SECRET` in `.env`, run `node scripts/setup/index.ts convex` and start Next.js again. A blank value removes the setting from the deployment. The pictures already stored stay in the bucket, the Worker still serves them to anyone who has an address, and Convex deletes none of them until the service is on again.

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
| `APP_BASE_URL_PREVIOUS` | Next.js at build time | Base address before a move. Its pages redirect to `APP_BASE_URL`. Usually blank. |
| `N8N_LOAN_EVENTS_WEBHOOK_URL` | Convex | Where Convex posts loan events |
| `CONVEX_TO_N8N_SECRET` | Convex, and n8n as a credential | Signs requests from Convex to n8n |
| `N8N_TO_CONVEX_SECRET` | Convex, and n8n as a credential | Signs requests from n8n to Convex |
| `CONVEX_TO_N8N_SECRET_PREVIOUS` | n8n, as a credential | The old secret, still accepted during a rotation. Usually blank. |
| `N8N_TO_CONVEX_SECRET_PREVIOUS` | Convex | The old secret, still accepted during a rotation. Usually blank. |
| `CONVEX_SITE_URL` | n8n | Address of the Convex endpoints n8n calls |
| `NOTIFICATION_FROM_EMAIL` | n8n | Sender of every email |
| `OPS_ALERT_EMAIL` | n8n | Who is emailed when a workflow fails |
| `N8N_ENCRYPTION_KEY_FILE` | n8n | Where the key that encrypts n8n's credentials is mounted |
| `PHOTOS_URL` | Next.js and Convex | Address of the photos service, ending in `/photos`. Next.js adds it to the content policy. Blank turns pictures off. |
| `PHOTOS_SECRET` | Convex, and the Worker as a secret | Signs upload tickets, receipts and deletes. It and `PHOTOS_URL` both have a value or are both blank. |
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
- Creating listings, requesting loans and uploading pictures are rate limited for each person.

### Automation

- The n8n webhook and the Convex endpoints that n8n calls accept only requests signed with HMAC-SHA256. Each direction has its own secret, and a request more than 300 seconds old is refused.
- The signing secrets live in Convex environment variables and in n8n credentials. They are absent from the workflow files and from the environment of the n8n containers.
- The secret scan fails if a workflow file contains a secret or the details of an n8n account.
- Compose publishes every port on 127.0.0.1 only. In a hosted setup only the n8n `/webhook/*` path should be public.

### Pictures

- The Worker stores or deletes a file only for a request that Convex signed. The signature names one picture and one method, and it is refused more than 300 seconds after it was made.
- The Worker reads the bytes of each file to decide what it is, takes JPEG and still WebP within fixed limits, and never writes over a stored file.
- Reading a picture needs no sign-in. Its address holds a random key.

### Personal data

LendLoop stores a first name, a last initial, an email address, the Clerk user identifier and the pictures that lenders add to their listings. It collects no phone number or home address.

| Data | Anyone | Signed-in neighbor | Other party of an approved loan | Admin |
|---|---|---|---|---|
| Tool name, category, on loan or not | yes | yes | yes | yes |
| Condition and description | no | yes | yes | yes |
| Booked dates, and the day a tool on loan is due back | no | yes | yes | yes |
| The picture's address | no | yes | yes | yes |
| Lender's first name, last initial and badge | no | yes | yes | yes |
| Email | no | no | yes | yes |

- Other neighbors see the dates a tool is booked and never who borrows it.
- A lender sees the first name and last initial of a neighbor who asks, how many of the lender's own loans that neighbor returned, and how many of those were late. Only an admin sees what that neighbor did with other lenders.
- Each party sees the other's email address only while the loan is approved.
- A message to n8n holds the recipient's first name and email, the tool's name, the dates and a link to the loan. It says nothing about the other person beyond what the email needs.
- The `notifications` table stores no message text and no address.
- n8n keeps no data from successful runs and deletes failed runs after 14 days. Email addresses are removed from error text before it reaches Convex.
- Convex logs a function name, a user id and a result code, and never an email.
- A picture is kept as two files, one up to 1200 pixels on its longest edge and a square one up to 256, without the camera's data such as the place, the time and the device. What the picture itself shows is kept as it is.
- Anyone who has a file's address can open it. LendLoop gives addresses to signed-in neighbors only, and a browser may keep a file it has loaded for a day.
- The files are deleted when the lender replaces or removes the picture, or when the listing is removed. A delete that fails is tried again. A picture that was uploaded and never used on a listing is deleted after about an hour.

## Tests and CI

`.github/workflows/ci.yml` runs on pushes and pull requests. It checks types, runs ESLint and the Vitest suite, and scans the n8n workflows for secrets. It needs no repository secret.

`.github/workflows/end-to-end.yml` runs against the full Compose stack on a push to `main` or to a branch whose name begins with `e2e/`, and by hand. A push that changes only documents, `art/` or `brand/` starts neither workflow. The end-to-end run does this, in order:

1. Posts signed and unsigned events to the n8n webhook and checks the answers.
2. Runs the Playwright tests in `e2e/`.
3. Puts the stack under load with k6, from `e2e/load/`.

| Tests | What they cover |
|---|---|
| Lending, requests, listings, admin | A loan from listing to return, declined, cancelled and competing requests, a renamed and removed listing, and the admin pages, with the emails read from Mailpit |
| Guards, race | Signed-out and non-admin access, the security headers, two approvals at once, and many claims of one notification |
| Automation | The overdue-reminder workflow sends one reminder however often it runs, and a failed run reaches the error handler |
| Accessibility | An axe scan for WCAG 2.1 A and AA in light and dark. Cream on orange, 2.46 to 1, is the one pair it accepts |
| Layout, visual | No page scrolls sideways on a phone, and the sign-in, not-found and sample pages match the screenshots in `e2e/screenshots/` |

Chromium runs everything, at a Pixel 7 size for the layout tests. Firefox and the Android profile run a whole loan. WebKit and the iPhone profile run only what needs no session.

The reminder workflow is set to run every ten seconds for the run. The workflow needs three repository secrets from a Clerk development instance: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` and `CLERK_JWT_ISSUER_DOMAIN`. The tests create their Clerk users without a password and delete them afterwards. One test follows a link in an email and signs in there with an email code, so the instance has to offer that way to sign in. A failed run keeps its screenshots for seven days.

To replace the screenshots after a change to a page, start the workflow by hand with `--update-snapshots` and commit the files from the `playwright` artifact:

```bash
gh workflow run end-to-end.yml --ref <branch> -f playwright="--project=visual --update-snapshots"
```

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
- The photos Worker was deployed on a route of a domain. A `workers.dev` address was not tried.
- Signed-in pages were not tested in WebKit, which keeps no session over plain HTTP. A screen reader, a real phone and Safari itself were not tried.
- Signing in was tried with an email address and a password, and with an email code in the end-to-end workflow. A password reset, a second factor and sign-in through Google were not.

## Fonts

Text is set in Matter SQ and labels in Cartograph CF. Both are commercial fonts, so their files are not in this repository. Copy `MatterSQGX.ttf` and `CartographCF-Light.otf` into `public/fonts/` under these names before the server starts, because `next start` reads the folder once. Git ignores the folder, and the files must never be committed, because whoever gets the repository gets its history.

Without them the site works and shows [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [Spline Sans Mono](https://fonts.google.com/specimen/Spline+Sans+Mono), which come from Google Fonts at build time under the SIL Open Font License. `src/app/globals.css` matches the pairs (height of capitals and lines, space between words, step of the labels), so a page wraps alike in either.

The history of the repository still holds the files of Supreme, whose licence forbids passing them on too.
