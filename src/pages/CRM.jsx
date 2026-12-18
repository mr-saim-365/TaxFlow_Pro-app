import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, LayoutGrid, Rows3, Mail, Phone, MapPin, Send, FolderOpen, Bell, Play, Clock, FileSignature, StickyNote, Check, Building2, UserRound, Users } from 'lucide-react'
import clsx from 'clsx'
import { useTF, docProgress, missingDocs, organizerProgress, onboardingSteps, onboardingPct, ruleMatches, RULES } from '../store'
import { STAGES, STAFF, SERVICE_IDS, staffById, meetingType } from '../data/seed'
import { Badge, StageBadge, ServiceTag, Drawer, Empty, Portrait, Stat } from '../components/ui'
import Select from '../components/Select'
import { Thread } from '../components/shared'
import { fmtDate, fmtDateTime, ago } from '../lib/format'
import { useScopedTF } from '../scope'
import { useViewer } from '../auth'

const Pct = ({ v, tone = 'bg-wine' }) => <span className="flex items-center gap-2"><span className="h-1.5 w-16 rounded-full bg-mist overflow-hidden"><span className={clsx('block h-full rounded-full', v === 100 ? 'bg-sage' : tone)} style={{ width: `${v}%` }} /></span><span className="num text-xs">{v}%</span></span>

export default function CRM() {
  const s = useScopedTF()
  const { all } = useViewer()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'pipeline'
  const [view, setView] = useState(() => (window.innerWidth < 768 ? 'table' : 'board'))
  const [q, setQ] = useState('')
  const [svc, setSvc] = useState('')
  const [who, setWho] = useState('')
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const open = (id) => setSp(id ? { ...(tab !== 'pipeline' ? { tab } : {}), client: id } : (tab !== 'pipeline' ? { tab } : {}), { replace: !id })
  const list = useMemo(() => s.clients.filter((c) => (!svc || c.services.includes(svc)) && (!who || c.staffId === who) && (!q || `${c.name} ${c.business} ${c.email} ${c.id}`.toLowerCase().includes(q.toLowerCase()))), [s.clients, q, svc, who])
  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl"><p className="eyebrow mb-1.5">Module 4B.6 · CRM view</p><h1 className="text-3xl font-semibold">Client pipeline</h1><p className="mt-1.5 text-slate text-[15px]">Every prospect and client from first enquiry to filed return. Portal and vault activity updates these records straight away.</p></div>
        {tab === 'pipeline' && <div className="flex rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="View">{[['board', LayoutGrid, 'Board'], ['table', Rows3, 'Table']].map(([k, I, t]) => <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={clsx('flex items-center gap-1.5 h-8 px-3 rounded-md text-sm font-medium', view === k ? 'bg-ink text-white' : 'text-slate')}><I className="h-4 w-4" />{t}</button>)}</div>}
      </div>
      <nav className="flex gap-1 border-b border-line mb-4 overflow-x-auto no-scrollbar" role="tablist">{[['pipeline', 'Pipeline'], ['reminders', 'Document chasing']].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp(k === 'pipeline' ? {} : { tab: k })} className={clsx('shrink-0 flex items-center gap-1.5 px-4 h-11 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}>{k === 'reminders' && <Bell className="h-4 w-4" />}{t}</button>)}</nav>

      {tab === 'pipeline' && <>
        <div className="card p-3 mb-4 flex flex-wrap items-center gap-2.5">
          <label className="relative flex-1 min-w-[200px]"><span className="sr-only">Search clients</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate" /><input className="field pl-9" placeholder="Search name, business, email or client number" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar" role="group" aria-label="Service type">{['', ...SERVICE_IDS].map((x) => <button key={x || 'all'} onClick={() => setSvc(x)} aria-pressed={svc === x} className={clsx('chip shrink-0', svc === x ? 'bg-ink text-white' : 'hover:bg-line')}>{x || 'All services'}<span className="num opacity-70">{s.clients.filter((c) => !x || c.services.includes(x)).length}</span></button>)}</div>
          {all && <Select menuWidth={260} value={who} onChange={setWho} ariaLabel="Assigned accountant" options={[{ value: '', label: 'All staff', icon: <Users className="h-4 w-4 text-slate" /> }, ...STAFF.map((a) => ({ value: a.id, label: a.name, hint: a.title, icon: <Portrait a={a} className="h-6 w-6 !rounded-full" /> }))]} />}
        </div>
        {view === 'board' ? (
          <div className="grid grid-flow-col auto-cols-[minmax(230px,1fr)] gap-3 overflow-x-auto pb-3">
            {STAGES.map((st) => { const col = list.filter((c) => c.stage === st); return (
              <section key={st} aria-label={st} onDragOver={(e) => { e.preventDefault(); setOver(st) }} onDragLeave={() => setOver(null)} onDrop={() => { if (drag) { s.setStage(drag, st); s.toast(`Moved to ${st}`) } setDrag(null); setOver(null) }} className={clsx('rounded-2xl bg-mist/70 p-2.5 min-h-[300px] transition-colors', over === st && 'bg-wine-light ring-2 ring-wine/40')}>
                <header className="flex items-center justify-between px-1.5 pb-2"><h2 className="font-sans text-sm font-semibold">{st}</h2><span className="num text-xs text-slate">{col.length}</span></header>
                <ul className="space-y-2 max-h-[64vh] overflow-y-auto">{col.map((c) => (
                  <li key={c.id} draggable onDragStart={() => setDrag(c.id)} onDragEnd={() => setDrag(null)}>
                    <button onClick={() => open(c.id)} className={clsx('w-full rounded-xl border border-line bg-paper p-3 text-left hover:border-ink/40 cursor-grab active:cursor-grabbing', drag === c.id && 'opacity-50')}>
                      <p className="font-semibold leading-tight truncate">{c.business || c.name}</p>
                      <p className="text-xs text-slate truncate">{c.business ? c.name : c.type} · {c.id}</p>
                      <div className="mt-2 flex flex-wrap gap-1">{c.services.map((x) => <ServiceTag key={x} s={x} />)}</div>
                      <div className="mt-2 flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-1.5 text-slate"><Portrait a={staffById(c.staffId)} className="h-5 w-5 rounded-full" />{staffById(c.staffId).name.split(' ')[0]}</span>{c.stage !== 'Lead' && <Pct v={docProgress(c)} />}</div>
                    </button>
                  </li>))}{!col.length && <li className="py-6 text-center text-xs text-slate">None</li>}</ul>
              </section>) })}
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-mist/60 text-left text-xs uppercase tracking-wide text-slate"><tr>{['Client', 'Services', 'Stage', 'Accountant', 'Documents', 'Organizer', 'Engagement', 'Docs due'].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{list.map((c) => (
                <tr key={c.id} className="hover:bg-mist/40 cursor-pointer" onClick={() => open(c.id)}>
                  <td className="px-4 py-2.5"><button className="text-left" onClick={(e) => { e.stopPropagation(); open(c.id) }}><span className="block font-semibold">{c.business || c.name}</span><span className="text-xs text-slate">{c.business ? `${c.name} · ` : ''}{c.id}</span></button></td>
                  <td className="px-4 py-2.5"><span className="flex flex-wrap gap-1">{c.services.map((x) => <ServiceTag key={x} s={x} />)}</span></td>
                  <td className="px-4 py-2.5"><StageBadge s={c.stage} /></td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{staffById(c.staffId).name}</td>
                  <td className="px-4 py-2.5">{c.stage === 'Lead' ? '—' : <Pct v={docProgress(c)} />}</td>
                  <td className="px-4 py-2.5">{c.stage === 'Lead' ? '—' : <Pct v={organizerProgress(c)} tone="bg-sage" />}</td>
                  <td className="px-4 py-2.5"><Badge tone={c.engagement.status === 'Signed' ? 'green' : c.engagement.status === 'Pending Signature' ? 'amber' : 'grey'}>{c.engagement.status}</Badge></td>
                  <td className="px-4 py-2.5 whitespace-nowrap text-slate">{c.stage === 'Lead' || c.stage === 'Filed' ? '—' : fmtDate(c.docsDueBy)}</td>
                </tr>))}</tbody>
            </table>
            {!list.length && <div className="p-5"><Empty title="No clients match" text="Clear the search or change the filters." /></div>}
          </div>
        )}
        <p className="mt-2 text-xs text-slate num">{list.length} client{list.length === 1 ? '' : 's'} · drag a card to change its stage</p>
      </>}
      {tab === 'reminders' && <Reminders open={open} />}
      <ClientPanel id={sp.get('client')} onClose={() => open(null)} />
    </div>
  )
}

function Reminders({ open }) {
  const s = useScopedTF()
  const { all } = useViewer()
  const [filter, setFilter] = useState('All')
  const lastRun = s.ruleRuns[0]
  const next = new Date(); next.setHours(8, 0, 0, 0); if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1)
  const queue = RULES.flatMap((r) => (s.rules[r.id] ? ruleMatches(s, r.id).map((c) => ({ c, r })) : []))
  const log = s.notifications.filter((n) => n.rule && (filter === 'All' || n.channel === filter)).slice(0, 40)
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Clients missing documents" value={s.clients.filter((c) => !['Lead', 'Filed'].includes(c.stage) && missingDocs(c).length).length} icon={FolderOpen} />
        <Stat label="Would be reminded now" value={new Set(queue.map((x) => x.c.id)).size} icon={Bell} tone="wine" />
        <Stat label="Reminders sent, 7 days" value={s.notifications.filter((n) => n.rule && n.channel === 'Portal' && Date.now() - new Date(n.at) < 7 * 864e5).length} icon={Send} />
        <Stat label="Next scheduled run" value={fmtDate(next, { weekday: 'short' }) + ' 8:00'} icon={Clock} sub={lastRun ? `Last run ${ago(lastRun.at)} (${lastRun.how.toLowerCase()}, ${lastRun.count} sent)` : 'Not run yet'} />
      </div>
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-sans font-semibold">Reminder rules</h2><p className="text-sm text-slate">Coded rules run every morning at 8:00. Email and text respect each client’s permission and opt-out; a portal notice always arrives.</p></div>{all && <button className="btn btn-wine" onClick={() => { const n = s.runRulesNow(); s.toast(n ? `Rules run: ${n} reminder${n === 1 ? '' : 's'} sent` : 'Rules run: nobody needs a reminder right now') }}><Play className="h-4 w-4" />Run rules now</button>}</div>
        <ul className="mt-4 grid md:grid-cols-2 gap-3">{RULES.map((r) => { const n = ruleMatches(s, r.id).length; const on = !!s.rules[r.id]; return (
          <li key={r.id} className={clsx('rounded-xl border p-4', on ? 'border-line bg-paper' : 'border-dashed border-line bg-mist/40')}>
            <div className="flex items-start justify-between gap-3"><p className="font-semibold leading-snug">{r.name}</p><button role="switch" disabled={!all} title={all ? undefined : 'Only the firm administrator can change reminder rules'} aria-checked={on} aria-label={`${r.name} ${on ? 'on' : 'off'}`} onClick={() => s.setRule(r.id, !on)} className={clsx('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-sage' : 'bg-line')}><span className={clsx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', on ? 'left-[22px]' : 'left-0.5')} /></button></div>
            <p className="mt-1 text-sm text-slate">{r.desc}</p>
            <p className="mt-2 text-xs font-semibold">{on ? <span className="text-wine">{n} client{n === 1 ? '' : 's'} match now</span> : <span className="text-slate">Paused</span>}</p>
          </li>) })}</ul>
      </section>
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <section className="card">
          <h2 className="font-sans font-semibold px-5 pt-5">Matching now</h2>
          <ul className="mt-2 divide-y divide-line">{queue.map(({ c, r }) => (
            <li key={c.id + r.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1"><button className="font-semibold hover:underline text-left" onClick={() => open(c.id)}>{c.business || c.name}</button><p className="text-xs text-slate">{r.name} · {missingDocs(c).length} missing · due {fmtDate(c.docsDueBy)}{c.optedOut ? ' · opted out of email' : !c.consent.email ? ' · no email permission' : ''}</p></div>
              <button className="btn btn-outline btn-sm" onClick={() => { const how = s.sendReminder(c.id); s.toast(how === 'email' ? `Reminder emailed to ${c.name} and posted to the portal` : `Reminder posted to ${c.name}’s portal (${how === 'opted out' ? 'opted out of email' : 'no email permission'})`) }}><Send className="h-4 w-4" />Send reminder</button>
            </li>))}</ul>
          {!queue.length && <p className="px-5 py-8 text-center text-sm text-slate">Nobody matches the active rules right now.</p>}
        </section>
        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5"><h2 className="font-sans font-semibold">Reminder log</h2><div className="flex gap-1.5">{['All', 'Portal', 'Email', 'SMS'].map((x) => <button key={x} onClick={() => setFilter(x)} aria-pressed={filter === x} className={clsx('chip h-7 text-xs', filter === x ? 'bg-ink text-white' : 'hover:bg-line')}>{x}</button>)}</div></div>
          <ul className="mt-2 divide-y divide-line max-h-[460px] overflow-y-auto">{log.map((n) => { const c = s.clients.find((x) => x.id === n.clientId); return (
            <li key={n.id} className="px-5 py-3 text-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium">{c?.business || c?.name} · {n.channel}</p><p className="text-slate truncate">{n.subject}</p><p className="text-xs text-slate">{n.kind} · {RULES.find((r) => r.id === n.rule)?.name}</p></div><div className="text-right shrink-0"><Badge tone={/Sent|Delivered/.test(n.status) ? 'green' : 'grey'}>{n.status.split(':')[0]}</Badge><p className="mt-1 text-xs text-slate">{ago(n.at)}</p></div></div>{n.status.startsWith('Not sent') && <p className="mt-1 text-xs text-slate">{n.status}</p>}</li>) })}</ul>
          {!log.length && <p className="px-5 py-8 text-center text-sm text-slate">No reminders yet.</p>}
        </section>
      </div>
    </div>
  )
}

function ClientPanel({ id, onClose }) {
  const s = useScopedTF()
  const { all } = useViewer()
  const c = s.clients.find((x) => x.id === id)
  const [tab, setTab] = useState('overview')
  const [note, setNote] = useState('')
  if (!c) return null
  const miss = missingDocs(c)
  const steps = onboardingSteps(c, s.meetings)
  const meets = s.meetings.filter((m) => m.clientId === c.id).sort((a, b) => b.start.localeCompare(a.start))
  return (
    <Drawer open wide onClose={onClose} title={c.business || c.name} sub={`${c.id} · ${c.type}${c.business ? ` · ${c.name}` : ''} · ${c.industry}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Select size="sm" value={c.stage} onChange={(v) => { s.setStage(c.id, v); s.toast(`Stage set to ${v}`) }} ariaLabel="Stage" options={STAGES.map((x, i) => ({ value: x, label: x, hint: `Step ${i + 1} of ${STAGES.length}` }))} />
        <div className="flex flex-wrap gap-1">{c.services.map((x) => <ServiceTag key={x} s={x} />)}</div>
        {c.optedOut && <Badge tone="red">Opted out of email</Badge>}
        <span className="ml-auto flex gap-3 text-sm"><Link to="/portal" onClick={() => s.setPortalClient(c.id)} className="font-medium text-wine hover:underline">Portal</Link><Link to="/vault" onClick={() => s.setVaultClient(c.id)} className="font-medium text-wine hover:underline">Vault</Link></span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[['Onboarding', onboardingPct(c, s.meetings)], ['Documents', docProgress(c)], ['Organizer', organizerProgress(c)]].map(([k, v]) => <div key={k} className="rounded-xl border border-line bg-paper p-3"><p className="text-xs text-slate">{k}</p><p className="font-display text-xl font-semibold num">{v}%</p><div className="mt-1.5 h-1.5 rounded-full bg-mist overflow-hidden"><div className={clsx('h-full rounded-full', v === 100 ? 'bg-sage' : 'bg-wine')} style={{ width: `${v}%` }} /></div></div>)}
      </div>
      <nav className="mt-4 flex gap-1 border-b border-line overflow-x-auto no-scrollbar" role="tablist">{[['overview', 'Overview'], ['documents', `Documents${miss.length ? ` (${miss.length} missing)` : ''}`], ['notes', 'Notes'], ['messages', 'Messages'], ['activity', 'Activity']].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={clsx('shrink-0 px-3 h-10 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}>{t}</button>)}</nav>
      <div className="pt-4 space-y-4">
        {tab === 'overview' && <>
          <dl className="grid sm:grid-cols-2 gap-x-5 gap-y-2.5 text-sm">
            <div className="flex items-center gap-2"><UserRound className="h-4 w-4 text-slate" />{c.name}</div>
            <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate" />{c.email}</div>
            <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate" />{c.phone || '—'}</div>
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate" />{c.city || '—'}</div>
            <div><dt className="text-xs text-slate">Source</dt><dd>{c.source}</dd></div>
            <div><dt className="text-xs text-slate">Client since</dt><dd>{fmtDate(c.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</dd></div>
            <div><dt className="text-xs text-slate">Documents due</dt><dd>{fmtDate(c.docsDueBy, { month: 'long', day: 'numeric' })}</dd></div>
            <div><dt className="text-xs text-slate">Messages allowed</dt><dd>{c.optedOut ? 'Opted out (portal only)' : [c.consent.email && 'Email', c.consent.sms && 'Text'].filter(Boolean).join(' and ') || 'Portal only'}</dd></div>
          </dl>
          <section className="rounded-xl border border-line p-4">
            <label className="label" htmlFor="cl-staff">Assigned accountant</label>
            <div className="flex items-center gap-3"><Portrait a={staffById(c.staffId)} className="h-10 w-10" />{all ? <Select id="cl-staff" full value={c.staffId} onChange={(v) => { s.reassignClient(c.id, v); s.toast(`Reassigned to ${staffById(v).name}. Workload updated.`) }} options={STAFF.map((a) => ({ value: a.id, label: a.name, hint: a.title, icon: <Portrait a={a} className="h-7 w-7 !rounded-full" /> }))} /> : <p className="font-semibold">{staffById(c.staffId).name}<span className="block text-xs font-normal text-slate">{staffById(c.staffId).title}</span></p>}</div>
          </section>
          <section className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-sans text-sm font-semibold flex items-center gap-2"><FileSignature className="h-4 w-4" />Engagement letter</h3><Badge tone={c.engagement.status === 'Signed' ? 'green' : c.engagement.status === 'Pending Signature' ? 'amber' : 'grey'}>{c.engagement.status}</Badge></div>
            <p className="mt-1 text-sm text-slate">{c.engagement.status === 'Signed' ? `Signed ${fmtDateTime(c.engagement.signedAt)} in the client portal.` : c.engagement.status === 'Pending Signature' ? `Sent ${fmtDate(c.engagement.sentAt)}. Waiting for the client.` : 'Not sent yet.'}</p>
            {c.engagement.status === 'Not sent' && <button className="btn btn-wine btn-sm mt-3" onClick={() => { s.sendEngagement(c.id); s.toast('Engagement letter sent. The client sees it in their portal.') }}><Send className="h-4 w-4" />Send engagement letter</button>}
          </section>
          <section className="rounded-xl border border-line p-4">
            <h3 className="font-sans text-sm font-semibold">Onboarding checklist</h3>
            <ul className="mt-2 space-y-1.5">{steps.map((x) => <li key={x.key} className="flex items-center gap-2 text-sm"><span className={clsx('grid h-5 w-5 place-items-center rounded-full', x.done ? 'bg-sage text-white' : 'border-2 border-line')}>{x.done && <Check className="h-3 w-3" />}</span><span className={clsx(x.done && 'text-slate')}>{x.label}</span></li>)}</ul>
          </section>
          <section className="rounded-xl border border-line p-4">
            <h3 className="font-sans text-sm font-semibold">Meetings</h3>
            {meets.length ? <ul className="mt-2 space-y-1.5">{meets.slice(0, 5).map((m) => <li key={m.id} className="flex justify-between gap-3 text-sm"><span>{meetingType(m.type).name} · {staffById(m.staffId).name.split(' ')[0]}</span><span className="text-slate whitespace-nowrap">{fmtDate(m.start)} · {m.status}</span></li>)}</ul> : <p className="mt-1 text-sm text-slate">None yet.</p>}
          </section>
        </>}
        {tab === 'documents' && <>
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate">{docProgress(c)}% of required documents received.</p><div className="flex gap-2"><button className="btn btn-outline btn-sm" disabled={!miss.length} onClick={() => { const how = s.sendReminder(c.id); s.toast(`Reminder sent (${how === 'email' ? 'email and portal' : 'portal only'})`) }}><Bell className="h-4 w-4" />Send reminder</button><Link to="/vault" onClick={() => s.setVaultClient(c.id)} className="btn btn-primary btn-sm"><FolderOpen className="h-4 w-4" />Open vault</Link></div></div>
          {c.docs.length ? <ul className="divide-y divide-line rounded-xl border border-line bg-paper">{c.docs.map((d) => <li key={d.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"><span className="min-w-0"><span className="block font-medium truncate">{d.name}</span><span className="text-xs text-slate">{d.year} · {d.required ? 'Required' : 'Optional'} · {d.files.length} file{d.files.length === 1 ? '' : 's'}</span></span><Badge tone={{ Missing: 'red', Uploaded: 'amber', Reviewed: 'green', 'Action Required': 'red' }[d.status]}>{d.status}</Badge></li>)}</ul> : <Empty title="No document list yet" text="It is created when the engagement letter is sent." />}
        </>}
        {tab === 'notes' && <div>
          <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; s.addNote(c.id, note.trim()); setNote('') }}><textarea className="field" rows={3} placeholder="Quick note for the team" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Quick note" /><button className="btn btn-primary btn-sm" disabled={!note.trim()}><StickyNote className="h-4 w-4" />Save note</button></form>
          <ul className="mt-4 space-y-2">{c.notes.map((n, i) => <li key={i} className="rounded-xl border border-line bg-paper p-3"><p className="text-[15px]">{n.text}</p><p className="mt-1 text-xs text-slate">{fmtDateTime(n.at)}</p></li>)}{!c.notes.length && <li className="text-sm text-slate">No notes yet. Notes are internal and never shown to the client.</li>}</ul>
        </div>}
        {tab === 'messages' && <Thread client={c} as="staff" />}
        {tab === 'activity' && <ol className="relative border-l border-line ml-2 space-y-3">{[...c.activity].sort((a, b) => b.at.localeCompare(a.at)).map((a, i) => <li key={i} className="ml-4"><span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-wine" /><p className="text-sm">{a.text}</p><p className="text-xs text-slate">{fmtDateTime(a.at)} · {a.by}</p></li>)}</ol>}
      </div>
    </Drawer>
  )
}
