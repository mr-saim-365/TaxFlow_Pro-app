// TaxFlow Pro sample data. Every firm, person, business, figure and file is fictional.
// Generated from a fixed seed and placed relative to today, so a reset always gives the same dataset.

export const FIRM = {
  name: 'Harborline CPA & Advisory', short: 'Harborline', city: 'Austin, Texas',
  phone: '(555) 016-4400', email: 'hello@harborline.example', hours: 'Mon to Fri, 8:30 AM to 5:30 PM',
  address: '600 Congress Avenue, Suite 1200 (sample address)',
}

export const SERVICES = [
  { id: 'CPA', name: 'Tax Preparation', blurb: 'Individual, business and nonprofit returns prepared and reviewed by our CPA team, with a clear list of what we need from you.', points: ['Individual and family returns', 'Business and partnership returns', 'Estimated payment schedules'] },
  { id: 'Bookkeeping', name: 'Bookkeeping', blurb: 'Monthly reconciliations and clean books, so year-end is a review instead of a rebuild.', points: ['Monthly bank reconciliations', 'Profit and loss and balance sheet', 'Year-end close packages'] },
  { id: 'Payroll', name: 'Payroll Services', blurb: 'Payroll runs, filings and year-end forms for small teams, handled on a set calendar.', points: ['Scheduled payroll runs', 'Quarterly payroll filings', 'Year-end W-2 and 1099 forms'] },
  { id: 'Audit', name: 'Audit Support', blurb: 'Preparation and document support when a lender, board or agency asks for an audit or review.', points: ['Audit readiness checklists', 'Schedules and support files', 'Coordination with auditors'] },
]
export const SERVICE_IDS = SERVICES.map((s) => s.id)
export const INDUSTRIES = ['Individuals and families', 'Freelancers and creators', 'Restaurants and hospitality', 'Construction and trades', 'Medical and dental practices', 'E-commerce and retail', 'Real estate investors', 'Nonprofits']

export const STAFF = [
  { id: 'st-hannah', name: 'Hannah Price', title: 'Managing partner, CPA', role: 'Partner', services: ['CPA', 'Audit'], capacity: 5, initials: 'HP', tone: '#8b5a2b', partner: true, bio: 'Leads the tax practice and reviews complex individual and business returns.' },
  { id: 'st-omar', name: 'Omar Siddiqui', title: 'Partner, advisory', role: 'Partner', services: ['CPA', 'Bookkeeping'], capacity: 6, initials: 'OS', tone: '#5f6b3a', partner: true, bio: 'Works with owner-managed businesses on quarterly planning meetings and clean books.' },
  { id: 'st-marcus', name: 'Marcus Bell', title: 'Audit partner', role: 'Partner', services: ['Audit', 'CPA'], capacity: 5, initials: 'MB', tone: '#6b4a3a', partner: true, bio: 'Heads audit support for nonprofits and businesses preparing for lender reviews.' },
  { id: 'st-laura', name: 'Laura Chen', title: 'Senior tax accountant', role: 'Tax specialist', services: ['CPA'], capacity: 7, initials: 'LC', tone: '#a0642d', bio: 'Prepares individual and partnership returns.' },
  { id: 'st-ruth', name: 'Ruth Adeyemi', title: 'Tax specialist', role: 'Tax specialist', services: ['CPA'], capacity: 8, initials: 'RA', tone: '#b07a3a', bio: 'Focuses on self-employed clients and rental property owners.' },
  { id: 'st-diego', name: 'Diego Morales', title: 'Senior bookkeeper', role: 'Bookkeeper', services: ['Bookkeeping'], capacity: 7, initials: 'DM', tone: '#7a6758', bio: 'Runs monthly closes for restaurants and trades businesses.' },
  { id: 'st-kevin', name: 'Kevin Tran', title: 'Bookkeeper', role: 'Bookkeeper', services: ['Bookkeeping', 'Payroll'], capacity: 6, initials: 'KT', tone: '#8a5f28', bio: 'Handles bookkeeping and payroll for small retail teams.' },
  { id: 'st-anya', name: 'Anya Kowalski', title: 'Payroll specialist', role: 'Payroll', services: ['Payroll'], capacity: 5, initials: 'AK', tone: '#4a3426', bio: 'Manages payroll calendars, quarterly filings and year-end forms.' },
]
export const staffById = (id) => STAFF.find((x) => x.id === id)

export const STAGES = ['Lead', 'Proposal Sent', 'Onboarding', 'Docs Collected', 'In Progress', 'Filed']
export const MEETING_TYPES = [
  { id: 'onboarding', name: 'Onboarding Call', minutes: 30, blurb: 'Get set up: services, portal, documents and timeline. Also our free discovery call for new clients.' },
  { id: 'review', name: 'Tax Review', minutes: 45, blurb: 'Walk through your return or organizer with your accountant before filing.' },
  { id: 'advisory', name: 'Quarterly Advisory', minutes: 60, blurb: 'A quarterly check-in on your books, cash flow and upcoming filings.' },
]
export const meetingType = (id) => MEETING_TYPES.find((m) => m.id === id)

export const CATEGORIES = [
  { id: 'w2', name: 'W-2 Forms' },
  { id: '1099', name: '1099 Forms' },
  { id: 'bank', name: 'Bank Statements' },
  { id: 'receipts', name: 'Business Receipts' },
  { id: 'prior', name: 'Prior Year Returns' },
  { id: 'payroll', name: 'Payroll Reports' },
]
export const DOC_STATUSES = ['Missing', 'Uploaded', 'Reviewed', 'Action Required']
export const TAX_YEAR = 2026

// Tax organizer: questions a client confirms before preparation. Checklist only, never advice.
export const ORGANIZER = [
  { id: 'o-id', section: 'About you', text: 'Confirm name, address and filing contact details' },
  { id: 'o-dep', section: 'About you', text: 'List dependents and any changes this year' },
  { id: 'o-life', section: 'About you', text: 'Note life changes (marriage, move, new child, new business)' },
  { id: 'o-wages', section: 'Income', text: 'Wages from employers (W-2)' },
  { id: 'o-int', section: 'Income', text: 'Interest and dividends (1099-INT, 1099-DIV)' },
  { id: 'o-se', section: 'Income', text: 'Self-employment or business income' },
  { id: 'o-rent', section: 'Income', text: 'Rental property income and expenses' },
  { id: 'o-home', section: 'Expenses', text: 'Mortgage interest and property tax statements' },
  { id: 'o-char', section: 'Expenses', text: 'Charitable donation receipts' },
  { id: 'o-care', section: 'Expenses', text: 'Childcare or education costs' },
  { id: 'o-est', section: 'Payments', text: 'Estimated tax payments made this year' },
  { id: 'o-bank', section: 'Payments', text: 'Bank details for a refund or payment' },
]

// Sample filing calendar for the dashboard: general dates shown for illustration only.
export function filingCalendar(now = Date.now()) {
  const y = new Date(now).getFullYear()
  const raw = [
    [`${y}-12-31`, 'Year-end payroll reconciliation', 'Payroll'],
    [`${y + 1}-01-15`, 'Q4 estimated tax payment', 'CPA'],
    [`${y + 1}-01-31`, 'W-2 and 1099-NEC forms to recipients and filing', 'Payroll'],
    [`${y + 1}-01-31`, 'Q4 payroll tax return', 'Payroll'],
    [`${y + 1}-03-16`, 'Partnership and S corporation returns', 'CPA'],
    [`${y + 1}-04-15`, 'Individual and C corporation returns', 'CPA'],
    [`${y + 1}-04-15`, 'Q1 estimated tax payment', 'CPA'],
    [`${y + 1}-05-15`, 'Nonprofit information returns', 'Audit'],
    [`${y + 1}-06-15`, 'Q2 estimated tax payment', 'CPA'],
    [`${y + 1}-09-15`, 'Extended business returns and Q3 estimate', 'CPA'],
    [`${y + 1}-10-15`, 'Extended individual returns', 'CPA'],
  ]
  return raw.map(([d, label, service], i) => ({ id: `fd${i}`, date: `${d}T12:00:00`, label, service })).filter((x) => new Date(x.date).getTime() > now - 864e5)
}

// ---------- deterministic generator
let s = 1
const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
const pick = (a) => a[Math.floor(rnd() * a.length)]
const between = (a, b) => Math.round(a + rnd() * (b - a))
const iso = (ms) => new Date(ms).toISOString()
const D = 864e5
const FIRST = ['Maya', 'Daniel', 'Sofia', 'Marcus', 'Aisha', 'Ethan', 'Grace', 'Luis', 'Hannah', 'Omar', 'Chloe', 'Andre', 'Leah', 'Tyler', 'Nina', 'Ryan', 'Fatima', 'Caleb', 'Zoe', 'Isaac', 'Rosa', 'Kevin', 'Jade', 'Samuel', 'Mei', 'Victor', 'Alana', 'Derek', 'Imani', 'Paul', 'Elif', 'Gavin', 'Lucia', 'Noah', 'Tessa', 'Priya']
const LAST = ['Torres', 'Kim', 'Alvarez', 'Bennett', 'Rahman', 'Cole', 'Fischer', 'Morales', 'Hughes', 'Haddad', 'Nguyen', 'Carter', 'Brooks', 'Shah', 'Quinn', 'Ortiz', 'Patel', 'Lambert', 'Sullivan', 'Reyes', 'Grant', 'Okafor', 'Dunn', 'Ibrahim', 'Walsh', 'Hale', 'Mendez', 'Foster', 'Lin', 'Abbott', 'Yilmaz', 'Pierce']
const BUSINESSES = [
  ['Blue Agave Taqueria LLC', 'Restaurants and hospitality'], ['Cedar & Stone Builders', 'Construction and trades'], ['Brightpath Dental PLLC', 'Medical and dental practices'],
  ['Loop & Thread Co.', 'E-commerce and retail'], ['Riverbend Coffee Roasters', 'Restaurants and hospitality'], ['Northline Electric', 'Construction and trades'],
  ['Hill Country Pediatrics', 'Medical and dental practices'], ['Paper Kite Studio', 'Freelancers and creators'], ['Mesa Rentals LLC', 'Real estate investors'],
  ['Open Shelf Books', 'E-commerce and retail'], ['Greenway Landscaping', 'Construction and trades'], ['Lantern Community Arts', 'Nonprofits'],
  ['Southside Food Pantry', 'Nonprofits'], ['Copperleaf Bakery', 'Restaurants and hospitality'], ['Atlas Fitness Studio', 'E-commerce and retail'],
  ['Juniper Physical Therapy', 'Medical and dental practices'], ['Two Rivers Plumbing', 'Construction and trades'], ['Fieldnote Media', 'Freelancers and creators'],
]
const CITIES = ['Austin, TX', 'Round Rock, TX', 'Cedar Park, TX', 'Georgetown, TX', 'San Marcos, TX', 'Pflugerville, TX', 'Kyle, TX']
const phone = () => `(555) 0${between(10, 99)}-${between(1000, 9999)}`

/** The documents a client is asked for, based on client type and services. */
export function requiredDocs(c) {
  const y = TAX_YEAR
  const out = []
  const add = (cat, name, year = y, required = true) => out.push({ cat, name, year, required })
  if (c.type === 'Individual') {
    add('w2', `W-2 from ${c.employer || 'employer'}`)
    add('1099', '1099-INT bank interest')
    if (c.selfEmployed) add('1099', '1099-NEC client income')
    add('bank', 'Year-end brokerage statement', y, false)
    add('prior', `${y - 1} federal return`, y - 1)
  } else {
    ;['Q1', 'Q2', 'Q3', 'Q4'].forEach((q) => add('bank', `Business bank statements, ${q}`))
    add('receipts', 'Expense receipts summary')
    add('receipts', 'Fixed asset purchases', y, false)
    add('1099', '1099-NEC forms issued to contractors')
    add('prior', `${y - 1} business return`, y - 1)
    if (c.services.includes('Payroll')) { add('payroll', 'Quarterly payroll summary'); add('payroll', 'Year-end payroll register') }
  }
  return out.map((d, i) => ({ id: `${c.id}-d${i}`, ...d, status: 'Missing', files: [], note: '' }))
}

export function sampleFile(name, at, kind = 'pdf') {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return { id: `F-${Math.floor(rnd() * 1e9)}`, name: `${slug}.${kind}`, size: between(90, 2200) * 1024, type: kind === 'pdf' ? 'application/pdf' : 'image/jpeg', uploadedAt: iso(at), sample: true }
}

const STAGE_W = ['Lead', 'Lead', 'Proposal Sent', 'Onboarding', 'Onboarding', 'Docs Collected', 'In Progress', 'In Progress', 'In Progress', 'Filed', 'Filed']
const TASK_TITLE = { CPA: (c) => `Prepare ${TAX_YEAR} ${c.type === 'Individual' ? 'individual' : 'business'} return`, Bookkeeping: () => 'Monthly close, November', Payroll: () => 'Payroll run and quarterly filing', Audit: () => 'Audit support schedules' }

export function makeData() {
  s = 20261216
  const now = Date.now()
  const clients = [], tasks = [], meetings = [], invoices = []
  const used = new Set()
  const load = {}
  const pickStaff = (svc) => { const pool = STAFF.filter((x) => x.services.includes(svc)).map((x) => ({ x, k: (load[x.id] || 0) / x.capacity + rnd() * 0.25 })); pool.sort((a, b) => a.k - b.k || a.x.id.localeCompare(b.x.id)); const st = pool[0].x; load[st.id] = (load[st.id] || 0) + 1; return st.id }
  let b = 0
  for (let i = 0; i < 42; i++) {
    const business = i % 5 === 1 || i % 5 === 3 ? BUSINESSES[b++ % BUSINESSES.length] : null
    let first = pick(FIRST), last = pick(LAST)
    for (let k = 0; used.has(`${first} ${last}`) && k < 60; k++) { first = pick(FIRST); last = pick(LAST) }
    used.add(`${first} ${last}`)
    const type = business ? 'Business' : 'Individual'
    let services = business ? ['Bookkeeping', 'CPA'] : ['CPA']
    if (business && rnd() < 0.5) services.push('Payroll')
    if (business && (business[1] === 'Nonprofits' || rnd() < 0.15)) services.push('Audit')
    if (business && rnd() < 0.2) services = services.filter((x) => x !== 'CPA')
    const stage = i < 4 ? ['In Progress', 'Onboarding', 'Docs Collected', 'Proposal Sent'][i] : pick(STAGE_W)
    const created = now - between(stage === 'Lead' ? 1 : 10, 200) * D
    const consent = rnd() < 0.85
    const c = {
      id: `CL-${1001 + i}`, name: `${first} ${last}`, business: business?.[0] || '', industry: business?.[1] || pick(['Individuals and families', 'Individuals and families', 'Freelancers and creators', 'Real estate investors']),
      type, services, stage, createdAt: iso(created), email: `${first}.${last}`.toLowerCase() + '@example.com', phone: phone(), city: pick(CITIES),
      employer: pick(['Lakeway Health', 'Summit Logistics', 'Austin Unified Schools', 'Bluebonnet Credit Union', 'Halcyon Software']), selfEmployed: !business && rnd() < 0.35,
      consent: { email: consent, sms: consent && rnd() < 0.5 }, optedOut: false, source: pick(['Website', 'Referral', 'Booking page', 'Existing client']),
      staffId: pickStaff(services.includes('CPA') ? 'CPA' : services[0]), fee: business ? between(24, 96) * 100 : between(6, 18) * 100,
      engagement: { status: 'Not sent', sentAt: null, signedAt: null }, organizer: {}, notes: [], messages: [], activity: [{ at: iso(created), text: `Added as a lead from ${'source'}`, by: 'System' }],
      docsDueBy: iso(now + between(-4, 45) * D), lastReminderAt: null, demo: true,
    }
    c.activity[0].text = `Added as a lead (${c.source})`
    const si = STAGES.indexOf(stage)
    c.docs = requiredDocs(c)
    if (si >= 1) c.engagement = { status: si === 1 ? 'Pending Signature' : 'Signed', sentAt: iso(created + 2 * D), signedAt: si === 1 ? null : iso(created + between(3, 8) * D) }
    if (si === 1) c.engagement.sentAt = iso(now - between(1, 9) * D)
    // organizer and documents by stage
    ORGANIZER.forEach((o) => { c.organizer[o.id] = si >= 3 ? true : si === 2 ? rnd() < 0.5 : false })
    c.docs.forEach((d) => {
      const upTo = si >= 3 ? 1 : si === 2 ? 0.45 : 0
      if (rnd() < upTo || (si >= 3 && d.required)) {
        d.status = si >= 4 ? 'Reviewed' : si === 3 ? (rnd() < 0.6 ? 'Reviewed' : 'Uploaded') : rnd() < 0.8 ? 'Uploaded' : 'Action Required'
        d.files = [sampleFile(d.name, created + between(9, 40) * D)]
        if (d.status === 'Action Required') d.note = 'Some pages are missing. Please upload the full statement.'
      }
    })
    // tasks for active and filed clients
    if (si >= 2) services.forEach((svc) => {
      const staffId = svc === 'CPA' ? c.staffId : pickStaff(svc)
      const done = stage === 'Filed' || (svc !== 'CPA' && rnd() < 0.35)
      tasks.push({ id: `T-${500 + tasks.length}`, clientId: c.id, service: svc, kind: svc === 'CPA' ? 'Return' : svc, title: TASK_TITLE[svc](c), staffId, due: iso(now + between(-6, 26) * D), status: done ? 'Done' : 'Open', doneAt: done ? iso(now - between(1, 40) * D) : null })
    })
    // meetings
    if (si >= 1) meetings.push(meeting(meetings, c, 'onboarding', created + between(1, 6) * D, now))
    if (si >= 4 && rnd() < 0.6) meetings.push(meeting(meetings, c, pick(['review', 'advisory']), now + between(-30, 20) * D, now))
    // invoices
    if (si >= 2) {
      const n = c.services.includes('Bookkeeping') || c.services.includes('Payroll') ? 3 : 1
      for (let k = 0; k < n; k++) {
        const issued = now - (n === 1 ? between(2, 60) : k * 30 + between(1, 10)) * D
        const paid = rnd() < (k === 0 ? 0.55 : 0.92)
        invoices.push({ id: `INV-${3200 + invoices.length}`, clientId: c.id, amount: n === 1 ? c.fee : Math.round(c.fee / 12 / 10) * 10, kind: n === 1 ? 'Tax preparation' : 'Monthly recurring', issuedAt: iso(issued), dueAt: iso(issued + 15 * D), status: paid ? 'Paid' : issued + 15 * D < now ? 'Overdue' : 'Pending' })
      }
    }
    if (stage === 'Filed') c.activity.push({ at: iso(now - between(2, 30) * D), text: 'Return filed and confirmation shared', by: 'Firm' })
    clients.push(c)
  }
  return { clients, tasks, meetings, invoices }
}

function meeting(list, c, type, at, now) {
  const d = new Date(at); if (d.getDay() === 0) d.setDate(d.getDate() + 1); if (d.getDay() === 6) d.setDate(d.getDate() + 2)
  d.setHours(pick([9, 10, 11, 13, 14, 15]), pick([0, 30]), 0, 0)
  return { id: `MT-${800 + list.length}`, clientId: c.id, staffId: c.staffId, type, start: d.toISOString(), minutes: meetingType(type).minutes, format: pick(['Video', 'Phone', 'In office']), status: d.getTime() < now ? 'Completed' : 'Booked', createdAt: iso(at - 3 * D), notes: '' }
}

// Firm financials (Module 4B.5): monthly revenue and expenses with a tax-season peak.
export function financials() {
  s = 777
  const out = {}
  ;[2025, 2026].forEach((fy) => {
    out[`firm-${fy}`] = Array.from({ length: 12 }, (_, m) => {
      const season = [1.0, 1.35, 1.7, 1.85, 0.95, 0.85, 0.8, 0.82, 1.05, 1.15, 0.9, 0.95][m]
      const base = fy === 2026 ? 118000 : 104000
      const revenue = Math.round((base * season * (0.94 + rnd() * 0.12)) / 100) * 100
      const expenses = Math.round(((base * 0.62 + base * 0.22 * season) * (0.95 + rnd() * 0.1)) / 100) * 100
      return { m, revenue, expenses }
    })
    out[`client-${fy}`] = Array.from({ length: 12 }, (_, m) => {
      const season = [0.8, 0.85, 1.05, 1.0, 1.1, 1.2, 1.25, 1.2, 1.0, 0.95, 0.9, 1.15][m]
      const base = fy === 2026 ? 61000 : 56000
      const revenue = Math.round((base * season * (0.93 + rnd() * 0.14)) / 100) * 100
      const expenses = Math.round(((base * 0.55 + base * 0.32 * season) * (0.95 + rnd() * 0.12)) / 100) * 100
      return { m, revenue, expenses }
    })
  })
  return out
}
