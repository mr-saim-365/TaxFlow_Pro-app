# TaxFlow Pro™ — Track 4B concept demo

An accounting practice management platform: public firm website, client portal, document vault, appointment
booking, CRM, team workload and a financial dashboard, plus automated document chasing. Built by Pen Technologies
(Team 4) as a **concept demonstration with sample data only**. The firm (“Harborline CPA & Advisory”), staff,
clients, businesses, files and figures are fictional. Portraits are illustrated placeholders.

> No screen gives tax, accounting or financial advice, and none claims bank-grade security or any compliance
> certification. Email and SMS are simulated in the browser. Filing dates are a sample calendar for illustration.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5178
npm run build      # production build in dist/
npm run preview    # serve the build on :5178
```

Node 20+. No accounts, keys or backend. The top bar switches between **Public**, **Client** and **Firm team** views
with no login. Deploy to any static host; `public/_redirects` (Netlify) and `vercel.json` (Vercel) are included.

## Views and modules

| View | Module | What it covers |
|---|---|---|
| Public Website `/` | 4B.1 | Hero, services grid (Tax Preparation, Bookkeeping, Payroll, Audit Support), industries, partner profiles, onboarding steps, contact footer, links to booking and the portal |
| Client Portal `/portal` | 4B.2 | Onboarding progress bar and checklist, interactive tax organizer, engagement letter preview with a demo acknowledgment toggle, recent messages, upcoming deadlines, booked meetings, shortcuts to upload or book; notification settings with opt-out |
| Document Vault `/vault` | 4B.3 | Category folders (W-2, 1099, bank statements, receipts, prior year returns, payroll reports), missing-document counter, drag-and-drop upload, year filter, status labels, preview and download; a Staff view sets Uploaded, Reviewed or Action Required |
| Appointment Booking `/booking` | 4B.4 | Onboarding Call (30 min), Tax Review (45 min), Quarterly Advisory (60 min); accountant selector, day and time picker with overlap checks, confirmation; meetings show in the portal and the CRM |
| CRM View `/crm` | 4B.6 + bonus | Board and table of Lead → Proposal Sent → Onboarding → Docs Collected → In Progress → Filed; service filter (CPA, Bookkeeping, Payroll, Audit), search, staff filter, drag between stages; client panel with contact info, document, organizer and onboarding progress, engagement letter, reassignment, notes, messages and activity. **Document chasing** tab: reminder rules, matches, Run rules now, manual Send reminder, reminder log |
| Team Workload `/workload` | 4B.7 | Staff table with active clients, capacity bar (Normal, Near Capacity, Overloaded), returns in progress, completed, due this week, overdue; task list with due filters, overdue highlight, complete checkbox and quick reassign |
| Financial Dashboard `/financials` | 4B.5 | Firm or sample client view, fiscal year and quarter selectors, revenue, expenses, net cash flow, live tax preparation completion, pending invoices and recurring billing, revenue vs expenses chart, cash flow trend, statutory filing date tracker |

## How the pieces connect (`src/store.js`)

- **Booking** → `book()` blocks overlapping meetings, creates a CRM **Lead** for new prospects, confirms by
  portal notice (plus email or SMS where permitted) and alerts the firm.
- **CRM → Send engagement letter** → `sendEngagement()` moves a Lead to **Proposal Sent** and creates the
  client’s document checklist from their type and services (`requiredDocs()` in `src/data/seed.js`).
- **Portal → acknowledge letter** → `signEngagement()` marks it Signed and moves the client to **Onboarding**.
- **Portal → organizer** → `toggleOrganizer()` updates the organizer and onboarding percentages the CRM shows.
- **Vault → upload** → `uploadFiles()` sets the item to Uploaded; when every required item is in, an Onboarding
  client moves to **Docs Collected** automatically. Staff `setDocStatus()` to Reviewed or Action Required (the
  client gets a notice with the staff note).
- **Workload → complete a return** → `completeTask()`; when a client’s last return task is done, the client moves
  to **Filed**, which raises the dashboard’s tax preparation completion.
- **Reassign** → `reassignClient()` / `reassignTask()` move open work and every capacity count updates.

### Document chasing (bonus)
`RULES` and `ruleMatches()` in `src/store.js` define four coded rules: missing documents 3 days before the due
date, missing documents every 7 days, engagement letter unsigned after 2 days, and organizer incomplete 14 days
before the due date (off by default). `tick()` runs the enabled rules once a day at 08:00 (catching up when the app
opens); **Run rules now** and **Send reminder** run them on demand. Every reminder always posts a portal notice;
email and SMS go only with the client’s permission and never after an opt-out (logged as “Not sent”).

## Testing the flows

1. **Website → Book a free discovery call** as a new prospect. Then try the same accountant and time again.
2. **CRM:** search the new lead, open it, **Send engagement letter**.
3. **Client Portal:** pick the client in “Demo: viewing as”, tick the engagement letter and the organizer items.
4. **Document Vault:** upload a file to each missing item; the client moves to Docs Collected.
5. **Vault → Staff view:** mark an item Action Required with a note.
6. **CRM → Document chasing:** Run rules now, or Send reminder; check the log and an opted-out client.
7. **Team Workload:** reassign one of Laura Chen’s tasks to Ruth Adeyemi; complete a return.
8. **Financial Dashboard:** tax preparation completion and pending invoices reflect the changes.

## Sign-in (switchable)

The Team 4 spec asks for **no login wall** on the QA demo link, so sign-in is controlled by one setting:

| `VITE_REQUIRE_LOGIN` | What happens |
|---|---|
| `true` (or unset under `npm run dev`) | Sign-in is on for firm staff (every view) and clients (Client Portal and Document Vault, own file only). The public website and Appointment Booking stay open to everyone. |
| `false` | No login. The role switcher opens every view straight away, exactly as the spec requires. |

- If the setting isn't set, `npm run dev` has sign-in **on**.
- `npm run build` and Vercel leave it **off**, unless you add `VITE_REQUIRE_LOGIN=true` to the Vercel environment variables.
- Every person's email and password is listed in **`CREDENTIALS.md`**. Clients in the Lead stage have no portal account yet.

How it works:
- Code lives in `src/auth.js`, `src/pages/Login.jsx` and `src/components/Auth.jsx`. Accounts are in `src/data/accounts.js`, stored as SHA-256 hashes of `email|password`.
- Opening a protected view while signed out goes to `/login` and returns to that view afterwards. Staff land on `/crm` and clients on `/portal`.
- Five wrong passwords pause sign-in for 30 seconds.
- "Keep me signed in" keeps the session for 30 days. Without it, the session lasts until the browser tab closes, up to 12 hours.
- Reset demo restores the data and leaves you signed in.
- This is a front-end demo sign-in for the concept build. A real deployment needs server-side authentication.

### Who sees what (data isolation)

| Account | Sees |
|---|---|
| Accountant or other staff member | Only the clients they look after (as assigned accountant or through one of their tasks), their own tasks and meetings, and those clients' documents, invoices, messages and alerts. Team Workload becomes My workload; the Financial Dashboard shows billing and filings for their clients without firm revenue or expenses. They can't reassign clients or tasks, change reminder rules or run them for the whole firm, and they don't see the client-only Portal or the public pages in the bar. A note at the top of each page says so. |
| Firm administrator | Everything: Every client and staff member, firm revenue and expenses, reassignment, reminder rules, the client views and Reset demo. |
| Client | Their own file only (see above). |

The rules live in `src/auth.js` (`canSee`, `useViewer`) and `src/scope.js`, which hands each firm page only the signed-in person's records. Opening another person's record by link shows nothing. Store actions, such as workflow runs and reminders, still run on the full data. With sign-in off, everyone sees everything, as the spec's role switcher requires.

## Seed and reset
`src/data/seed.js` generates 42 clients, their documents, organizers, engagement letters, tasks, meetings and
invoices from a fixed seed, plus two fiscal years of firm and client financials. **Reset demo** restores it.
State is stored in `localStorage` under `taxflow-pro-v1`.

## QA checklist (spec)
- [x] All 7 core modules present and working; bonus document chasing included
- [x] One-click role switcher, no login
- [x] All workflows and reminder rules are custom code (no visual automation builders)
- [x] Booking, portal, vault and workload changes update the CRM, workload counts and dashboard
- [x] Fictional data only; Reset demo restores the clean state
- [x] Concept label on every screen; no advice, binding quotes or certification claims
- [x] Consent captured; opting out stops email and SMS reminders immediately
- [x] Desktop, tablet and phone layouts without sideways scrolling; no console errors
