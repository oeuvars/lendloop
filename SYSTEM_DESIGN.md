# LendLoop system design

| | |
|---|---|
| Status | Accepted, version 1.15 |
| Date | 2026-12-27 |
| Source brief | Fluence take-home, https://remotive.com/remote-jobs/software-development/full-stack-developer-2091165 |
| Required stack | Next.js (App Router), Clerk, Convex, n8n, TypeScript |
| Verified | Integration facts checked against vendor documentation on 2026-12-24, listed in section 20 |

This document is the single source of truth for how LendLoop is built. Human and agent contributors build from it. A change that contradicts a decision here updates this file in the same commit.

## 1. Scope

LendLoop is a neighborhood tool-lending board. Neighbors list tools, request to borrow them for a date range, and get notifications and overdue reminders sent by n8n.

In scope for version 1:

- A public page with the name, a tagline, a read-only list of tools (name, category, and whether each is on loan), and a sign-in button.
- Signed-in listing management, borrow requests, approve and decline, and marking a loan returned.
- Views for what waits for the person and what is free to borrow today (Home), all tools with availability and a category filter, My listings, My requests, and Incoming requests.
- Two roles, `user` and `admin`, enforced inside Convex functions.
- Two n8n workflows (request notification, daily overdue reminders), signed in both directions, idempotent, with retries and an error workflow.
- Automation activity shown on each loan (the brief's bonus item).
- One picture of the tool on a listing, chosen by its lender and stored in Cloudflare R2. The picture is optional, and so is the service that stores it.

Out of scope for version 1: payments, deposits, chat, ratings, more than one picture per listing, multiple neighborhoods, native apps, SMS.

Sizing assumption: one neighborhood, up to 1,000 users, 5,000 listings, and a few hundred open loans. Section 19 lists what changes beyond that.

## 2. Architecture

```mermaid
flowchart LR
  B[Browser]
  N[Next.js App Router]
  C[Clerk]
  subgraph Convex
    F[Queries and mutations]
    D[(Database)]
    A[Dispatch action]
    S[Cron sweep]
    H["HTTP actions /automation/*"]
    E[Erase action]
  end
  subgraph n8n
    W1[request-notification]
    W2[overdue-reminders]
    W3[deliver-notification]
    W4[error-handler]
  end
  subgraph Cloudflare
    P[Photos Worker]
    R[(Private R2 bucket)]
  end
  M[SMTP]

  B -- "pages" --> N
  B -- "sign-in, session token" --> C
  B -- "WebSocket with Clerk JWT" --> F
  N -- "preload public catalog" --> F
  F --> D
  F -- "notification row, then schedule" --> A
  S --> A
  A -- "signed POST" --> W1
  W1 --> W3
  W2 -- "signed GET overdue loans" --> H
  W2 --> W3
  W3 -- "signed claim and result" --> H
  W3 --> M
  W4 -- "signed failure report" --> H
  H --> D
  B -- "PUT two files with a ticket, GET" --> P
  F -- "photo row, then schedule" --> E
  S --> E
  E -- "signed DELETE" --> P
  P --> R
```

| Component | Owns | Does not own |
|---|---|---|
| Next.js | Rendering, routing, the sign-in gate for app routes | Business rules, access control decisions |
| Clerk | Authentication, sessions, the JWT that Convex validates | Roles, any LendLoop data |
| Convex | All data, all business rules, all access control, the notification queue, idempotency | Sending messages to people |
| n8n | Message templates, the send, the daily schedule, run-level error reporting | Business state of any kind |
| SMTP | Email transport | Everything else |
| Photos Worker and R2 | Checking, cleaning, storing, serving and deleting the picture files | Who may store a picture, which listing shows it, when it is deleted |

Trust boundaries:

- Every Convex public function is callable by anyone who knows the deployment URL. The browser is untrusted, so the UI hides controls for convenience and Convex decides.
- The n8n webhook URL and the Convex `/automation/*` endpoints are public URLs. Possession of the URL grants nothing, because each request must carry a valid HMAC signature.
- n8n is semi-trusted. It can read overdue loans and write notification results, and nothing else.
- The photos Worker is a public URL. It stores or deletes a picture only for a request that Convex signed for that one key and method. Reading needs the picture's address, which holds a random key. Convex gives addresses to signed-in people only.

## 3. Decisions

| # | Decision | Reason | Rejected alternative |
|---|---|---|---|
| D1 | Convex is the only system of record. n8n holds no business state. | One place to reason about correctness. n8n can be wiped and re-imported with no data loss. | Tracking sent notifications in n8n static data or a second database. |
| D2 | Roles live in `users.role` in Convex. Clerk only authenticates. | The role is read in the same transaction as the write it guards, so a demotion takes effect on the next call. | Role in Clerk public metadata carried in the JWT, which stays valid until the token expires and puts the authority outside the system that enforces it. |
| D3 | One `loans` table with a status field. A borrow request is a loan in the `requested` state. | One row per borrowing, one state machine, no cross-table consistency. | Separate `requests` and `loans` tables. |
| D4 | Dates are calendar dates stored as `YYYY-MM-DD` strings, evaluated in one community time zone, `COMMUNITY.TIME_ZONE` (`Asia/Kolkata`). | Lending is by the day. String dates sort correctly, index correctly, and remove time zone drift. | Millisecond timestamps for the range. |
| D5 | Availability is derived from loans when read. It is never stored on the tool. | A stored flag goes stale when a future loan starts or a loan runs overdue. | A denormalized `isAvailable` flag kept current by a cron. |
| D6 | Notifications use a transactional outbox. The mutation that changes a loan writes the notification row in the same transaction. | A user action never fails or slows down because n8n or SMTP is down, and no notification is lost if the process dies after the commit. | Calling n8n directly from the request path. |
| D7 | Convex owns idempotency through a claim. n8n must claim a notification key before it sends, and a key can be claimed again only after a report that the earlier attempt did not send. | No key is ever sent twice, and the guarantee comes from a serializable Convex mutation and does not depend on any n8n feature or version. | Deduplication inside n8n, or a lease that sends again when it expires, which duplicates a message whenever a result report is lost. |
| D8 | Two HMAC secrets, one per direction, with a time covered by the signature. In n8n the secrets live in Crypto credentials and the Crypto node computes the signatures. | A leak of one secret does not let the holder forge traffic in the other direction. The time limits replay. Credentials keep the secrets out of workflow JSON and out of the n8n environment. | One shared secret, a static bearer token, or signing in a Code node, which needs module and environment access that n8n 2 disables by default. |
| D9 | Notifications go out as email over SMTP. The local setup sends to Mailpit. | A reviewer sees real rendered emails at a local URL with no third-party account. Production swaps the SMTP credential. | A logged mock, which proves less about the integration. |
| D10 | The local profile runs self-hosted Convex, n8n, and Mailpit in one Docker Compose file. | Convex and n8n must reach each other in both directions. On one compose network that needs no tunnel. | Convex Cloud with a local n8n behind a tunnel, which breaks often. |
| D11 | Only the lender marks a loan returned. | The lender is the one who knows the tool is back. A borrower could otherwise silence reminders. | Either party can mark it returned. |
| D12 | Listings are soft-deleted. | Loan history keeps a valid reference to the tool. | Hard delete with cascading loan deletion. |
| D13 | Email addresses are stored in Convex. The other party of an approved loan sees them, and so does an admin. | Notifications do not depend on a Clerk API call at send time. Neighbors need one contact channel to arrange pickup. | Fetching the address from Clerk on every send. |
| D14 | The reminder schedule is state-based: a loan is due a reminder when it is overdue and no reminder was sent in the last two days. | A missed daily run is caught by the next run with no backfill logic. | Reminders on fixed day numbers, which are lost when a run is missed. |
| D15 | The first admin is promoted by an internal Convex function run from the CLI. No client-callable function grants a role. | There is no privilege-escalation endpoint to attack. | An allowlist of admin emails in an environment variable. |
| D16 | When the outcome of a send is unknown, the message is not sent again. The row becomes `unconfirmed` and shows in admin health and on the loan. | A duplicate reminder is the failure the brief names. The app already shows every state an email announces, so an unsent email costs less than a repeated one. | Sending again after a timeout, which removes the rare unsent email and allows duplicates. |
| D17 | Pictures go from the browser to a Cloudflare Worker in front of a private R2 bucket. Convex signs a ticket for each upload, and a listing takes a picture only with a receipt the Worker signed. | The files never pass through Convex. The Worker reads each file, drops the camera's data, keeps to fixed sizes and never writes over a file. Convex checks the receipt inside the mutation, so a listing cannot show a file that was not checked. | Presigned S3 addresses, which put R2 keys into Convex and store whatever is sent. Convex file storage, where every upload and every view of a picture goes through the backend. |
| D18 | The mutation that takes a picture off a listing marks its files for deletion in the same transaction. The delete is sent at once and again until the Worker confirms it. | A crash between the change and the delete cannot leave a file that nobody knows of. | Deleting from the browser, or comparing the bucket with the database every night. |

## 4. Identity and access control

### Authentication flow

1. The browser signs in with Clerk.
2. `ConvexProviderWithClerk` passes the Clerk-issued JWT to Convex on the WebSocket.
3. Convex validates the JWT using `convex/auth.config.ts`, which names the Clerk Frontend API URL (`CLERK_JWT_ISSUER_DOMAIN`) as the issuer and `convex` as the application id. On a claimed instance the Convex integration is activated once in the Clerk dashboard and the session token itself carries `aud: convex`. An unclaimed development instance cannot activate it, so it has a JWT template named `convex` with the same audience and the claims `email`, `given_name` and `family_name`. The code is the same either way.
4. After sign-in the client calls `users.ensure` once. It creates the `users` row on first sight and refreshes the name and email when they change. It never changes `role`.

With Clerk, the Convex identity carries `email`, `givenName`, and `familyName`, which is everything `users.ensure` stores.

### Enforcement

Every registered Convex function is built with one of six wrappers. Importing the raw `query` or `mutation` builders anywhere except the wrapper file is a lint error.

| Wrapper | Guarantees before the handler runs |
|---|---|
| `publicQuery` | Nothing. Used only by the public catalog. |
| `identityMutation` | A valid identity. No `users` row is required. Used only by `users.ensure`, which creates that row. |
| `userQuery`, `userMutation` | A valid identity and an existing `users` row, passed to the handler as `actor`. |
| `adminQuery`, `adminMutation` | The above, and `actor.role === "admin"`. |
| internal functions | Not reachable from any client. |

Rules that apply to every handler:

- The acting user comes from `ctx.auth`. No function accepts a user id for "who is acting".
- Ownership is checked against the loaded document inside the same transaction as the write.
- Every argument has a validator. The three queries whose id comes from a URL (`tools.detail`, `admin.listing`, `admin.listedBy`) take it as text and resolve it in the model, so an id that names nothing is `NOT_FOUND` whatever its shape.
- Every response goes through an explicit mapper to a response type. Documents are never returned raw, so the email and the Clerk subject cannot leak by accident.
- A loan requested by someone who is not a party to it returns `NOT_FOUND`, so loan ids cannot be probed.

### Authorization matrix

| Action | Anonymous | User | Admin |
|---|---|---|---|
| View public catalog (name, category, on loan or not) | yes | yes | yes |
| Browse tools with availability | no | yes | yes |
| Create a listing | no | yes | yes |
| Edit a listing | no | own | own |
| Remove a listing | no | own | any |
| Store a picture | no | for a new listing and on own tools | for a new listing and on own tools |
| Request to borrow | no | tools they do not own | tools they do not own |
| Approve or decline a request | no | on own tools | on own tools |
| Cancel a request | no | own requests | own requests |
| Mark a loan returned | no | on own tools | on own tools |
| View a loan | no | when a party to it | all |
| Mark a lender as Trusted Lender | no | no | yes |
| View automation health | no | no | yes |

Admin powers are exactly the three in the brief plus the read-only automation health view. Admin removal of a listing and Trusted Lender changes are written to `auditLog`.

An admin cannot change another person's picture. Removing the listing removes it.

## 5. Data model

Convex has no unique constraints. Uniqueness (`users.tokenIdentifier`, `notifications.key`) is enforced by reading the index and inserting inside one mutation, which Convex runs as a serializable transaction.

### `users`

| Field | Type | Notes |
|---|---|---|
| `tokenIdentifier` | string | From the Clerk JWT. Index `by_token`. The demo seed writes `demo-seed\|<name>`. While a test account stands in for a demo neighbor, the neighbor's row holds the account's token and the account's own row is parked under `demo-seed\|<name>\|<its token>`. No issuer can produce either form. |
| `firstName` | string | Shown to other signed-in users. |
| `lastInitial` | string | Shown to other signed-in users. |
| `email` | string | Used for notifications. Shown to the other party of an approved loan and to admins. |
| `role` | `"user"` or `"admin"` | Defaults to `"user"`. |
| `isTrustedLender` | boolean | Set by an admin. |

### `tools`

| Field | Type | Notes |
|---|---|---|
| `ownerId` | id of `users` | Index `by_owner`. |
| `name` | string | 3 to 60 characters. |
| `category` | enum | `power-tools`, `hand-tools`, `garden`, `kitchen`, `camping`, `cleaning`, `automotive`, `other`. |
| `condition` | enum | `new`, `good`, `fair`, `worn`. |
| `description` | string | Up to 280 characters. |
| `isListed` | boolean | False after removal. Index `by_listed_and_category` for a filtered list, and `by_listed` so the unfiltered list is newest first. Loan views carry it on the loan's tool, so an opened loan can drop its link to the tool once the listing is removed. |
| `removedBy` | `"owner"` or `"admin"`, optional | |
| `removedAt` | number, optional | |
| `photo` | `{ key, width, height }`, optional | The lender's picture. `key` names its two files and its row in `photos`, and the size is that of the large file in pixels. Answers carry `{ large, small, width, height }` with the two addresses, or null without a picture or without the service. |

### `loans`

| Field | Type | Notes |
|---|---|---|
| `toolId` | id of `tools` | Index `by_tool_and_status`. |
| `lenderId` | id of `users` | Copied from the tool at request time. Index `by_lender_and_status`. |
| `borrowerId` | id of `users` | Index `by_borrower`. |
| `startDate`, `endDate` | `YYYY-MM-DD` | Inclusive. |
| `status` | enum | `requested`, `approved`, `declined`, `cancelled`, `expired`, `returned`. Index `by_status_and_endDate`. |
| `requestedAt`, `decidedAt`, `returnedAt` | number | The last two are optional. |

### `notifications`

One row per message that should reach one person. This table is the outbox, the idempotency record, and the source for loan activity in the UI.

| Field | Type | Notes |
|---|---|---|
| `key` | string | Unique. `event:<notificationId>` for loan events, `reminder:<loanId>:<date>` for reminders. Index `by_key`. |
| `kind` | enum | `loan.requested`, `loan.approved`, `loan.declined`, `loan.cancelled`, `loan.expired`, `loan.returned`, `loan.overdue`. |
| `loanId` | id of `loans` | Index `by_loan`. |
| `recipientId` | id of `users` | |
| `status` | enum | `queued`, `dispatched`, `claimed`, `sent`, `failed`, `unconfirmed`, `dead`. |
| `attempts` | number | Dispatch attempts so far. |
| `nextAttemptAt` | number, optional | Set while a retry is pending. Index `by_status_and_nextAttemptAt`. |
| `claimedAt` | number, optional | Set while `claimed`. A row with no result 15 minutes later becomes `unconfirmed`. |
| `claimedBy` | string, optional | The n8n execution id that holds the claim. Kept after the claim ends, so a late result still matches. Index `by_claimedBy`. |
| `channel` | string, optional | For example `email`. |
| `lastError` | string, optional | Truncated to 500 characters. Never contains a payload. |
| `sentAt` | number, optional | |

The table stores no message body and no address.

### `photos`

Every file in the bucket has a row here, written before its upload can start. A row goes only after a confirmed delete that no ticket can undo.

| Field | Type | Notes |
|---|---|---|
| `key` | string | A random UUID. Index `by_key`. |
| `ownerId` | id of `users` | Who asked for the ticket. |
| `toolId` | id of `tools`, optional | The tool the ticket is for. Empty for a new listing until it takes the picture. |
| `status` | `"reserved"`, `"attached"` or `"discarded"` | |
| `ticketEndsAt` | number | When the upload ticket ends. |
| `dueAt` | number, optional | When the sweep has to act: an hour after the reservation, then the time of the next delete. Empty while attached. Index `by_dueAt`. |
| `attempts` | number | Deletes sent, which set the wait before the next one. |

### Supporting tables

| Table | Purpose | Fields |
|---|---|---|
| `automationFailures` | Run-level failures reported by the n8n error workflow | `workflow`, `executionId` (unique, index `by_executionId`), `node`, `message`, `occurredAt` |
| `automationHeartbeats` | Last time each scheduled workflow called Convex | `workflow` (index `by_workflow`), `lastSeenAt` |
| `auditLog` | Admin actions | `actorId`, `action`, `targetType`, `targetId`, `at` |
| `communityDay` | The community date, at most one row | `date`. Every query reads the row so that writing it runs open queries again. |

## 6. Domain rules

### Loan lifecycle

```mermaid
stateDiagram-v2
  [*] --> requested: borrower requests
  requested --> approved: lender approves
  requested --> declined: lender declines, or dates get taken
  requested --> cancelled: borrower cancels
  requested --> expired: start date passes unanswered
  approved --> cancelled: borrower cancels before start date
  approved --> returned: lender marks returned
  declined --> [*]
  cancelled --> [*]
  expired --> [*]
  returned --> [*]
```

A loan is overdue when its status is `approved` and its end date is before today in the community time zone. Overdue is derived and is never a stored status.

Rules for a new request:

- The borrower does not own the tool, and the tool is listed.
- The start date is today or later, the end date is on or after the start date, the range is at most 14 days, and it starts within 60 days.
- The borrower has no other open request for the same tool and at most 5 open requests in total.
- The range does not overlap an approved, unreturned loan on the tool.

Rules for approval, all checked in one mutation:

- The loan is `requested` and the actor is the lender.
- No approved, unreturned loan on the tool overlaps the range. An overdue loan counts as occupying every day up to today.
- Every other `requested` loan on the tool that overlaps the approved range moves to `declined` in the same transaction, and each one gets its own notification.

Two lenders' devices approving conflicting requests at the same moment cannot both succeed, because Convex runs the two mutations serializably and retries the loser against the new state.

Every 10 minutes a Convex cron compares the stored community date with the calendar in `Asia/Kolkata`. When they differ, one mutation writes the new date and moves `requested` loans whose start date has passed to `expired`; otherwise it writes nothing. Queries take today's date from the clock and read the `communityDay` row only as a dependency, through the query wrappers, so an open screen follows midnight within 10 minutes and a fresh read is right at once. If the expiry fails, the row stays on the old date and the next check tries again.

### Availability

A tool is shown as `on loan` when it has an approved, unreturned loan whose start date is today or earlier. Otherwise it is `available`. Signed-in users also see the day it is due back, which is the end date of that loan. Once the loan is overdue they see `on loan` without a day, because none can be promised. The tool page also draws its booked date ranges in a calendar and gives them in words to a screen reader, so a borrower picks free dates before submitting.

### Lending record

A tool has gone out on a loan when the loan is approved and its start date has come, or when it was marked returned on or after its start date. A loan marked returned earlier never went out, because marking it returned is how a lender calls off an approved loan. From the loans that went out, a lender sees how often each of their tools was lent, how many loans each borrower returned to them, how many of those late, and which loans the borrower has out now. A return is late when the lender marks it after the end date. All of it covers the lender's own loans only.

### Removing a listing

| Who | When allowed | Effect |
|---|---|---|
| Owner | No approved, unreturned loan exists on the tool | `isListed` becomes false. Open requests are declined with notifications. The listing's picture is deleted. |
| Admin | Always | Same effect. An approved loan stays open so the tool is still tracked until it is returned, and it shows the render or the drawing in place of the picture. An `auditLog` row is written. |

### Pictures of tools

| Event | Effect |
|---|---|
| A lender saves a listing with a new picture | `photos.reserve` writes a `reserved` row and signs a ticket for one `PUT`, good for 300 seconds. |
| The listing takes the picture | The receipt is verified and the row becomes `attached`. It has to be `reserved`, by the same person and for the same tool, so a picture is used once. |
| The picture is replaced or removed, or its listing is removed | The row becomes `discarded` in the same transaction and the delete is scheduled at once. |
| No listing takes it within an hour | The sweep discards it. |
| The Worker confirms a delete | The row goes if the ticket ended more than 300 seconds ago. Until then the ticket could store the files again, so the row stays and a second delete follows. |
| A delete fails or has no answer after 10 seconds | The sweep, which runs every 5 minutes, sends it again after 5 minutes, 15 minutes, an hour and then every hour. |

## 7. Convex function surface

Names follow the call site: `api.loans.approve`, `api.tools.list`.

| Function | Kind | Wrapper | Rule |
|---|---|---|---|
| `catalog.listed` | query | public | Returns `name`, `category` and `isOnLoan` only, capped at 60 rows. The projection is built on the server. |
| `users.ensure` | mutation | identity | Creates or refreshes the caller's row. Never touches `role`. |
| `users.me` | query | user | Caller's own profile and role. |
| `tools.list` | query | user | Listed tools with availability and, while a tool is out on time, the day it is due back. Optional category. Paginated. |
| `tools.freeBetween` | query | user | Other neighbors' listed tools free on every day in `[startDate, endDate]`, newest first, capped at 60 with `isComplete`. Days before today are dropped before validating; an ended range returns empty and complete. |
| `tools.detail` | query | user | One tool, the lender's first name and Trusted Lender badge, the day it is due back, and booked ranges. |
| `tools.mine` | query | user | Caller's listings, including removed ones. |
| `tools.create`, `tools.edit`, `tools.remove` | mutation | user | Owner only for edit and remove. The argument `photo` is the Worker's receipt and sets the picture. In `tools.edit` null takes the picture away, and leaving it out keeps it. |
| `photos.isAvailable` | query | user | Whether the photos service is set up. The listing form has no picture field without it. |
| `photos.reserve` | mutation | user | A ticket to store one picture, for a new listing or for one of the caller's listed tools. 30 an hour for each person, 10 at once. |
| `loans.request` | mutation | user | Rules in section 6. |
| `loans.approve`, `loans.decline`, `loans.markReturned` | mutation | user | Lender only. |
| `loans.cancel` | mutation | user | Borrower only. |
| `loans.mine` | query | user | Loans where the caller is the borrower, with activity. |
| `loans.incoming` | query | user | Loans where the caller is the lender, with activity and the lending record of section 6. |
| `admin.loans` | query | admin | All loans. Paginated. |
| `admin.lenders` | query | admin | Users who own any listing, removed ones included, so a Trusted Lender badge can always be taken away. `listingCount` counts listed tools only. |
| `admin.listing` | query | admin | One listing, removed or not, with its lender's address and number of listed tools, and the requests and approved loans on it. |
| `admin.listedBy` | query | admin | The tools one user lists, newest first. Removed ones are left out. |
| `admin.removeListing` | mutation | admin | Section 6. |
| `admin.markTrusted` | mutation | admin | Sets `isTrustedLender`. |
| `admin.automationHealth` | query | admin | Counts by notification status, recent failures, heartbeats. |

Four functions run from the CLI and are not reachable from a client. `users.promote` grants the admin role, `seed.fill` fills an empty deployment with demo data, `seed.standIn` puts a Clerk test account in a demo neighbor's place, and `seed.standDown` ends that.

The deletes of pictures run through four internal functions: `photos.erase`, `photos.beginErase`, `photos.settleErase` and `photos.sweep`.

Errors are thrown as `ConvexError` with a code from a closed set: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `INVALID_INPUT`, `INVALID_TRANSITION`, `DATES_UNAVAILABLE`, `LIMIT_REACHED`. The client maps each code to a message.

## 8. Automation

### Notification lifecycle

```mermaid
stateDiagram-v2
  [*] --> queued: loan mutation commits
  [*] --> claimed: n8n claims a reminder key
  queued --> dispatched: n8n accepts the webhook
  queued --> dead: attempts exhausted, or n8n rejects the signature
  dispatched --> claimed: n8n claims the key
  dispatched --> dead: never claimed, attempts exhausted
  claimed --> sent: result sent
  claimed --> failed: result failed, proven not sent
  claimed --> unconfirmed: result unknown, or no result in 15 minutes
  unconfirmed --> sent: late result sent
  unconfirmed --> failed: late result failed
  failed --> claimed: claimed again
  failed --> dead: attempts exhausted
  sent --> [*]
  dead --> [*]
  unconfirmed --> [*]
```

A key can be claimed only from `queued`, `dispatched`, or `failed`. A `claimed`, `sent`, `unconfirmed`, or `dead` row refuses the claim. A row reaches `failed` only through a report that the attempt did not send, so no key is ever sent twice.

`unconfirmed` means the outcome is not known. Automation never sends such a message again. The row still accepts a late result, so a report that arrives after the 15 minutes settles it.

### Request notification (Convex pushes)

```mermaid
sequenceDiagram
  participant U as Browser
  participant X as Convex mutation
  participant A as Convex dispatch action
  participant N as n8n
  participant H as Convex HTTP actions
  participant M as SMTP

  U->>X: loans.approve
  X->>X: update loan, insert notification (queued), schedule dispatch
  X-->>U: success
  A->>N: signed POST with minimal payload
  N->>N: verify signature and sentAt
  N-->>A: 202
  A->>X: mark dispatched
  N->>H: signed claim(key, executionId)
  H-->>N: claimed true
  N->>M: send email once
  N->>H: signed result(key, executionId, sent)
```

Convex documents that scheduling from a mutation "is atomic with the rest of the mutation", so the loan change and its notification cannot diverge. It also documents that scheduled actions run at most once and are not retried, so the dispatch action records its own outcome and a cron sweep retries.

The mutation that changes a loan picks the recipient:

| Kind | Recipient |
|---|---|
| `loan.requested`, `loan.cancelled` | Lender |
| `loan.approved`, `loan.declined`, `loan.expired`, `loan.returned` | Borrower |
| `loan.overdue` | Borrower |

### Overdue reminders (n8n pulls)

```mermaid
sequenceDiagram
  participant S as n8n schedule
  participant H as Convex HTTP actions
  participant M as SMTP

  S->>H: signed GET /automation/loans/overdue
  H-->>S: loans due a reminder today, each with a key
  loop each loan
    S->>H: signed claim(key, executionId)
    H-->>S: claimed true, or false with a reason
    S->>M: send email once when claimed
    S->>H: signed result(key, executionId, sent, failed, or unknown)
  end
```

Reminder policy, evaluated in Convex: a loan is due when it is overdue, has had fewer than 6 reminders, and no reminder for it is `claimed`, `sent`, or `unconfirmed` with a date fewer than 2 community calendar days ago. The interval counts calendar days, so a run that starts a few seconds early cannot push a reminder to the third day. Counting `claimed` and `unconfirmed` keeps a reminder whose outcome is unknown from being followed by another one the next day. At claim time Convex checks again that the loan is still overdue, so a tool returned between the fetch and the send gets no reminder.

### Wire contracts

Convex to n8n, `POST {N8N_LOAN_EVENTS_WEBHOOK_URL}`:

```json
{
  "key": "event:k57e2m9x",
  "kind": "loan.approved",
  "occurredAt": "2026-12-24T10:15:00Z",
  "sentAt": "2026-12-24T10:15:02Z",
  "recipient": { "firstName": "Asha", "email": "asha@example.com" },
  "tool": { "name": "Cordless drill" },
  "loan": { "startDate": "2027-01-04", "endDate": "2027-01-06" },
  "link": "https://lendloop.example/requests/k57a2h9x"
}
```

Those are all the fields. The payload has no user ids, no Clerk ids, no description, and nothing about the other party beyond what the message text needs. `sentAt` is the time of this dispatch attempt and is what the receiver checks for freshness. Reminder items returned by the overdue endpoint have the same shape plus `loan.daysOverdue`, so one delivery sub-workflow handles both. `link` opens the loan the message is about, at `/incoming/<loan id>` for its lender and at `/requests/<loan id>` for its borrower.

n8n to Convex, on the Convex site URL:

| Method and path | Body | Response | Idempotency |
|---|---|---|---|
| `GET /automation/loans/overdue` | none | `{ asOf, loans: [...] }` | Read only. Records the heartbeat. |
| `POST /automation/notifications/claim` | `{ key, executionId }` | `{ claimed: true }` or `{ claimed: false, reason }` with reason `in-flight`, `sent`, `unconfirmed`, `dead`, or `stale` | Only a `queued`, `dispatched`, or `failed` row, or a new reminder key, can be claimed. |
| `POST /automation/notifications/result` | `{ key, executionId, outcome, channel, error? }` with outcome `sent`, `failed`, or `unknown` | `200` | `executionId` is the id sent in the claim. A report from an execution that does not hold the claim is ignored, so a repeated `failed` report cannot undo a later claim. Repeating an outcome changes nothing. `sent` cannot be overwritten. |
| `POST /automation/failures` | `{ workflow, executionId, node, message, hasReachedSend }` | `200` | Upsert on `executionId`. |

Unsigned, badly signed, or stale requests get `401` with an empty body. n8n itself answers `422` to a body that is not JSON, before any workflow starts.

### Signatures

| Direction | Secret | Signed bytes | Freshness | Headers |
|---|---|---|---|---|
| Convex to n8n | `CONVEX_TO_N8N_SECRET` | The raw request body | `sentAt` inside the body | `X-LendLoop-Signature: v1=<hex>` |
| n8n to Convex | `N8N_TO_CONVEX_SECRET` | `<timestamp>.<METHOD>.<path and query>.<raw body>` | `X-LendLoop-Timestamp`, Unix time in whole seconds as decimal digits | `X-LendLoop-Timestamp`, `X-LendLoop-Signature: v1=<hex>` |
| Convex to the photos Worker (uploads through the browser, and deletes) | `PHOTOS_SECRET` | `<timestamp>.<METHOD>.<path>` | `X-LendLoop-Timestamp` | `X-LendLoop-Timestamp`, `X-LendLoop-Signature: v1=<hex>` |
| Photos Worker to Convex, carried by the browser | `PHOTOS_SECRET` | `stored.<key>.<width>x<height>` | None. A receipt is good once, because the row leaves `reserved`. | None. It is the field `receipt` of the answer. |

A request from n8n with no body signs an empty body, so the signed string of the overdue fetch is `<timestamp>.GET./automation/loans/overdue.` with the trailing dot. The algorithm is HMAC-SHA256. Every receiver rejects a time more than 300 seconds from its own clock. A replay inside that window changes nothing, because every write is idempotent by key.

Convex signs and verifies with Web Crypto, which its default runtime provides, and compares signatures in constant time.

One secret serves both directions of a picture. A request text starts with digits and a receipt text with a word, so neither signature can pass for the other. Convex and the Worker sign with the same code, `shared/signer`.

n8n signs and verifies with the Crypto node's Hmac action, which reads the secret from a Crypto credential. There is one credential per direction, plus a verify-only credential for the Convex to n8n secret being retired, which holds the current secret outside a rotation. No secret appears in a workflow, in exported JSON, or in the n8n environment. The Webhook node runs with its Raw Body option, which puts the exact request bytes in the binary property `data`, and the Crypto node signs that property. The dispatch signature covers the body alone because the Hmac action signs one file or one text value, and a header cannot be prepended to a file. An If node then compares the computed signature with the header. A plain string comparison is not constant time, so the workflow passes both values through the Hmac action once more and compares those two outputs, which gives an attacker nothing to measure.

For calls to Convex, n8n builds the body as a string, signs the string shown in the table, and sends that same string as the request body, so the signed bytes and the sent bytes are identical.

Rotation works by having each receiver accept the current and the previous secret during a changeover.

### n8n workflows

All four are exported to `n8n/workflows/` with `n8n export:workflow`, which writes workflows only. The files hold credential references by id and no secret values, and CI scans the folder for secret patterns. Workflow ids and credential ids are fixed in the exports so the references resolve after import.

| Workflow | Steps |
|---|---|
| `request-notification` | Webhook (POST, Raw Body, response sent by a Respond to Webhook node). Verify the signature and `sentAt`. Respond `401` and stop, or respond `202`. Start `deliver-notification` without waiting for it. |
| `overdue-reminders` | Schedule trigger, daily at 09:00 community time. Signed GET of overdue loans, 3 tries. One item per loan. Start `deliver-notification` for each item without waiting, so one loan cannot hold up another. |
| `deliver-notification` | Signed claim carrying the execution id. Stop when not claimed. Render the template for the kind, under the logo, which the app serves as a PNG. The button of the email names what its link opens: the request while nothing is booked, the loan after that. Send the email once, with no node retry. Classify the outcome. Report the result, retrying every 2 minutes for up to 1 hour. |
| `error-handler` | Error Trigger. Signed failure report to Convex with the execution id, the last node executed, and whether the run had reached the send step. Email to the ops address. Set as the error workflow of the other three. |

The send step reports one of three outcomes:

| What the send step returned | Outcome | What Convex does |
|---|---|---|
| The mail server accepted the message | `sent` | The row is `sent`. |
| An error that proves the message was not accepted: connection refused, host not found, authentication rejected, recipient rejected | `failed` | A loan event is dispatched again with backoff. A reminder is offered again by the next daily run. |
| Anything else, including a timeout | `unknown` | The row is `unconfirmed` and is not sent again. |

The classification defaults to `unknown`. If the send node exposes no usable error code, every error is `unknown`, which can leave an email unsent and cannot duplicate one.

The result report waits 2 minutes between tries. n8n writes an execution to its database when a wait is 65 seconds or longer, so a pending report is held in the database between tries.

n8n settings the design depends on:

| Setting | Value | Reason |
|---|---|---|
| `N8N_BLOCK_ENV_ACCESS_IN_NODE` | `false` | Workflows read non-secret settings such as `CONVEX_SITE_URL` from the environment. n8n 2 blocks that by default. |
| `N8N_ENCRYPTION_KEY_FILE` | path to a mounted file | Keeps the credential encryption key out of the environment that workflows can read. |
| `EXECUTIONS_DATA_SAVE_ON_SUCCESS` | `none` | A successful run leaves no stored payload. |
| `EXECUTIONS_DATA_SAVE_ON_ERROR` | `all` | A failed run stays inspectable. |
| `EXECUTIONS_DATA_PRUNE`, `EXECUTIONS_DATA_MAX_AGE` | `true`, `336` | Stored runs are deleted after 14 days. |
| `NODE_FUNCTION_ALLOW_BUILTIN` | unset | No workflow needs a Code node to import a module. |

The `n8n-init` compose service runs `n8n import:credentials --input=<file>`, `n8n import:workflow --separate --input=<folder>`, and `n8n publish:workflow --id=<id>` for each workflow, because imported workflows start inactive. A setup script generates the credentials file from `.env`. The file is git-ignored. n8n runs the workflows from its own database, so a changed file in `n8n/workflows/` takes effect when `n8n-init` runs again: stop n8n, then start it with `docker compose up -d n8n`.

### Retries and visibility

| Layer | Behavior |
|---|---|
| Dispatch from Convex | First attempt right after the commit. On failure, backoff of 30 seconds, 2 minutes, 10 minutes, 1 hour. After 5 attempts the row is `dead`. A `401` or other non-retryable `4xx` from n8n marks it `dead` at once. `404`, `408`, `425`, and `429` are retried, because n8n answers `404` while a workflow is unpublished or still loading. |
| Sweep | A Convex cron every 5 minutes. It dispatches loan-event rows again when they are `queued`, `dispatched` but never claimed, or `failed`, once `nextAttemptAt` has passed. Nothing was sent in any of those three states. It moves a `claimed` row with no result after 15 minutes to `unconfirmed`. |
| Send in n8n | One attempt per claim. A node retry after a timeout could send twice, so there is none. |
| Run crash in n8n | The error workflow reports the execution, and Convex finds the notification that execution claimed. If the run had not reached the send step, the row becomes `failed` and is retried. Otherwise it becomes `unconfirmed`. Only a row that is still `claimed` moves. A report that arrives after the row became `unconfirmed` leaves it, and a late result still settles it. |
| Reminders | No sweep. The next daily run offers the loan again when the policy allows it. |
| Silent failure of n8n itself | Each daily fetch updates a heartbeat. The admin health view shows a warning when the heartbeat is older than 26 hours. |

Nothing fails silently. A notification that did not go out is a `failed`, `dead`, or `unconfirmed` row. A crashed run is an `automationFailures` row and an ops email. A stopped n8n is a stale heartbeat. All of them show in the admin health view.

The delivery guarantee: no notification key is sent twice. A notification goes unsent only when its attempts are exhausted or its outcome cannot be known, which happens when the mail server gives no definite answer or n8n stops during the send. Each case is visible to an admin and on the loan, and the state the email would have announced is already in the app. Section 19 describes the mail provider change that removes the unsent case too.

## 9. Frontend and UX

### Routes

| Route | Access | Content |
|---|---|---|
| `/` | Public | Name, tagline "Borrow what you need. Lend what you don't.", every listed tool with its category and whether it is on loan, the button "Sign in to lend or borrow". |
| `/sign-in` | Public | Clerk sign-in and sign-up. Leads to `/home`, or to the page that sent the visitor here. |
| `/home` | Signed in | A headline that says the most important thing of the day, a card for each tool with requests to answer, the loans by the day that comes next, and the tools that are free today. A person with nothing open sees one free tool large, five more, and the categories of what they could lend. A card and a row lead to their loan on Incoming or My requests. Any address below `/home` leads here. |
| `/tools`, `/tools/[toolId]` | Signed in | All listed tools with availability, and one of them with its lender's first name, Trusted Lender badge and a calendar, five weeks at a time, that shows its booked days and the reader's own loans on it. A borrower chooses days there and sends the request. `?startDate=` and `?endDate=` pre-select a valid, free range. While the request waits, the same pane shows it with a button that cancels it. The category filter is `?category=` on both. A tool that is gone gets a message and a button to all tools. |
| `/listings`, `/listings/[toolId]`, `/listings/new` | Signed in | My listings with where each tool is, one of them with its form open and its removal under it, and the form for a new one. `/listings/new?category=` opens the form with that category chosen. A removed listing stays in the list and opens read only. |
| `/requests`, `/requests/[loanId]` | Signed in | Requests I sent, with status, the lender's email once approved, cancel, and activity. |
| `/incoming`, `/incoming/[loanId]` | Signed in | Requests I received, with approve, decline, mark returned, the borrower's email once approved, and activity. |
| `/admin` | Admin | Leads to `/admin/loans`. |
| `/admin/loans` | Admin | Every loan with both parties and its messages. |
| `/admin/listings`, `/admin/listings/[toolId]` | Admin | Every listed tool, newest first, and one of them with its lender, its requests and approved loans on a strip of days, and the way to remove it. A removed one still opens by its address. |
| `/admin/lenders`, `/admin/lenders/[userId]` | Admin | Everyone who owns a listing, those with nothing listed now under a heading of their own, and one of them with their address, the Trusted Lender switch and what they list. |
| `/admin/automation` | Admin | Counts of notifications by stage, the last call of each scheduled workflow, and recent failures. |
| Any other address | Public | A 404 page with the loop of the logo, empty, and a button to the homepage. |
| Any address, when the server fails | Public | The logo, one sentence and a button that loads the page again. The server can fail before it renders, for example in the proxy, and then Next.js sends a static page that only the Pages Router can replace. `src/pages/500.tsx` is that page and the only one outside `src/app/`. |

### Rendering and data flow

- The public page is a server component that preloads `catalog.listed` with `preloadQuery` from `convex/nextjs`, so the list is in the first HTML response and the page works before JavaScript loads. It then stays live through a Convex subscription.
- App routes are client components on Convex subscriptions. A new incoming request appears on the lender's screen with no refresh, and the nav shows a count of pending incoming requests.
- `clerkMiddleware()` in `src/proxy.ts` redirects signed-out visitors from app routes to the sign-in page, which brings them back to the address they asked for. That is a convenience. Convex is the security boundary. The proxy and `ClerkProvider` name `/sign-in` as the sign-in page, so no environment variable has to. Sign-up is a step of the same page. Clerk's form renders in the browser only, because Clerk adds an element once it has loaded that the server's HTML cannot have.
- Signed-in pages stand in one frame of three panes: the sidebar, a list, and the one thing opened. All three show from 64rem of width. The sidebar is 15rem wide, or 4.375rem collapsed to its icons, and the list 25rem. The browser remembers which of the two a person chose. The sidebar has the logo at its head, a button on its edge that collapses it, a Tabler icon beside each link, a curved rail from a link to the place under it that shows, and the account in a button at its foot. The sidebar, its button and its menus have no borders or rules, and fills set them apart. That button opens the account's email, the themes, the account dialog and sign out. The list narrows first, so the opened pane never has less than 30rem. Under 64rem the sidebar is a bar with a full-screen menu, and one pane shows at a time. Home, Admin loans and Admin automation use one wide pane in place of the list and the opened thing.
- The opened thing is a nested route, so it has an address and survives a reload. A section's `layout.tsx` holds the list, and its pages are the opened pane. With nothing opened, a wide window shows the first row of the list as opened, in place and without a redirect. A phone shows the list, and with something opened only that thing, with a link back that names the list. An action can hand over to another thing than the opened one, for example the approval of the second of two requests. That thing then shows at once, its address takes the place of the first one in the history, and the pane starts at its top. A loan that is closed while its address is open stays in the pane.
- The tab of the browser names the opened thing. The name comes from the data, because the metadata of a route is static.
- Every signed-in route is a static shell. The frame shows placeholders until `users.ensure` has finished. Queries, the count on Incoming and the Admin links come after that. The placeholder of the opened pane has the shape of what the section opens: a strip of days with facts, a form, a setting with a list of tools, or the full day of Home.
- A query that fails shows a notice with Try again in its own pane, and the other pane keeps working. The frame reads two queries of its own, the count on Incoming and the profile, and neither takes the page away when it fails. A count that fails shows no number, and the frame asks for it again when the address changes or a person presses Try again in a pane. Until then it stops reading the query, because Convex answers all readers of a query from one subscription, and Try again in a pane would get the old failure back. When only the count fails, the number stays away until the next address or the next Try again. The profile stays as `users.ensure` returned it. A refused admin query shows that only an admin can open the page.

### UX rules

- The app is the primary channel and email is the secondary one. Every state a notification announces is already visible in the app, so a failed email never hides a decision from a user.
- Approve, decline, cancel, and mark returned update optimistically and roll back with a message on error.
- Removing a listing and declining a request ask for confirmation. The second press of a double click does nothing there: the buttons of the question take no press for 400ms after it opens, and its overlay covers the page for 400ms after it closes.
- A list with nothing in it says so and names the next action, on a wide window in the opened pane. While data loads, both panes show still placeholders where the content will stand. One of the two says to a screen reader what loads: the list while its placeholder is on the screen, and otherwise the opened pane.
- On My listings, My requests and Incoming, an empty list hides the list pane on both phone and desktop and gives the full width to what the person can do next; the list pane returns with the first row without a reload. Empty My listings shows the eight categories as large cards that open `/listings/new?category=`. Empty My requests shows fourteen days starting on the coming weekend and the free tools for those days in five columns, linking to `/tools/<id>` with those days chosen. Empty Incoming shows the person's listed tools with what is missing on each (picture, description, free days) and the action that fixes it, or the categories if nothing is listed.
- The headline of Home says one thing, the first of these that is true: a neighbor has not brought back a tool, the person has to give one back late, requests wait for an answer, the next handover, the person waits for an answer. Several of one kind are counted in words. Under it stand at most four cards and at most six rows, and links say how many more there are.
- A card on Home answers one request. A tool with several requests has one card, which says how many there are and opens them on Incoming, because an approval there can turn other people down.
- An answer on Home moves nothing. The card keeps its place and its size and says what became of the request, and a loan that was marked returned keeps its row, so the second press of a double click reaches nobody. Both go once the person leaves the page or hides its tab.
- People type the names of tools, such as "Car ramps", "Makita DHP482" and "Dad's old saw". A phrase begins with the name as it was typed and has no article, no verb and no pronoun for it: "Jigsaw, back from Healer".
- In the calendar of the request form, booked days, days that have passed and days too far ahead cannot be chosen, and the form shows the same limits the server enforces. Limits come from the shared constants so the two cannot drift.
- Every request that waits for a tool is answered in one pane. Requests that share days stand side by side under one strip, which hatches the days they share, and a sentence names them. A request that shares no day with the others has its own strip below. The words under the buttons say what approving one does to the rest.
- A strip shows seven or fourteen days around the loan it is about, and every other open loan of the tool that falls on them. A loan shorter than a week starts on the second day of its strip. A late loan reaches to today, with the reminders that went and the next one marked under it. The strip of a listing in Admin is placed from its other end: it stops the day after the last loan it has room for.
- Each opened loan lists its messages from `notifications`, newest first, for example "2 days ago" beside "Reminder sent". "Approval notice could not be delivered" is written in the red of the signal. "Approval notice not confirmed" is not, because it may have arrived.
- What a person types into a listing is kept while they look at another one, until it is saved or cancelled. A live update never replaces typed text.
- Layouts are designed for a phone first. A page reflows down to 320 CSS pixels. The display sizes shrink with a window that is too narrow for them, and the name of an opened thing shrinks further until its longest word stands on one line. The headline of Home takes two lines, also when one would hold it, so a shorter one moves nothing under it. `src/lib/dates` joins the parts of one date with a no-break space, so a date never breaks across two lines. Status is always written as text and never conveyed by color alone. All controls work from the keyboard and have visible focus.
- When an action or a link takes itself away, the focus goes to the opened pane, to what says the thing is gone, or to the row of the thing that shows next. On Home it goes to the next card that waits, after the last card to the headline, and after Mark returned to the link of the same row. In a wide window the opened pane also takes the focus when the address names something else and nothing on the screen holds it. A link into another section starts with nothing focused, as a page that loads does. A row that "Load more" adds takes the focus as the first of its page. A form that cannot be sent moves the focus to its first field with a problem. The way out of an empty category moves it to the opened pane, and in the list to the filter "All".
- A tool shows the picture its lender added. Without one it shows the render whose name it has, whatever the case of the name, and without that the drawing of its category in a list and its name in the largest type when opened. A picture that does not load counts as none. Pictures and renders stand at the top right of the opened pane, clear of all text, and the tool is shown whole. On Home it is shown whole too: at the right of its name on a card, in the right half of a card that is 44rem wide or more, and beside the headline of the offer or under it on a phone. A tool without a picture has the drawing of its category there. In a row of free tools a photo is cropped to a box of 104 by 78. Behind the header of a wide pane the tool itself, without the clear space of its file, ends at the right edge of the content, 40px from the edge of the pane, at every width. It begins at least 20px under the top of the pane and ends at least 10px above the place where the next title can begin. Where the title leaves too little room, the tool is drawn smaller. In a pane wider than 824px a render beside a form grows by about a third of the extra width, to 720px at most, and stands in the middle between the form and the right edge. Each render has its own places in `src/components/ui/detail/constants.ts`: behind the header of a wide pane, behind that of a narrow one, and beside a form. A new render needs such a row, set in the running app, and its clear space in `src/lib/renders/constants.ts`.
- The form of a listing takes one picture, chosen or dropped. The browser turns it upright, makes it small and sends it when the listing is saved, with the progress at the field. A picture that cannot be opened or sent is explained there, nothing is saved and the typed text stays. A chosen picture is kept with the typed text while its lender looks at another listing.
- UI stack: Tailwind CSS and the components of `src/components/ui/`, on Radix primitives where an element has behavior of its own (menu, dialog, select, switch), and Sonner for messages at the foot of the opened pane. The sidebar and the account menu draw their icons with `@tabler/icons-react`. What is inside a pane arranges itself by the width of the pane, and a row by the width of its list, through container queries. `/styleguide` shows every component in both themes and one whole sample section, in development only.
- Signed-in pages have light and dark themes. The homepage and the sign-in page are light only.

### Visual language

LendLoop looks like the product sheet of a precision instrument. Tools are shown the way a camera maker shows a camera: studio renders on cool grey, a plain technical headline, and specifications set in monospace.

| Element | Rule |
|---|---|
| Ground | Cool grey that shifts slowly from light (`#e6e8eb`) to deeper (`#c9ced5`). No pure white page. Dark theme for signed-in views: near-black ground with the same accent. On signed-in pages the ground lies under the sidebar and the list. The opened thing stands on a raised surface (`#fafbfc`, dark `#25292e`), and the opened row of the list has the same fill, so the two read as one sheet. |
| Ink | Black for text and rules. One mid grey for secondary text, `#4d5158` on light and `#aab0b9` on dark. |
| Accent | Orange (`#ff7a29`), a lighter shade matching the orange controls on the 3D tool renders (stored in the `--volt` CSS token). It is a solid block behind black text: a count, a price-tag style label, a highlighted word, the filled button of the signed-in app, and a request that waits for an answer, as its status in a row and as its days on a strip. It also fills the recess of a switch that is on, and draws a 4px line at the left edge of the opened row. The selected filter is black, and in the sidebar the count and the icon of the current link are orange. The logo is the one other place for it. It is never a text color and never a gradient. |
| Signal | One red (`#b3121d` on light, `#ff7a70` on dark) for errors, overdue loans and destructive actions, always with text that carries the meaning. |
| Display type | Matter SQ, a plain sans with round letters and square dots. Titles are at weight 570 and all other text at 430, from one variable file. Tight tracking, large sizes. Headlines break into short lines. The site serves the owner's copy from `public/fonts/`, which git ignores, because the font is commercial and must not enter the repository. Instrument Sans stands in where the file is missing. Capitals are equally tall in both, words stand equally far apart and a line is equally high, so a page has one layout. |
| Data type | One monospace face, uppercase, at 14px and 13px, for button labels, specifications, statuses, short dates, counts and identifiers. It is Cartograph CF Light, served the same way, and Spline Sans Mono stands in. Capitals are equally tall and a label is equally wide in both. A label that states a fact, such as a status or a specification, is in full ink. One that only adds to the line above it, such as the second line of a row or a weekday, is in the grey ink. Names of facts, form labels and hints are small sans in the grey ink. Body copy stays in the sans at small sizes. |
| Logo | A carabiner with its gate open, alone or beside the name in Special Gothic Condensed One. The gate, the part that moves, is orange in both themes. The loop and the name take the color of the text around them, black on a light theme and light grey on a dark one. Every header has the logo, with the carabiner alone where the name does not fit. On a phone with something opened, the link back stands in its place. The public 404 page has it as a picture. App icons, the browser icon and the emails have it on a black block, with a light loop. `src/components/ui/logo.tsx` draws it and `brand/instrument/` holds the masters. |
| Marks | Plus-shaped registration marks at section corners, 1px rules beside specification lists, a thin circle outline behind the tape measure, a label block with a barcode. Each one marks structure and none is scattered for decoration. |
| Imagery | Studio renders of 25 tools, one for every tool of the demo and two more (tape measure, work torch), designed as one family in the manner of Dieter Rams: off-white plastic or cloth, matte black grips and controls, plain metal, and one orange part on each. A number that a listing of the demo names, such as 4 m, 2 t or 10 l, is printed on the tool. No tool carries a brand or copies a real product. They are made with Blender from `art/` and published as cutouts on a transparent ground. Soft light, no cast color. A tool is never drawn larger than its file at a device pixel ratio of 2. A file keeps clear space around its tool. `src/lib/renders/constants.ts` lists how much, measured from the alpha channel. On the homepage each tool casts a soft shadow down and to the right, away from the daylight. |
| Photographs | A lender's picture stands on the sheet like a printed plate: whole, in its own proportions, with square corners, no shadow and a hairline in the color of the rules inside its edge. It stands 40px from the top and the right edge of the pane, at most 392 by 242, or 480 by 320 in a pane of 69rem or more. On a phone it follows the text and is at most 320 high. Beside a form it is level with the first label, at most 560 by 560, and in the middle of the room that the form leaves. In a row its middle fills the 40px circle. It is never drawn larger than its file. |
| Buttons | Primary: a filled pill with a monospace uppercase label, orange with black words in the signed-in app and its account window, black with white words on the public pages, the sign-in page and the error pages. Under the pointer the fill moves 15 percent toward the color of its words. A page has one filled button and outlines its other actions. An approval is always filled: each card on Home has one, and so has each of several requests that share days. Secondary: 1px outline. Destructive: the red of the signal as an outline, and as a fill in the dialog that confirms. The arrow glyph is for the public pages. Small buttons are 32px high with a 44px touch target. |
| Days | A loan is a bar on a row of days: orange for a request that waits for an answer, on the lender's side as on the borrower's, and for the days being chosen in the request form, black for a loan that is out, red for the days it is late, flat grey for days booked by somebody unnamed, and a hatch where two requests overlap. An approved loan that has not started is an outline. A bar too short for about four letters of its label shows none. In a calendar, a day that cannot be chosen because it has passed or is too far ahead is fainter. The words beside the strip say the same. |
| Motion | One orchestrated moment on the homepage. Controls in the app animate only in answer to an action. Reduced motion gets still images. |

### Homepage

| Section | Behavior |
|---|---|
| Opening | A render of a cordless drill, shown whole beside the tagline, or above it on a phone. Silver light and shade slant in from the top left corner and hold still while the drill turns. The tagline, an orange block holding the live count of tools free today, the sign-in button, and a list of categories with how many are free. The drill turns as the visitor scrolls, where the screen is tall enough to hold the opening, and stays clear of the tagline and the list. Under reduced motion or Save-Data the still shows and no turn frame is requested. |
| Free to borrow today | Every listed tool in a monospace specification list grouped by category, each row with its status written out as `AVAILABLE` or `ON LOAN`. The torch and the sheet sander stand beside the list as cutouts, stacked from tablet width and side by side above the heading on a phone. Rays of light fan out behind them and fade before the lower half of the list. The list is plain HTML and is in the first response. |
| What you lend comes back | The tape measure on a thin circle outline in a pool of light, with the three steps of a loan (request, approve, return) and what the reminders do. |
| Closing | The socket set in the light of a window whose frame casts a soft shadow, an orange label, and the sign-in button again. The logo ends the page. From tablet width it is the carabiner alone, and the rail of the socket set stands level with its foot. |

- The homepage's ground has a fine grain, and each section has its own daylight from the top left. The light belongs to its section and scrolls with it, fades toward each section's ends, and stays weak under grey text. Grain and light are drawn in CSS by `src/components/home/ground/`, with no image file, and are left out under forced colors and for a visitor who asks for more contrast.
- The page shows only what section 12 allows an anonymous visitor: tool name, category, and whether it is on loan.
- `catalog.listed` supplies the list and the count through `preloadQuery`. The server's copy of the list may be a minute old, and the page updates it once the browser connects. If the list cannot be read, the page says so and leaves the count out, and the browser subscribes by itself so the list appears once Convex answers. `SAMPLE_CATALOG` feeds the style guide only.
- Without JavaScript the page is complete and still. Reduced motion gets the same still page.

## 10. Reliability

| Failure | Effect on users | Recovery |
|---|---|---|
| n8n is down | None on lending actions. Emails are delayed. | Dispatch retries with backoff, then the sweep. Rows go `dead` after 5 attempts and show in admin health. |
| SMTP is down | Emails are delayed. | n8n reports `failed` when the connection is refused, and Convex dispatches again with backoff. |
| n8n crashes in the middle of a run | One email is delayed, or at worst not sent. | The error workflow reports the execution. Before the send step the row is retried. At or after it the row is `unconfirmed` and is not sent again. |
| A result report is lost | None. No duplicate is sent. | n8n retries the report for an hour. The row is `unconfirmed` after 15 minutes and a late report settles it. |
| A webhook is delivered twice | None. | The second claim is refused. |
| n8n is wiped while a claim is in flight | At worst one duplicate email. | n8n restarts its execution ids after a wipe, and a failure report names an execution id and no key. A new run that reuses the id of a claim made in the last 15 minutes and fails before its send releases that claim. Do not wipe n8n while any notification is `claimed`. |
| The daily reminder run is missed | Reminders arrive a day late. | The next run picks the loans up. The heartbeat warning shows after 26 hours. |
| Convex is down | The app is unavailable. | Convex is the one hard dependency by design. Daily n8n runs fail loudly through the error workflow and catch up on the next run. |
| Clerk is down | New sign-ins fail and existing sessions end when their token expires. The public page keeps working. | Recovers with Clerk. |
| Two approvals race for overlapping dates | One succeeds. The other gets `DATES_UNAVAILABLE`. | Serializable mutations. |
| Clocks differ between Convex and n8n | None within 300 seconds. | Signature tolerance. |
| The photos Worker or R2 is down | A listing with a newly chosen picture is not saved, and the form says that the picture was not sent. A picture that does not load gives way to the render or the drawing. Everything else works. | The lender saves again, or without the picture. |
| A delete of a picture fails | The listing no longer shows the picture. Somebody who kept its address can still open it. | The sweep sends the delete until the Worker confirms it. |
| A picture is sent and its listing is never saved | None. | The files are deleted after an hour. |
| The photos service is not set up, or is turned off | The form has no picture field, and tools show renders and drawings. | Set `PHOTOS_URL` and `PHOTOS_SECRET`. Deletes that waited are sent then. |

Design targets: a lending action is confirmed in under 300 ms at the 95th percentile, a notification is dispatched within 5 seconds of the commit when n8n is healthy, and reminders are out by 09:15 community time.

## 11. Reachability

| Hop | Local profile | Hosted profile |
|---|---|---|
| Browser to Next.js | `http://localhost:3000` | Vercel URL |
| Browser to Convex | `http://localhost:3210` | `https://<deployment>.convex.cloud` |
| Convex to n8n webhook | `http://n8n:5678/webhook/...` on the compose network | `https://<n8n host>/webhook/...` |
| n8n to Convex HTTP actions | `http://backend:3211` on the compose network | `https://<deployment>.convex.site` |
| n8n to SMTP | `mailpit:1025` | Provider on port 587 with TLS |
| Convex to Clerk keys | Outbound internet | Outbound internet |
| Browser to the photos Worker | `PHOTOS_URL`, where pictures are turned on | `PHOTOS_URL` |
| Convex to the photos Worker | Outbound internet | Outbound internet |

The local profile needs no tunnel and no inbound port from the internet. Clerk is the one cloud service the app needs, and it is only called outbound. Pictures of tools use Cloudflare when they are turned on, and that is outbound too. The application code is identical in both profiles and only environment variables differ.

The compose file starts the Convex backend and dashboard from Convex's published self-hosting images, with the API on port 3210, HTTP actions on 3211, and the dashboard on 6791. `docker compose exec backend ./generate_admin_key.sh` prints the admin key, and the Convex CLI deploys to the backend through `CONVEX_SELF_HOSTED_URL` and `CONVEX_SELF_HOSTED_ADMIN_KEY`.

Every image in the local profile is pinned by tag and digest. n8n is pinned to a 2.x release, the line this design is written against.

In the hosted profile only the n8n `/webhook/*` path is public. The n8n editor and API sit behind access control and are never exposed.

The photos Worker is deployed by hand from `workers/photos/`, with the route and, the first time, the secret given on the command line. The public host is in no tracked file. The README has the commands. A change of the signed texts or the limits in `shared/` needs a deploy of the Worker and of Convex.

## 12. Security and data minimization

| Threat | Control |
|---|---|
| A client calls functions directly with forged arguments | Wrappers, actor from `ctx.auth`, ownership checks in the transaction, validators on every argument. |
| Reading another user's loan by guessing ids | `NOT_FOUND` for non-parties. |
| Privilege escalation to admin | No client-callable function writes `role`. Promotion is an internal function run from the CLI. |
| Forged or replayed automation traffic | HMAC per direction, timestamp window, idempotent writes. |
| Secret leakage | Signing secrets live in Convex environment variables and n8n Crypto credentials, and nowhere in the n8n environment. `.env.example` is committed with every secret blank, and with values only for non-secret local defaults. CI scans workflow exports. |
| Cross-site scripting | React escaping, no raw HTML injection, a content security policy and standard security headers from Next.js. `script-src` allows inline and https scripts, because Clerk's policy without a nonce requires it and a nonce would stop the homepage from being static. React escaping is the main defense. `img-src` and `connect-src` name the origin of `PHOTOS_URL`. |
| Spam listings or requests | Per-user caps from section 6 and a rate limit on create and request mutations through `@convex-dev/rate-limiter`. |
| Personal data leaking through automation logs | n8n does not store execution data for successful runs. Failed runs are kept 14 days. Error reports carry a message and no payload. |
| Storing files without leave, or too many | The Worker takes an upload only with a ticket Convex signed for one key, good for 300 seconds. Convex gives a person 30 an hour. The large file has at most 2 MB and 1200 pixels on an edge, the small one 200 KB and 256 pixels, and no file is written over. |
| A file that is something other than a picture | The Worker finds the type from the bytes and takes JPEG and still WebP only. It serves them with that type, `nosniff` and a policy that lets the file load and run nothing. |
| A picture that gives away where it was taken | The browser draws the picture anew, and the Worker keeps only the parts of a file that are needed to draw it, with its color profile. |
| Finding a picture by guessing | Its address holds a random UUID, and Convex gives addresses to signed-in people only. |

Personal data held: first name, last initial, email, the Clerk subject, and the pictures lenders add to their listings. No phone number or address is collected.

Who sees what:

| Data | Anonymous | Any signed-in user | Other party of an approved loan | Admin |
|---|---|---|---|---|
| Tool name, category, and whether it is on loan | yes | yes | yes | yes |
| Tool condition and description | no | yes | yes | yes |
| Lender first name, last initial, Trusted badge | no | yes | yes | yes |
| Day a tool that is out is due back | no | yes | yes | yes |
| Booked dates of a tool, without who borrows it | no | yes | yes | yes |
| Email | no | no | yes | yes |
| Picture of a tool | no | yes | yes | yes |

A lender also sees the lending record of section 6, for their own loans only. Nobody but an admin sees what a borrower did with another lender.

A picture's address works for anyone who has it until the picture is deleted. A browser may keep its own copy for a day.

## 13. Observability

- Convex functions log structured JSON with the function name, actor id, and error code. They never log an email or a payload.
- The `notifications`, `automationFailures`, and `automationHeartbeats` tables are the operational record of the automation, surfaced in the admin health view.
- n8n keeps failed executions for 14 days for debugging.
- The photos Worker logs one line for each upload, delete and refusal, with a word from a closed set and the status. It never logs an address or a key, and Cloudflare's own log of requests is off. Convex logs each delete with the id of its row and the outcome.

## 14. Code structure

One repository, one package, pnpm.

```text
lendloop/
├── convex/
│   ├── schema.ts
│   ├── auth.config.ts
│   ├── convex.config.ts         # rate limiter component
│   ├── http.ts                  # /automation/* routes
│   ├── crons.ts                 # dispatch sweep, day check with request expiry
│   ├── catalog.ts               # registered functions, thin
│   ├── users.ts
│   ├── tools.ts
│   ├── loans.ts
│   ├── admin.ts
│   ├── photos.ts                # tickets for uploads, and the internal functions of the deletes
│   ├── seed.ts                  # demo board and stand-ins, run from the CLI
│   ├── automation.ts            # internal dispatch action and mutations
│   ├── day.ts                   # internal mutation the day check runs
│   ├── constants.ts             # policies of the backend alone: durations, dispatch, pictures
│   ├── lib/
│   │   ├── functions.ts         # the six wrappers
│   │   ├── validators.ts        # the enums as validators
│   │   ├── limiter.ts           # rate limits on create and request
│   │   ├── log.ts               # one JSON line about a call, with no free text
│   │   └── errors.ts
│   ├── testing/                 # World: a fresh deployment with a frozen clock, for the tests
│   └── model/
│       ├── index.ts             # LendLoop: root facade, built per call from ctx and actor
│       ├── types.ts             # cross-domain contracts
│       ├── users/index.ts       # Users
│       ├── audit/index.ts       # AuditLog
│       ├── tools/index.ts       # Tools
│       ├── photos/
│       │   ├── index.ts         # Photos: who may store a picture, and which listing shows it
│       │   ├── ledger.ts        # PhotoLedger: the rows and their status
│       │   ├── service.ts       # PhotoService: signs requests to the Worker, verifies its receipts
│       │   └── eraser.ts        # PhotoEraser: the action that sends a delete
│       ├── loans/
│       │   ├── index.ts         # Loans: the state machine, owns Calendar
│       │   ├── calendar.ts      # overlap, availability, lateness, today in the community time zone
│       │   ├── record.ts        # LendingRecord: what one lender's loans add up to
│       │   └── views.ts         # LoanViews: loans as response fields
│       ├── demo/
│       │   ├── index.ts         # Demo: the demo board
│       │   └── standIns.ts      # StandIns: a test account in a neighbor's place
│       ├── day/index.ts         # CommunityDay: the stored date, advanced with request expiry
│       └── automation/
│           ├── index.ts         # Automation: the database side, owns Outbox, Reminders, Monitor
│           ├── gateway.ts       # Gateway: the action side (fetch and HTTP actions)
│           ├── outbox.ts
│           ├── reminders.ts
│           ├── redact.ts        # takes addresses out of text from outside before it is stored
│           ├── validators.ts
│           ├── types.ts
│           └── monitor.ts       # heartbeats and failure records
├── shared/
│   ├── signer/                  # Signer: HMAC-SHA256, for n8n and for pictures
│   ├── photo-messages/          # PhotoMessages: the texts Convex and the Worker sign
│   ├── constants.ts             # limits and policies used by convex/, src/ and workers/
│   └── types.ts                 # enums and response types used by them
├── src/
│   ├── app/
│   │   ├── page.tsx             # public page
│   │   ├── sign-in/
│   │   ├── styleguide/          # every component and one whole sample section, development only
│   │   └── (app)/               # signed-in routes: one folder per section, its layout.tsx holds the list
│   ├── components/
│   │   ├── shell/               # the frame: sidebar, phone bar, panes, account gate, admin gate
│   │   ├── ui/                  # the kit: queue, detail, day-strip, tool, menu, loan-table and controls
│   │   └── …                    # one folder per domain: home (public), loans (with loans/home/ for signed-in Home), tools, listings, admin
│   ├── lib/
│   │   ├── routes/              # AppPaths: every address
│   │   ├── dates/               # LoanDates and DateWriter: every way a date is written
│   │   ├── clock/               # Clock: the minute and the day in the community time zone
│   │   ├── renders/             # ToolRenders: the render of a tool by its name
│   │   ├── photos/              # Photos: makes a chosen picture ready and sends it
│   │   ├── tool-pictures/       # ToolPictures: a tool's photo, its render, or none
│   │   ├── neighbors/           # NeighborNames: how a neighbor is named, and the words "Trusted Lender"
│   │   ├── tool-facts/          # ToolFacts: the category and condition of a tool in words
│   │   ├── loans/               # LoanBook: queues, phases, strips and sentences of loans
│   │   ├── booking/             # Booking: the days of a tool's calendar and what stands in the way of a request
│   │   ├── tools/               # Tools: queues of listings, drafts and their checks, the question before a removal
│   │   ├── catalog/             # Catalog: the public side of the board, read on the server
│   │   ├── enrollment/          # Enrollment: one `users.ensure` call per session
│   │   ├── errors/              # ErrorMessages: a thrown value in the words shown to a person
│   │   ├── theme/               # ThemePreference: the stored theme, shared between tabs
│   │   ├── security/            # the response headers `next.config.ts` sets
│   │   └── …                    # listing-report, lender-roll and automation-health for Admin
│   ├── pages/500.tsx            # the page for a server that fails before it renders
│   └── proxy.ts                 # clerkMiddleware
├── n8n/
│   ├── workflows/               # exported JSON
│   └── credentials/             # generated from .env, git-ignored
├── workers/
│   └── photos/                  # the Cloudflare Worker in front of the bucket of pictures
├── e2e/                         # browser, accessibility, screenshot, automation and load tests
├── scripts/                     # local setup, the n8n import, the webhook check, the secret scan
├── art/                         # Blender sources of the tool renders
├── brand/                       # masters of the logo
├── public/                      # the published renders and logo files, and the two font files, which git ignores
├── docker-compose.yml           # backend, dashboard, n8n, n8n-init, mailpit
├── .env.example
├── SYSTEM_DESIGN.md
└── README.md
```

Conventions:

- Registered Convex functions are thin. Each one builds the `LendLoop` facade and calls one method on a domain service. Rules live in `convex/model`.
- The six wrappers are built with `customQuery` and `customMutation` from `convex-helpers/server/customFunctions`.
- A domain folder's `index.ts` defines its service class. Specialized classes stay private to their folder.
- Every constant lives in a `constants.ts` as a key of an exported `as const` object with JSDoc: `LISTING_LIMITS`, `LOAN_POLICY`, `REMINDER_POLICY`, `DISPATCH_POLICY`, `SIGNATURE`, `PHOTO`, `COMMUNITY`.
- Types used outside their file live in the nearest `types.ts`.
- Names are judged at the call site: `loans.approve(loanId)`, `calendar.overlaps({ range, with: other })`.
- A library under `src/lib` prepares what a screen shows in the shapes the kit draws, so it may read the types of the kit's props, its constants and its arithmetic on calendar days. Of the libraries the kit reads `clock`, `dates`, `neighbors`, `renders`, `tool-pictures` and `photos` only. What it needs to know about a loan or a listing comes in as props. Which bars a loan has on a strip of days is a rule about loans: `loanBook.stripBars` in `src/lib/loans/` decides it, and `src/components/ui/day-strip/` only draws them.
- The libraries stand in layers and no file leads back to itself through its imports. `clock`, `catalog`, `dates`, `neighbors` and `tool-facts` are at the bottom, `loans` reads them, and `tools` and `booking` read `loans`. `listing-report` reads `loans` and `tools`. `lender-roll` reads only `neighbors` and `tool-facts`. `tool-pictures` reads `renders`, `photos` reads `errors`, and `tools` reads `photos` and `tool-pictures` too.
- Words that two sections show have one home: the removal of a listing in `REMOVAL_DISPLAY` of `src/lib/tools/constants.ts` and the question before it in `tools.removalQuestionFor`, the facts of a tool in `src/lib/tool-facts`, the name of a lender with the badge in `src/lib/neighbors`, what a borrower reads about a request that waits or a cancellation in `loanBook.waitingWords` and `loanBook.cancellationWords`, what became of a request in `LentLoans.outcomeSentence` of `src/lib/loans/lent/`, the categories as a way into the form in `src/components/listings/category-tiles.tsx`, the invitations to borrow and to list in `BORROWING_OFFER` and `LISTING_OFFER`, and what a pane says about a failure or a thing that is not found in `src/components/shell/constants.ts`.

## 15. Environment variables

| Variable | Set in | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Next.js | Convex client URL |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js | Clerk frontend key |
| `CLERK_SECRET_KEY` | Next.js | Clerk middleware |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | The Clerk Frontend API URL, used for JWT validation |
| `APP_BASE_URL` | Convex, and Next.js at build time | Links and the logo inside notifications, the image address on share cards, and where a former address leads |
| `APP_BASE_URL_PREVIOUS` | Next.js at build time. Optional. | The base address before a move of the site. Every page of that host redirects to the same path and query on `APP_BASE_URL`, permanently. |
| `N8N_LOAN_EVENTS_WEBHOOK_URL` | Convex | Dispatch target |
| `CONVEX_TO_N8N_SECRET` | Convex, and an n8n Crypto credential | Signs dispatches, verified in n8n |
| `N8N_TO_CONVEX_SECRET` | Convex, and an n8n Crypto credential | Signs n8n calls, verified in Convex |
| `CONVEX_SITE_URL` | n8n | Base URL of the Convex HTTP actions |
| `CONVEX_TO_N8N_SECRET_PREVIOUS` | A second, verify-only n8n Crypto credential. Optional. | The retiring dispatch secret, accepted by n8n during a rotation |
| `N8N_TO_CONVEX_SECRET_PREVIOUS` | Convex. Optional. | The retiring n8n secret, accepted by Convex during a rotation |
| `NOTIFICATION_FROM_EMAIL` | n8n | Sender address of every notification |
| `OPS_ALERT_EMAIL` | n8n | Recipient of error workflow emails |
| `N8N_ENCRYPTION_KEY_FILE` | n8n | Path to the file holding the key that encrypts stored credentials |
| `CONVEX_SELF_HOSTED_URL`, `CONVEX_SELF_HOSTED_ADMIN_KEY` | Convex CLI, local profile | Point the CLI at the self-hosted backend |
| `GENERIC_TIMEZONE` | n8n | Community time zone for the schedule. Must equal `COMMUNITY.TIME_ZONE`. |
| `PHOTOS_URL` | Convex and Next.js. Optional. | Address of the photos Worker, ending in `/photos`. Next.js adds its origin to the content policy. |
| `PHOTOS_SECRET` | Convex, and the Worker as a secret. Optional. | Signs tickets, deletes and receipts. It and `PHOTOS_URL` both have a value or are both blank. |

The SMTP connection is an n8n credential. Locally it points at Mailpit and holds no secret. For local setup `.env` holds the signing secrets, and a setup script copies them into Convex with `npx convex env set` and into the generated n8n credentials file. Section 8 lists the remaining n8n settings.

## 16. Testing and CI

| Layer | What is tested |
|---|---|
| Domain rules (`convex-test` with Vitest) | Every row of the authorization matrix for each role, every loan transition including the illegal ones, date overlap cases, the approval race, reminder policy, a claim refused in every state that is not claimable, late results, the move to `unconfirmed` after 15 minutes, and failure reports from before and after the send step. |
| Signatures | Valid, tampered body, wrong secret, stale timestamp, previous secret during rotation. |
| HTTP actions | Each endpoint signed and unsigned, and repeated calls for idempotency. |
| End to end (Playwright) | A loan from listing to return, with the emails in Mailpit and the lender's address shown to the borrower only while the loan is approved. The links in the emails open the loan, for a signed-out reader after signing in with an email code. Declined, cancelled and competing requests, listing changes, the admin pages, access refusals, the security headers, and concurrent approvals and claims. |
| Automation | The overdue-reminder workflow, run every ten seconds for the test, reminds once. A failed run reaches the error handler, which reports to the app and emails operations. |
| Accessibility, layout, visual | axe for WCAG 2.1 A and AA in both color schemes, no sideways scrolling at phone width, and committed screenshots of the sign-in, not-found and sample pages. |
| Browsers | Chromium runs everything. Firefox and a Pixel 7 profile run a whole loan. WebKit and an iPhone profile run the pages that need no session. |
| Load (k6) | 20 virtual users for 30 seconds against the homepage, a public query and the webhook, and one signed reminder request a second, each with a latency limit and under 1% failures. |
| Workflows | A script posts signed and unsigned events to the n8n webhook and asserts the responses. |
| Pictures | Tickets and every refusal, the tool mutations with and without a picture, a receipt with another key or size, a row from reservation to its last delete with failures between, the Worker's checks of signature, length, size and type, the removal of the camera's data, the order of pictures, and the size of the plate. |

CI on pushes and pull requests runs typecheck, lint, the Vitest suite in a single process, and the secret scan of `n8n/workflows/`. Tests run in CI and are not run locally. The browser and load tests are outside that job, because they need Clerk keys and the whole Compose stack. They have a workflow of their own, which also builds the app. A push to `main` or to a branch whose name begins with `e2e/` starts it, or a person by hand. A push of documents or artwork alone starts neither.

## 17. Build order

1. Scaffold Next.js, Clerk, and Convex. Wire the provider, `auth.config.ts`, the wrappers, and `users.ensure`.
2. Schema, tools functions, the public page, and My listings.
3. Loans state machine, the tool page with the request form, My requests, and Incoming requests.
4. Admin functions and the admin page, with `auditLog`.
5. The notification outbox, the signer, the dispatch action, the sweep, and the `/automation/*` HTTP actions.
6. Docker Compose, the four n8n workflows, their exports, and the init import.
7. Loan activity in the UI and the admin automation health view.
8. Tests, CI, the README, and the production note.

## 18. Deliverables

| Brief item | Where it lives |
|---|---|
| App source in a GitHub repository | This repository |
| Exported n8n workflow JSON | `n8n/workflows/` |
| README: local setup with n8n, environment variables, architecture, security and data-minimization decisions | `README.md`, drawn from sections 2, 3, 11, 12, and 15 |
| Short note on production changes | A README section drawn from section 19 |

## 19. What changes for production

- Convex Cloud production deployment, Next.js on Vercel, and n8n in queue mode with Postgres and Redis and at least two workers.
- A transactional email provider called over its HTTP API, with the notification key sent as the idempotency key. Resend keeps a key for 24 hours and does not send again for a repeated key with the same payload. With that in place the sweep dispatches `unconfirmed` rows again inside those 24 hours, which removes the unsent case and still cannot duplicate.
- SPF, DKIM, and DMARC on the sending domain, plus bounce handling that marks an address undeliverable.
- Secrets in a managed secret store with scheduled rotation, using the dual-secret acceptance already built into verification.
- Clerk webhooks for `user.updated` and `user.deleted`, so a deleted account is anonymized in Convex and its open loans are closed.
- A retention job that deletes sent notifications and resolved failures after a fixed period, and removed listings once no loan references them.
- Error tracking in Sentry and Convex log streaming to Datadog, with alerts on `dead` notifications, a stale heartbeat, and error-rate spikes that page someone instead of waiting for an admin to open a page.
- Rate limiting and a web application firewall in front of Next.js, and stricter per-user limits in Convex.
- Notification preferences and an unsubscribe link in every email.
- Scheduled Convex exports as backups, with a restore drill.
- Separate staging and production environments for all three services, with deploys from CI.
- Availability moved to a maintained index once listings pass the sizing assumption in section 1, and a time zone per community if LendLoop serves more than one neighborhood.
- The paid plan of Workers, or a shared cache that is purged with every delete, once pictures are read more than 100,000 times a day.
- A way for neighbors to report a picture, and for an admin to take away a picture and keep the listing.
- The makers' web licences for Matter SQ and Cartograph CF, before the site is more than an assignment. Their files take the place of the two in `public/fonts/`, and a file with another name needs that name in `src/app/globals.css` and `src/app/constants.ts`.

## 20. Verification

Checked against vendor documentation and source on 2026-12-24:

| Fact the design relies on | Source |
|---|---|
| Scheduling from a Convex mutation is atomic with the mutation. Scheduled mutations run exactly once. Scheduled actions run at most once and are not retried. | docs.convex.dev/scheduling/scheduled-functions |
| `fetch` is available in Convex actions only. Web Crypto is available in the default runtime. | docs.convex.dev/functions/runtimes |
| Convex HTTP actions are served on `<deployment>.convex.site`, are defined in `convex/http.ts`, and expose the request body through `request.text()`. | docs.convex.dev/functions/http-actions |
| Clerk with Convex: activate the Convex integration in the Clerk dashboard, set the Frontend API URL as the issuer with `applicationID: "convex"`, and wire `ConvexProviderWithClerk` with `useAuth`. The identity carries `email`, `givenName`, and `familyName`. | docs.convex.dev/auth/clerk, docs.convex.dev/auth/functions-auth, Clerk's Convex integration guide |
| `preloadQuery` comes from `convex/nextjs` and `usePreloadedQuery` from `convex/react`. | docs.convex.dev/client/nextjs/app-router/server-rendering |
| Self-hosted Convex: API on 3210, HTTP actions on 3211, dashboard on 6791, admin key from `generate_admin_key.sh`, CLI targets it with `CONVEX_SELF_HOSTED_URL` and `CONVEX_SELF_HOSTED_ADMIN_KEY`. | Convex self-hosting README and compose file |
| `customQuery`, `customMutation`, and `customCtx` come from `convex-helpers/server/customFunctions`. The rate limiter is `@convex-dev/rate-limiter`. | convex-helpers and rate-limiter READMEs |
| Next.js 16 renames `middleware.ts` to `proxy.ts`, and Clerk's `clerkMiddleware()` goes in `proxy.ts`. | nextjs.org proxy file convention, Clerk `clerkMiddleware` reference |
| The n8n Crypto node has an Hmac action with SHA256 and reads the secret from a Crypto credential. | docs.n8n.io Crypto node and Crypto credential pages |
| The n8n Webhook node's Raw Body option writes the request bytes to the binary property `data`. It can respond through a Respond to Webhook node. | n8n `Webhook.node.ts` source, Webhook node docs |
| n8n 2 sets `N8N_BLOCK_ENV_ACCESS_IN_NODE` to `true` by default and disables module imports in the Code node by default. | docs.n8n.io 2.0 breaking changes, environment variable reference |
| n8n offloads an execution to its database for waits of 65 seconds or more. | docs.n8n.io Wait node |
| The Error Trigger provides the execution id, the workflow name, the last node executed, and the error message. | docs.n8n.io error handling |
| `import:credentials`, `import:workflow --separate`, and `publish:workflow` exist, and imported workflows are inactive by default. `export:workflow` contains no credentials. | docs.n8n.io CLI commands |
| `EXECUTIONS_DATA_SAVE_ON_SUCCESS` and `EXECUTIONS_DATA_SAVE_ON_ERROR` take `all` or `none`. `EXECUTIONS_DATA_MAX_AGE` is in hours. | docs.n8n.io executions environment variables |
| The n8n Send Email node cannot set custom headers. | docs.n8n.io Send Email node |
| n8n reads a setting from a file when `_FILE` is appended to the variable name. | docs.n8n.io configuration methods |
| Resend accepts an `Idempotency-Key` header, keeps keys for 24 hours, and does not send again for a repeated key with the same payload. | resend.com idempotency keys |
| R2 stores an object only when its key is free if `put` gets `onlyIf` with `If-None-Match: *`. | Seen on the deployed Worker on 2026-12-26: 409 for the second upload |
| Safari draws a canvas as PNG when it is asked for WebP, so the app asks for JPEG there. | Seen in WebKit on 2026-12-26 |

Two points can only be settled by running the software. Each has a defined outcome either way, and the first build step checks both.

| Check | If it holds | If it does not |
|---|---|---|
| The Convex runtime resolves a named time zone through `Intl.DateTimeFormat`. The runtime documentation lists web APIs and does not mention `Intl`. | "Today" is computed in the community time zone, as designed. | `COMMUNITY` holds a fixed UTC offset. The day boundary is then off by one hour during daylight saving time. |
| The n8n Send Email node's error output carries an error code that separates a refused connection from a timeout. | Proven failures are retried, as designed. | Every send error is `unknown`. No duplicate is possible, and more failures end as `unconfirmed`. |
