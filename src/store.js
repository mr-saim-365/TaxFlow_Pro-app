import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { makeData, STAFF, STAGES, ORGANIZER, FIRM, meetingType, staffById, requiredDocs } from './data/seed'
import { uid, firstName, fmtDateTime, fmtDate } from './lib/format'

const D = 864e5
const iso = (ms) => new Date(ms).toISOString()
const clone = (o) => JSON.parse(JSON.stringify(o))
const ACTIVE = ['Onboarding', 'Docs Collected', 'In Progress']

// ---------- derived figures (shared by the portal, vault, CRM and workload views)
export const reqDocs = (c) => c.docs.filter((d) => d.required)
export const isIn = (d) => d.status === 'Uploaded' || d.status === 'Reviewed'
export const docProgress = (c) => { const r = reqDocs(c); return r.length ? Math.round((r.filter(isIn).length / r.length) * 100) : 0 }
export const missingDocs = (c) => reqDocs(c).filter((d) => !isIn(d))
export const organizerProgress = (c) => Math.round((ORGANIZER.filter((o) => c.organizer[o.id]).length / ORGANIZER.length) * 100)
export function onboardingSteps(c, meetings) {
  return [
    { key: 'portal', label: 'Client portal set up', done: true },
    { key: 'letter', label: 'Engagement letter signed', done: c.engagement.status === 'Signed' },
    { key: 'organizer', label: 'Tax organizer completed', done: organizerProgress(c) === 100 },
    { key: 'docs', label: 'Required documents uploaded', done: missingDocs(c).length === 0 },
    { key: 'call', label: 'Onboarding call booked', done: meetings.some((m) => m.clientId === c.id && m.type === 'onboarding' && m.status !== 'Cancelled') },
  ]
}
export const onboardingPct = (c, meetings) => { const st = onboardingSteps(c, meetings); return Math.round((st.filter((x) => x.done).length / st.length) * 100) }

export function staffStats(state, id, now = Date.now()) {
  const st = staffById(id)
  const open = state.tasks.filter((t) => t.staffId === id && t.status === 'Open')
  const clients = new Set([...state.clients.filter((c) => c.staffId === id && ACTIVE.includes(c.stage)).map((c) => c.id), ...open.map((t) => t.clientId)])
  const active = clients.size
  const ratio = active / st.capacity
  return {
    active, ratio, open,
    returns: open.filter((t) => t.kind === 'Return').length,
    completed: state.tasks.filter((t) => t.staffId === id && t.status === 'Done').length,
    dueWeek: open.filter((t) => { const d = new Date(t.due).getTime(); return d >= now && d < now + 7 * D }).length,
    overdue: open.filter((t) => new Date(t.due).getTime() < now).length,
    capacity: ratio > 1 ? 'Overloaded' : ratio >= 0.8 ? 'Near Capacity' : 'Normal',
  }
}

// ---------- reminder rules (bonus: automated document chasing)
export const RULES = [
  { id: 'r-deadline', name: 'Missing documents, 3 days before the due date', desc: 'Clients with required documents still missing when their document due date is 3 days away or has passed.' },
  { id: 'r-weekly', name: 'Missing documents, every 7 days', desc: 'A gentle weekly reminder while any required document is missing (skips anyone reminded in the last 7 days).' },
  { id: 'r-letter', name: 'Engagement letter unsigned after 2 days', desc: 'Clients whose engagement letter has waited for a signature for 2 days or more.' },
  { id: 'r-organizer', name: 'Tax organizer incomplete, 14 days before the due date', desc: 'Clients who have not finished their tax organizer 14 days before their document due date.' },
]
export function ruleMatches(state, ruleId, now = Date.now()) {
  const due = (c) => new Date(c.docsDueBy).getTime() - now
  const recent = (c, days) => c.lastReminderAt && now - new Date(c.lastReminderAt).getTime() < days * D
  return state.clients.filter((c) => {
    if (c.stage === 'Lead' || c.stage === 'Filed') return false
    if (ruleId === 'r-deadline') return missingDocs(c).length > 0 && due(c) <= 3 * D && !recent(c, 1)
    if (ruleId === 'r-weekly') return ['Onboarding', 'Docs Collected'].includes(c.stage) && missingDocs(c).length > 0 && !recent(c, 7)
    if (ruleId === 'r-letter') return c.engagement.status === 'Pending Signature' && now - new Date(c.engagement.sentAt).getTime() >= 2 * D && !recent(c, 2)
    if (ruleId === 'r-organizer') return organizerProgress(c) < 100 && due(c) <= 14 * D && due(c) > 0 && !recent(c, 3)
    return false
  })
}

/** Simulated client messages. Portal notifications always arrive; email and SMS need consent and stop on opt-out. */
function notify(s, c, { kind, subject, body, at, rule }) {
  s.notifications.unshift({ id: uid('n'), clientId: c.id, kind, channel: 'Portal', subject, body, at, status: 'Delivered to portal', rule: rule || null })
  const send = (ch, ok) => s.notifications.unshift({ id: uid('n'), clientId: c.id, kind, channel: ch, to: ch === 'Email' ? c.email : c.phone, subject: ch === 'Email' ? subject : '', body: ch === 'Email' ? `${body}\n\nUnsubscribe: harborline.example/unsubscribe` : `${body.split('. ')[0]}. Reply STOP to opt out.`, at, status: c.optedOut ? 'Not sent: opted out' : ok ? 'Sent' : 'Not sent: no consent', rule: rule || null })
  send('Email', c.consent.email && c.email)
  if (c.consent.sms && c.phone) send('SMS', true)
}
const alert = (s, text, link, at) => s.alerts.unshift({ id: uid('a'), text, link, at, read: false })
const act = (c, text, by, at) => c.activity.push({ at, text, by })
const reminderBody = (c, ruleId) => {
  const miss = missingDocs(c).map((d) => d.name)
  if (ruleId === 'r-letter') return { subject: 'Your engagement letter is ready to sign', body: `Hi ${firstName(c.name)}, your engagement letter from ${FIRM.short} is waiting in your client portal. Please review and acknowledge it so we can begin.` }
  if (ruleId === 'r-organizer') return { subject: 'Please finish your tax organizer', body: `Hi ${firstName(c.name)}, your tax organizer is ${organizerProgress(c)}% complete. Finishing it helps your accountant prepare on time.` }
  return { subject: `Documents still needed (${miss.length})`, body: `Hi ${firstName(c.name)}, we still need: ${miss.join(', ')}. They are due by ${fmtDate(c.docsDueBy, { month: 'long', day: 'numeric' })}. Upload them in your document vault.` }
}
function remind(s, c, ruleId, at, how) {
  const { subject, body } = reminderBody(c, ruleId)
  notify(s, c, { kind: how === 'Manual' ? 'Manual reminder' : 'Automatic reminder', subject, body, at, rule: ruleId })
  c.lastReminderAt = at
  act(c, `${how === 'Manual' ? 'Reminder sent by staff' : 'Automatic reminder sent'}: ${subject}`, how === 'Manual' ? 'You' : 'Reminder workflow', at)
}
function runRules(s, now, how) {
  const runs = []
  RULES.forEach((r) => {
    if (!s.rules[r.id]) return
    ruleMatches(s, r.id, now).forEach((c) => { remind(s, c, r.id, iso(now), how); runs.push(c.id) })
  })
  s.ruleRuns.unshift({ id: uid('run'), at: iso(now), how, count: runs.length })
  return runs.length
}
const lastScheduled = (now) => { const d = new Date(now); d.setHours(8, 0, 0, 0); if (d.getTime() > now) d.setDate(d.getDate() - 1); return d.getTime() }

function initial() {
  const now = Date.now()
  const data = makeData()
  const st = { ...data, notifications: [], alerts: [], rules: { 'r-deadline': true, 'r-weekly': true, 'r-letter': true, 'r-organizer': false }, ruleRuns: [], portalClient: 'CL-1001', vaultClient: 'CL-1001', toasts: [] }
  // yesterday's scheduled run, so the log has history
  runRules(st, lastScheduled(now) - D, 'Scheduled')
  st.clients.filter((c) => c.stage !== 'Lead').slice(0, 10).forEach((c, i) => {
    if (i % 3 === 0) c.messages.push({ at: iso(now - (i + 2) * D), from: 'staff', staffId: c.staffId, text: `Hi ${firstName(c.name)}, thanks for choosing ${FIRM.short}. Your portal checklist shows what we need next.` })
    if (i % 3 === 0 && i % 2 === 0) c.messages.push({ at: iso(now - (i + 1) * D), from: 'client', text: 'Thanks! I will upload my statements this week.' })
  })
  const feat = st.clients.find((c) => c.stage === 'Onboarding')
  st.portalClient = st.vaultClient = feat.id
  const miss = missingDocs(feat)[0]
  feat.messages = [
    { at: iso(now - 6 * D), from: 'staff', staffId: feat.staffId, text: `Hi ${firstName(feat.name)}, welcome to ${FIRM.short}. Your tax organizer and document list are in the portal.` },
    { at: iso(now - 5 * D), from: 'client', text: 'Thanks! I have started uploading what I have so far.' },
    { at: iso(now - 2 * D), from: 'staff', staffId: feat.staffId, text: `Thank you, those look good. ${miss ? `We still need the ${miss.name.toLowerCase()} when you have it.` : 'That is everything for now.'}` },
  ]
  st.alerts = [
    { id: 'a1', text: `${st.clients[2].name} uploaded documents`, link: `/crm?client=${st.clients[2].id}`, at: iso(now - 3 * 36e5), read: false },
    { id: 'a2', text: 'Yesterday’s reminder run sent document reminders', link: '/crm?tab=reminders', at: iso(lastScheduled(now) - D), read: false },
  ]
  st.notifications.sort((a, b) => b.at.localeCompare(a.at))
  return st
}

const safe = createJSONStorage(() => ({
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage full: keep working in memory */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}))

export const useTF = create(persist((set, get) => {
  const mutate = (fn) => { const s = clone({ ...get(), toasts: [] }); const r = fn(s); delete s.toasts; set(s); return r }
  const now = () => Date.now()
  const cl = (s, id) => s.clients.find((c) => c.id === id)
  /** When every required document is in, an Onboarding client moves to Docs Collected automatically. */
  const syncStage = (s, c, at) => { if (c.stage === 'Onboarding' && missingDocs(c).length === 0) { c.stage = 'Docs Collected'; act(c, 'All required documents received. Stage moved to Docs Collected', 'Automation', at); alert(s, `${c.business || c.name}: all required documents received`, `/crm?client=${c.id}`, at) } }
  return {
    ...initial(),
    toast: (text, tone = 'ok') => { const id = uid('t'); set((s) => ({ toasts: [...s.toasts, { id, text, tone }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200) },
    resetDemo: () => { set({ ...initial(), toasts: [] }); get().toast('Demo data restored to the clean sample dataset.') },
    markRead: (id) => set((s) => ({ alerts: s.alerts.map((n) => (id === 'all' || n.id === id ? { ...n, read: true } : n)) })),
    setPortalClient: (id) => set({ portalClient: id, vaultClient: id }),
    setVaultClient: (id) => set({ vaultClient: id, portalClient: id }),

    /** Daily scheduled run of the reminder rules at 8:00 AM (catches up when the app is opened). */
    tick: () => { const s = get(); const due = lastScheduled(now()); if (!s.ruleRuns.some((r) => r.how === 'Scheduled' && new Date(r.at).getTime() >= due)) mutate((x) => runRules(x, due, 'Scheduled')) },
    runRulesNow: () => mutate((s) => runRules(s, now(), 'Manual run')),
    setRule: (id, v) => set((s) => ({ rules: { ...s.rules, [id]: v } })),
    sendReminder: (clientId) => mutate((s) => { const c = cl(s, clientId); const rule = c.engagement.status === 'Pending Signature' ? 'r-letter' : missingDocs(c).length ? 'r-deadline' : 'r-organizer'; remind(s, c, rule, iso(now()), 'Manual'); return c.optedOut ? 'opted out' : c.consent.email ? 'email' : 'portal' }),

    // ---------- Module 4B.2 client portal
    toggleOrganizer: (clientId, itemId) => mutate((s) => { const c = cl(s, clientId); c.organizer[itemId] = !c.organizer[itemId]; if (organizerProgress(c) === 100) act(c, 'Tax organizer completed', 'Client', iso(now())) }),
    signEngagement: (clientId, v) => mutate((s) => {
      const c = cl(s, clientId); const t = iso(now())
      c.engagement = { ...c.engagement, status: v ? 'Signed' : 'Pending Signature', signedAt: v ? t : null }
      act(c, v ? 'Engagement letter acknowledged in the portal (demo signature)' : 'Engagement letter acknowledgment withdrawn', 'Client', t)
      if (v && c.stage === 'Proposal Sent') { c.stage = 'Onboarding'; act(c, 'Stage moved to Onboarding after the engagement letter was signed', 'Automation', t) }
      if (v) alert(s, `${c.business || c.name} signed the engagement letter`, `/crm?client=${c.id}`, t)
    }),
    sendEngagement: (clientId) => mutate((s) => {
      const c = cl(s, clientId); const t = iso(now())
      c.engagement = { status: 'Pending Signature', sentAt: t, signedAt: null }
      if (!c.docs.length) c.docs = requiredDocs(c)
      if (c.stage === 'Lead') c.stage = 'Proposal Sent'
      act(c, 'Engagement letter sent for signature', 'You', t)
      notify(s, c, { kind: 'Engagement letter', subject: 'Your engagement letter is ready', body: `Hi ${firstName(c.name)}, your engagement letter from ${FIRM.short} is ready to review in your client portal.`, at: t })
    }),
    sendMessage: (clientId, from, text) => mutate((s) => {
      const c = cl(s, clientId); const t = iso(now())
      c.messages.push({ at: t, from, staffId: from === 'staff' ? c.staffId : undefined, text })
      if (from === 'client') alert(s, `New message from ${c.name}`, `/crm?client=${c.id}`, t)
      else notify(s, c, { kind: 'New portal message', subject: `New message from ${staffById(c.staffId).name}`, body: `Hi ${firstName(c.name)}, you have a new message in your client portal.`, at: t })
    }),
    setConsent: (clientId, ch, v) => mutate((s) => { cl(s, clientId).consent[ch] = v }),
    setOptOut: (clientId, v) => mutate((s) => {
      const c = cl(s, clientId); const t = iso(now()); c.optedOut = v
      act(c, v ? 'Opted out of email and text reminders. Portal notices continue' : 'Email and text reminders turned back on', 'Client', t)
      if (v) s.notifications.unshift({ id: uid('n'), clientId, kind: 'Opt-out received', channel: 'System', subject: '', body: 'Client opted out of email and text. Future reminders go to the portal only.', at: t, status: 'Opt-out', inbound: true })
    }),

    // ---------- Module 4B.3 document vault
    uploadFiles: (clientId, docId, files) => mutate((s) => {
      const c = cl(s, clientId); const d = c.docs.find((x) => x.id === docId); const t = iso(now())
      d.files.push(...files.map((f) => ({ id: uid('F'), uploadedAt: t, ...f }))); d.status = 'Uploaded'; d.note = ''
      act(c, `Uploaded ${files.length === 1 ? files[0].name : `${files.length} files`} to ${d.name}`, 'Client', t)
      alert(s, `${c.business || c.name} uploaded ${d.name}`, `/vault?client=${c.id}`, t)
      syncStage(s, c, t)
    }),
    addDoc: (clientId, cat, name, year) => mutate((s) => { const c = cl(s, clientId); const d = { id: `${c.id}-x${Date.now()}`, cat, name, year, required: false, status: 'Missing', files: [], note: '' }; c.docs.push(d); return d.id }),
    removeFile: (clientId, docId, fileId) => mutate((s) => { const d = cl(s, clientId).docs.find((x) => x.id === docId); d.files = d.files.filter((f) => f.id !== fileId); if (!d.files.length) d.status = 'Missing' }),
    setDocStatus: (clientId, docId, status, note) => mutate((s) => {
      const c = cl(s, clientId); const d = c.docs.find((x) => x.id === docId); const t = iso(now())
      d.status = status; d.note = status === 'Action Required' ? (note || 'Please upload a complete, readable copy.') : ''
      act(c, `${d.name}: marked ${status}`, 'You', t)
      if (status === 'Action Required') notify(s, c, { kind: 'Document needs attention', subject: `Action required: ${d.name}`, body: `Hi ${firstName(c.name)}, ${d.name} needs attention. ${d.note}`, at: t })
      syncStage(s, c, t)
    }),

    // ---------- Module 4B.4 booking
    book: ({ type, staffId, start, format, clientId, contact }) => mutate((s) => {
      const a = new Date(start).getTime(), b = a + meetingType(type).minutes * 6e4
      if (s.meetings.some((m) => m.staffId === staffId && m.status === 'Booked' && new Date(m.start).getTime() < b && new Date(m.start).getTime() + m.minutes * 6e4 > a)) return { error: 'That time was just taken. Please pick another.' }
      const t = iso(now())
      let c = cl(s, clientId)
      if (!c) {
        c = { id: `CL-${1001 + s.clients.length}`, name: contact.name, business: contact.business || '', industry: contact.business ? 'Small business' : 'Individuals and families', type: contact.business ? 'Business' : 'Individual', services: contact.services?.length ? contact.services : ['CPA'], stage: 'Lead', createdAt: t, email: contact.email, phone: contact.phone || '', city: '', employer: '', selfEmployed: false, consent: { email: !!contact.consent?.email && !!contact.email, sms: !!contact.consent?.sms && !!contact.phone }, optedOut: false, source: 'Booking page', staffId, fee: 0, engagement: { status: 'Not sent', sentAt: null, signedAt: null }, organizer: {}, notes: [], messages: [], activity: [{ at: t, text: 'Added as a lead from the booking page', by: 'System' }], docsDueBy: iso(now() + 30 * D), lastReminderAt: null, docs: [] }
        c.docs = []
        s.clients.unshift(c)
      }
      const m = { id: `MT-${800 + s.meetings.length}`, clientId: c.id, staffId, type, start, minutes: meetingType(type).minutes, format, status: 'Booked', createdAt: t, notes: contact?.note || '' }
      s.meetings.push(m)
      act(c, `${meetingType(type).name} booked with ${staffById(staffId).name} for ${fmtDateTime(start)}`, 'Booking', t)
      notify(s, c, { kind: 'Meeting confirmed', subject: `${meetingType(type).name} booked: ${fmtDateTime(start)}`, body: `Hi ${firstName(c.name)}, your ${meetingType(type).name.toLowerCase()} with ${staffById(staffId).name} is booked for ${fmtDateTime(start)} (${m.minutes} minutes, ${format.toLowerCase()}).`, at: t })
      alert(s, `New ${meetingType(type).name.toLowerCase()}: ${c.business || c.name} with ${staffById(staffId).name.split(' ')[0]}`, `/crm?client=${c.id}`, t)
      return { meeting: m, clientId: c.id }
    }),
    cancelMeeting: (id) => mutate((s) => { const m = s.meetings.find((x) => x.id === id); m.status = 'Cancelled'; const c = cl(s, m.clientId); act(c, `${meetingType(m.type).name} on ${fmtDateTime(m.start)} cancelled`, 'Booking', iso(now())) }),

    // ---------- Module 4B.6 CRM
    setStage: (clientId, stage) => mutate((s) => { const c = cl(s, clientId); if (c.stage === stage) return; if (!c.docs.length && stage !== 'Lead') c.docs = requiredDocs(c); act(c, `Stage changed from ${c.stage} to ${stage}`, 'You', iso(now())); c.stage = stage; if (stage === 'Filed') s.tasks.forEach((t) => { if (t.clientId === clientId && t.kind === 'Return' && t.status === 'Open') { t.status = 'Done'; t.doneAt = iso(now()) } }) }),
    addNote: (clientId, text) => mutate((s) => { cl(s, clientId).notes.unshift({ at: iso(now()), text }) }),

    // ---------- Module 4B.7 workload
    reassignClient: (clientId, staffId) => mutate((s) => {
      const c = cl(s, clientId); const from = c.staffId; const t = iso(now())
      if (from === staffId) return
      c.staffId = staffId
      s.tasks.forEach((x) => { if (x.clientId === clientId && x.status === 'Open' && x.staffId === from) x.staffId = staffId })
      act(c, `Reassigned from ${staffById(from).name} to ${staffById(staffId).name}`, 'You', t)
    }),
    reassignTask: (taskId, staffId) => mutate((s) => { const x = s.tasks.find((y) => y.id === taskId); const c = cl(s, x.clientId); act(c, `"${x.title}" reassigned from ${staffById(x.staffId).name} to ${staffById(staffId).name}`, 'You', iso(now())); x.staffId = staffId; if (x.kind === 'Return') c.staffId = staffId }),
    completeTask: (taskId, v = true) => mutate((s) => {
      const x = s.tasks.find((y) => y.id === taskId); const c = cl(s, x.clientId); const t = iso(now())
      x.status = v ? 'Done' : 'Open'; x.doneAt = v ? t : null
      act(c, `${v ? 'Completed' : 'Reopened'}: ${x.title}`, staffById(x.staffId).name, t)
      if (v && x.kind === 'Return' && !s.tasks.some((y) => y.clientId === c.id && y.kind === 'Return' && y.status === 'Open') && ['Docs Collected', 'In Progress'].includes(c.stage)) { c.stage = 'Filed'; act(c, 'Return completed. Stage moved to Filed', 'Automation', t); notify(s, c, { kind: 'Return filed', subject: 'Your return is complete', body: `Hi ${firstName(c.name)}, your return is complete and the confirmation is in your portal.`, at: t }) }
    }),
    markInvoicePaid: (id) => mutate((s) => { const i = s.invoices.find((x) => x.id === id); i.status = 'Paid' }),
  }
}, { name: 'taxflow-pro-v1', version: 1, storage: safe, partialize: (s) => { const { toasts, ...rest } = s; return rest } }))

export { STAGES, STAFF }
