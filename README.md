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
