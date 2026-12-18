import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserRound, Check, FolderUp, CalendarClock, FileSignature, AlarmClock, MessageSquare, Bell, CalendarCheck2, X } from 'lucide-react'
import clsx from 'clsx'
import { useTF, onboardingSteps, onboardingPct, organizerProgress, missingDocs, docProgress } from '../store'
import { ORGANIZER, FIRM, staffById, meetingType, filingCalendar, TAX_YEAR } from '../data/seed'
import { Badge, Portrait, ServiceTag } from '../components/ui'
import Select from '../components/Select'
import { Thread } from '../components/shared'
import { fmtDate, fmtDateTime } from '../lib/format'
import { useAuth, clientRef } from '../auth'
import { useScopedTF } from '../scope'

export function ClientPicker({ value, onChange, label = 'Demo: viewing as' }) {
  const s = useScopedTF()
  const list = s.clients.filter((c) => c.stage !== 'Lead')
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-paper px-4 py-2.5">
      <p className="flex items-center gap-2 text-sm text-slate"><UserRound className="h-4 w-4" />{label}</p>
      <Select size="sm" menuWidth={320} value={value} onChange={onChange} ariaLabel="Sample client" options={list.map((c) => ({ value: c.id, label: c.business || c.name, hint: `${c.business ? `${c.name} · ` : ''}${c.id} · ${c.stage}` }))} />
    </div>
  )
}

export function clientDeadlines(c) {
  const cal = filingCalendar().filter((d) => c.services.includes(d.service) && (d.service !== 'CPA' || (c.type === 'Individual' ? /Individual|estimated/i.test(d.label) : /Partnership|corporation|Extended business|estimated/i.test(d.label))))
  return [{ id: 'docs', date: c.docsDueBy, label: 'Your documents are due to us', service: 'Firm', mine: true }, ...cal].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6)
}

export default function Portal() {
  const s = useTF()
  const mine = clientRef(useAuth((a) => a.user))
  const c = mine ? s.clients.find((x) => x.id === mine) : s.clients.find((x) => x.id === s.portalClient) || s.clients.find((x) => x.stage !== 'Lead')
  const [tab, setTab] = useState('overview')
  if (!c) return <div className="mx-auto max-w-md py-16 text-center"><h1 className="text-2xl font-semibold">We couldn't find your client file</h1><p className="mt-2 text-slate">It may have been removed when the demo data was reset. Please sign out and sign in again, or contact the firm.</p></div>
  const st = staffById(c.staffId)
  const steps = onboardingSteps(c, s.meetings)
  const pct = onboardingPct(c, s.meetings)
  const miss = missingDocs(c)
  const now = Date.now()
  const upcoming = s.meetings.filter((m) => m.clientId === c.id && m.status === 'Booked' && new Date(m.start).getTime() > now).sort((a, b) => a.start.localeCompare(b.start))
  const dl = clientDeadlines(c)
  const link = { letter: () => document.getElementById('letter')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), organizer: () => document.getElementById('organizer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  return (
    <div className="animate-rise">
      {!mine && <ClientPicker value={c.id} onChange={s.setPortalClient} />}
      <header className="card overflow-hidden">
        <div className="bg-bar px-5 sm:px-7 py-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose">Module 4B.2 · Client portal</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold">Welcome back, {c.name.split(' ')[0]}</h1>
              <p className="mt-1 text-white/70">{c.business || 'Personal tax client'} · {c.id} · Tax year {TAX_YEAR}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{c.services.map((x) => <span key={x} className="rounded-md bg-white/10 px-1.5 h-5 inline-flex items-center text-[11px] font-semibold">{x}</span>)}</div>
            </div>
            <div className="flex items-center gap-3"><Portrait a={st} className="h-12 w-12" /><div><p className="text-xs text-white/60">Your accountant</p><p className="font-semibold">{st.name}</p></div></div>
          </div>
        </div>
        <div className="px-5 sm:px-7 py-5 grid md:grid-cols-[minmax(0,1fr)_auto] gap-5 items-center">
          <div>
            <div className="flex items-baseline justify-between"><p className="font-semibold">Onboarding progress</p><p className="font-display text-2xl font-semibold num text-wine">{pct}%</p></div>
            <div className="mt-2 h-3 rounded-full bg-mist overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Onboarding progress"><div className="h-full rounded-full bg-wine transition-all duration-700" style={{ width: `${pct}%` }} /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/vault" className="btn btn-wine"><FolderUp className="h-4 w-4" />Upload documents{miss.length > 0 && <span className="num rounded-full bg-white/20 px-1.5 text-xs">{miss.length}</span>}</Link>
            <Link to={`/booking?type=review&client=${c.id}`} className="btn btn-outline"><CalendarClock className="h-4 w-4" />Book a review call</Link>
          </div>
        </div>
      </header>

      <nav className="mt-5 flex gap-1 border-b border-line overflow-x-auto no-scrollbar" role="tablist" aria-label="Portal sections">
        {[['overview', 'Overview'], ['messages', `Messages (${c.messages.length})`], ['settings', 'Notifications']].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={clsx('shrink-0 px-4 h-11 text-sm font-medium border-b-2 -mb-px', tab === k ? 'border-wine text-ink' : 'border-transparent text-slate hover:text-ink')}>{t}</button>)}
      </nav>

      {tab === 'overview' && <div className="pt-5 grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-5 items-start">
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-sans font-semibold">Onboarding checklist</h2>
            <ol className="mt-3 space-y-2">
              {steps.map((x, i) => (
                <li key={x.key} className={clsx('flex items-center gap-3 rounded-xl border px-3.5 py-2.5', x.done ? 'border-line bg-page' : 'border-wine/30 bg-wine-light/40')}>
                  <span className={clsx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold', x.done ? 'bg-sage text-white' : 'border-2 border-wine/40 text-wine')}>{x.done ? <Check className="h-4 w-4" /> : i + 1}</span>
                  <span className={clsx('flex-1 text-[15px]', x.done && 'text-slate')}>{x.label}</span>
                  {!x.done && (x.key === 'docs' ? <Link to="/vault" className="btn btn-sm btn-outline">Upload ({miss.length})</Link> : x.key === 'call' ? <Link to={`/booking?type=onboarding&client=${c.id}`} className="btn btn-sm btn-outline">Book</Link> : <button className="btn btn-sm btn-outline" onClick={link[x.key]}>Open</button>)}
                </li>
              ))}
            </ol>
          </section>

          <section id="organizer" className="card p-5 scroll-mt-36">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-sans font-semibold">Tax organizer {TAX_YEAR}</h2><span className="text-sm text-slate num">{ORGANIZER.filter((o) => c.organizer[o.id]).length} of {ORGANIZER.length} done · {organizerProgress(c)}%</span></div>
            <p className="mt-1 text-sm text-slate">Tick each item once you have gathered it or confirmed it doesn’t apply. Your accountant sees your progress straight away.</p>
            <div className="mt-3 h-2 rounded-full bg-mist overflow-hidden"><div className="h-full rounded-full bg-sage transition-all" style={{ width: `${organizerProgress(c)}%` }} /></div>
            {['About you', 'Income', 'Expenses', 'Payments'].map((sec) => (
              <fieldset key={sec} className="mt-4">
                <legend className="text-xs font-semibold uppercase tracking-wider text-slate mb-1.5">{sec}</legend>
                <ul className="space-y-1">{ORGANIZER.filter((o) => o.section === sec).map((o) => (
                  <li key={o.id}><label className={clsx('flex items-center gap-3 rounded-lg px-2.5 py-2 cursor-pointer hover:bg-mist/60', c.organizer[o.id] && 'text-slate')}><input type="checkbox" className="h-4.5 w-4.5 accent-[var(--color-wine)]" checked={!!c.organizer[o.id]} onChange={() => s.toggleOrganizer(c.id, o.id)} /><span className={clsx('text-[15px]', c.organizer[o.id] && 'line-through decoration-line')}>{o.text}</span></label></li>
                ))}</ul>
              </fieldset>
            ))}
          </section>

          <EngagementLetter c={c} />
        </div>

        <div className="space-y-5 lg:sticky lg:top-32">
          <section className="card p-5">
            <h2 className="font-sans font-semibold">Upcoming deadlines</h2>
            <ul className="mt-3 space-y-2.5">{dl.map((d) => { const days = Math.ceil((new Date(d.date) - now) / 864e5); return (
              <li key={d.id} className="flex items-center gap-3">
                <div className={clsx('w-14 shrink-0 rounded-lg py-1 text-center', d.mine ? 'bg-wine text-white' : 'bg-mist')}><p className={clsx('text-[10px] uppercase', d.mine ? 'text-white/70' : 'text-slate')}>{fmtDate(d.date, { month: 'short' })}</p><p className="font-display font-semibold num leading-tight">{new Date(d.date).getDate()}</p></div>
                <div className="min-w-0"><p className="text-sm font-medium leading-tight">{d.label}</p><p className={clsx('text-xs', days < 0 ? 'text-bad font-semibold' : days <= 7 ? 'text-warn font-semibold' : 'text-slate')}>{days < 0 ? `${-days} days overdue` : days === 0 ? 'Today' : `In ${days} days`}{d.mine && miss.length > 0 ? ` · ${miss.length} item${miss.length > 1 ? 's' : ''} missing` : ''}</p></div>
              </li>) })}</ul>
            <p className="mt-3 text-[11px] text-slate">Sample filing calendar for demonstration. Your accountant confirms the dates that apply to you.</p>
          </section>

          <section className="card p-5">
            <h2 className="font-sans font-semibold">Booked meetings</h2>
            {upcoming.length ? <ul className="mt-3 space-y-3">{upcoming.map((m) => <li key={m.id} className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-wine-light text-wine"><CalendarCheck2 className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="font-medium leading-tight">{meetingType(m.type).name}</p><p className="text-sm text-slate">{fmtDateTime(m.start)} · {m.minutes} min · {m.format}</p><p className="text-xs text-slate">with {staffById(m.staffId).name}</p></div><button className="grid h-8 w-8 place-items-center rounded-md text-slate hover:bg-mist" onClick={() => { s.cancelMeeting(m.id); s.toast('Meeting cancelled') }} aria-label="Cancel meeting" title="Cancel"><X className="h-4 w-4" /></button></li>)}</ul> : <p className="mt-2 text-sm text-slate">No meetings booked.</p>}
            <Link to={`/booking?client=${c.id}`} className="btn btn-outline btn-sm w-full mt-4"><CalendarClock className="h-4 w-4" />Book a meeting</Link>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Recent messages</h2><button className="text-sm text-slate hover:text-ink" onClick={() => setTab('messages')}>All</button></div>
            {c.messages.length ? <ul className="mt-3 space-y-2.5">{c.messages.slice(-3).reverse().map((m, i) => <li key={i} className="rounded-xl bg-mist/60 px-3 py-2"><p className="text-xs text-slate">{m.from === 'client' ? 'You' : staffById(m.staffId)?.name} · {fmtDate(m.at)}</p><p className="text-sm line-clamp-2">{m.text}</p></li>)}</ul> : <p className="mt-2 text-sm text-slate">No messages yet.</p>}
            <button className="btn btn-outline btn-sm w-full mt-3" onClick={() => setTab('messages')}><MessageSquare className="h-4 w-4" />Message {st.name.split(' ')[0]}</button>
          </section>

          <section className="card p-5">
            <h2 className="font-sans font-semibold">Documents</h2>
            <div className="mt-2 flex items-baseline justify-between"><p className="text-sm text-slate">Required items received</p><p className="font-semibold num">{docProgress(c)}%</p></div>
            <div className="mt-1.5 h-2 rounded-full bg-mist overflow-hidden"><div className="h-full rounded-full bg-wine" style={{ width: `${docProgress(c)}%` }} /></div>
            {miss.length > 0 ? <p className="mt-3 text-sm"><b className="text-bad">{miss.length} missing:</b> {miss.slice(0, 3).map((d) => d.name).join(', ')}{miss.length > 3 ? '…' : ''}</p> : <p className="mt-3 text-sm text-sage font-medium">Everything required is in. Thank you.</p>}
            <Link to="/vault" className="btn btn-wine btn-sm w-full mt-3"><FolderUp className="h-4 w-4" />Open document vault</Link>
          </section>
        </div>
      </div>}

      {tab === 'messages' && <section className="card p-5 mt-5 max-w-3xl"><h2 className="font-sans font-semibold mb-3">Messages with {st.name}</h2><Thread client={c} as="client" /><p className="mt-2 text-xs text-slate">Messages go to your accountant. Please don’t send full account or ID numbers here.</p></section>}
      {tab === 'settings' && <Settings c={c} />}
    </div>
  )
}

function EngagementLetter({ c }) {
  const s = useTF()
  const st = staffById(c.staffId)
  const signed = c.engagement.status === 'Signed'
  return (
    <section id="letter" className="card p-5 scroll-mt-36">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans font-semibold flex items-center gap-2"><FileSignature className="h-5 w-5 text-wine" />Engagement letter</h2>
        <Badge tone={signed ? 'green' : c.engagement.status === 'Pending Signature' ? 'amber' : 'grey'}>{c.engagement.status}</Badge>
      </div>
      <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-line bg-page p-4 text-sm leading-relaxed">
        <p className="text-xs font-semibold uppercase tracking-wider text-wine">Sample engagement letter · concept demonstration</p>
        <p className="mt-2">Dear {c.name},</p>
        <p className="mt-2">Thank you for choosing {FIRM.name}. This letter describes the services we will provide for tax year {TAX_YEAR}: {c.services.map((x) => ({ CPA: 'tax return preparation', Bookkeeping: 'monthly bookkeeping', Payroll: 'payroll processing', Audit: 'audit support' }[x])).join(', ')}.</p>
        <p className="mt-2">You agree to provide complete and accurate information and documents by the due date shown in your portal. We will rely on the information you provide and will let you know if anything is missing.</p>
        <p className="mt-2">Fees are billed as agreed in your proposal. {st.name} will be your main contact.</p>
        <p className="mt-2">This sample text is for demonstration only and is not a real agreement.</p>
      </div>
      {c.engagement.status === 'Not sent' ? <p className="mt-3 text-sm text-slate">Your letter will appear here once your accountant sends it.</p> : (
        <label className={clsx('mt-4 flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer', signed ? 'border-sage/40 bg-sage/8' : 'border-wine/30 bg-wine-light/40')}>
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--color-wine)]" checked={signed} onChange={(e) => { s.signEngagement(c.id, e.target.checked); s.toast(e.target.checked ? 'Engagement letter signed (demo acknowledgment)' : 'Acknowledgment withdrawn', e.target.checked ? 'ok' : 'warn') }} />
          <span className="text-[15px]"><b>I have read and accept this engagement letter</b> <span className="text-slate">(demo acknowledgment)</span>{signed && <span className="block text-sm text-sage">Signed {fmtDateTime(c.engagement.signedAt)}</span>}</span>
        </label>
      )}
    </section>
  )
}

function Settings({ c }) {
  const s = useTF()
  const log = s.notifications.filter((n) => n.clientId === c.id).slice(0, 8)
  return (
    <div className="pt-5 grid lg:grid-cols-2 gap-5 items-start">
      <section className="card p-5">
        <h2 className="font-sans font-semibold">Reminders and updates</h2>
        <p className="mt-1 text-sm text-slate">Notices in this portal always stay on. Choose whether we may also email or text you.</p>
        <div className="mt-4 space-y-3">
          <label className="flex items-center justify-between gap-3"><span><span className="block font-medium">Email reminders</span><span className="text-sm text-slate">{c.email}</span></span><input type="checkbox" className="h-5 w-5 accent-[var(--color-wine)]" checked={!!c.consent.email} disabled={c.optedOut} onChange={(e) => s.setConsent(c.id, 'email', e.target.checked)} /></label>
          <label className="flex items-center justify-between gap-3"><span><span className="block font-medium">Text reminders</span><span className="text-sm text-slate">{c.phone || 'No mobile on file'}</span></span><input type="checkbox" className="h-5 w-5 accent-[var(--color-wine)]" checked={!!c.consent.sms} disabled={!c.phone || c.optedOut} onChange={(e) => s.setConsent(c.id, 'sms', e.target.checked)} /></label>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <span><span className="block font-medium">Stop all email and text reminders</span><span className="text-sm text-slate">Same as replying STOP or unsubscribing. Takes effect immediately.</span></span>
            <button role="switch" aria-checked={c.optedOut} aria-label="Stop all email and text reminders" onClick={() => { s.setOptOut(c.id, !c.optedOut); s.toast(c.optedOut ? 'Email and text reminders turned back on' : 'Opted out. Future reminders appear in the portal only.', c.optedOut ? 'ok' : 'warn') }} className={clsx('relative h-6 w-11 shrink-0 rounded-full transition-colors', c.optedOut ? 'bg-bad' : 'bg-line')}><span className={clsx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', c.optedOut ? 'left-[22px]' : 'left-0.5')} /></button>
          </div>
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-sans font-semibold flex items-center gap-2"><Bell className="h-4 w-4" />Notices sent to you</h2>
        {log.length ? <ul className="mt-3 divide-y divide-line">{log.map((n) => <li key={n.id} className="py-2.5 flex items-start justify-between gap-3 text-sm"><span className="min-w-0"><span className="block font-medium">{n.kind} · {n.channel}</span><span className="block text-slate truncate">{n.subject || n.body}</span></span><span className="text-right shrink-0"><Badge tone={/Sent|Delivered/.test(n.status) ? 'green' : 'grey'}>{n.status.split(':')[0]}</Badge><span className="block text-xs text-slate mt-0.5">{fmtDate(n.at)}</span></span></li>)}</ul> : <p className="mt-2 text-sm text-slate">Nothing yet.</p>}
      </section>
    </div>
  )
}
