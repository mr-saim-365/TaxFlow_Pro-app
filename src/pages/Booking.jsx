import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Phone, Video, Building2, CheckCircle2, Download, Clock, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import clsx from 'clsx'
import { useTF } from '../store'
import { MEETING_TYPES, STAFF, SERVICES, FIRM, staffById, meetingType } from '../data/seed'
import { Steps, Portrait, Field, ConsentBoxes, ServiceTag } from '../components/ui'
import { fmtDate, fmtTime, fmtDateTime } from '../lib/format'

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00']
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const held = (aid, key, t) => { let h = 2166136261; for (const c of `${aid}|${key}|${t}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) % 3 === 0 }
export const overlaps = (meetings, staffId, start, minutes) => { const a = new Date(start).getTime(), b = a + minutes * 6e4; return meetings.some((m) => m.staffId === staffId && m.status === 'Booked' && new Date(m.start).getTime() < b && new Date(m.start).getTime() + m.minutes * 6e4 > a) }
// Who can take each meeting type
const ELIGIBLE = { onboarding: () => STAFF, review: () => STAFF.filter((x) => x.services.includes('CPA')), advisory: () => STAFF.filter((x) => x.partner || x.services.includes('Bookkeeping')) }

export default function Booking() {
  const s = useTF()
  const [sp] = useSearchParams()
  const client = s.clients.find((c) => c.id === sp.get('client'))
  const [type, setType] = useState(sp.get('type') || '')
  const [staffId, setStaffId] = useState(sp.get('staff') || client?.staffId || '')
  const [step, setStep] = useState(sp.get('type') ? 1 : 0)
  const [page, setPage] = useState(0)
  const [day, setDay] = useState(null)
  const [slot, setSlot] = useState(null)
  const [format, setFormat] = useState('Video')
  const [v, setV] = useState({ name: '', business: '', email: '', phone: '', note: '', services: ['CPA'], consent: { email: true, sms: false } })
  const [err, setErr] = useState({})
  const [done, setDone] = useState(null)
  const mt = meetingType(type)
  const pool = type ? ELIGIBLE[type]() : []
  const days = useMemo(() => { const out = []; const d = new Date(); d.setHours(12, 0, 0, 0); while (out.length < 15) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)) } return out }, [])
  const slotsFor = (key) => TIMES.map((t) => { const start = new Date(`${key}T${t}:00`).toISOString(); const free = !!staffId && mt && !held(staffId, key, t) && !overlaps(s.meetings, staffId, start, mt.minutes) && !(t === '16:00' && mt.minutes > 45); return { t, start, free } })
  const STEPS = ['Meeting type', 'Accountant', 'Date and time', 'Your details', 'Confirmed']

  const next = () => {
    const e = {}
    if (step === 0 && !type) e.type = 'Choose a meeting type.'
    if (step === 1 && !staffId) e.staff = 'Choose who you would like to meet.'
    if (step === 2 && !slot) e.slot = 'Choose a time.'
    if (step === 3 && !client) {
      if (v.name.trim().split(/\s+/).length < 2) e.name = 'Enter your first and last name.'
      if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
      if (!v.services.length) e.services = 'Choose at least one service.'
    }
    setErr(e); if (Object.keys(e).length) return
    if (step < 3) return setStep(step + 1)
    const r = s.book({ type, staffId, start: slot.start, format, clientId: client?.id, contact: client ? { note: v.note } : { name: v.name.trim(), business: v.business.trim(), email: v.email.trim(), phone: v.phone.trim(), note: v.note.trim(), services: v.services, consent: { email: v.consent.email, sms: v.consent.sms && !!v.phone.trim() } } })
    if (r.error) { setErr({ slot: r.error }); setSlot(null); setStep(2); return }
    setDone(r); setStep(4)
  }
  if (done) return <Confirmation r={done} again={() => { setDone(null); setStep(0); setSlot(null); setDay(null) }} />
  return (
    <div className="animate-rise max-w-4xl mx-auto">
      <p className="eyebrow mb-1.5">Module 4B.4 · Appointment booking</p>
      <h1 className="text-3xl font-semibold">Book a meeting</h1>
      <p className="mt-1.5 text-slate text-[15px]">{client ? `Booking as ${client.business || client.name}. It appears in your client portal and your accountant’s schedule.` : 'New to the firm? Choose an onboarding call: it doubles as our free discovery call.'}</p>
      <div className="card mt-6 p-5 sm:p-7">
        <Steps steps={STEPS} current={step} />
        <p className="mt-4 text-sm text-slate">Step {step + 1} of 4: <span className="font-semibold text-ink">{STEPS[step]}</span></p>
        <div key={step} className="mt-5 animate-rise">
          {step === 0 && <fieldset><legend className="font-semibold mb-3">What kind of meeting?</legend>
            <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Meeting type">{MEETING_TYPES.map((m) => <button key={m.id} type="button" role="radio" aria-checked={type === m.id} onClick={() => { setType(m.id); setSlot(null); if (staffId && !ELIGIBLE[m.id]().some((x) => x.id === staffId)) setStaffId('') }} className={clsx('rounded-xl border p-4 text-left', type === m.id ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}><span className="flex items-center justify-between gap-2"><span className="font-semibold">{m.name}</span><span className={clsx('inline-flex items-center gap-1 text-xs font-semibold', type === m.id ? 'text-rose' : 'text-wine')}><Clock className="h-3.5 w-3.5" />{m.minutes} min</span></span><span className={clsx('block mt-1.5 text-sm', type === m.id ? 'text-white/75' : 'text-slate')}>{m.blurb}</span></button>)}</div>
            {err.type && <p className="mt-2 text-sm text-bad" role="alert">{err.type}</p>}</fieldset>}
          {step === 1 && <fieldset><legend className="font-semibold mb-3">Who would you like to meet? <span className="font-normal text-slate">({mt.name}, {mt.minutes} minutes)</span></legend>
            <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Accountant">{pool.map((a) => <button key={a.id} type="button" role="radio" aria-checked={staffId === a.id} onClick={() => { setStaffId(a.id); setSlot(null) }} className={clsx('flex items-center gap-3 rounded-xl border p-3 text-left', staffId === a.id ? 'border-ink ring-2 ring-ink/10 bg-paper' : 'border-line bg-paper hover:border-ink/40')}><Portrait a={a} className="h-12 w-12 shrink-0" /><span className="min-w-0"><span className="block font-semibold">{a.name}{client?.staffId === a.id && <span className="ml-1.5 text-xs font-medium text-wine">Your accountant</span>}</span><span className="block text-sm text-slate">{a.title}</span><span className="mt-1 flex flex-wrap gap-1">{a.services.map((x) => <ServiceTag key={x} s={x} />)}</span></span></button>)}</div>
            {err.staff && <p className="mt-2 text-sm text-bad" role="alert">{err.staff}</p>}</fieldset>}
          {step === 2 && <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2"><p className="font-semibold">Choose a day</p><div className="flex gap-1"><button className="btn btn-outline btn-sm px-2" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Earlier days"><ChevronLeft className="h-4 w-4" /></button><button className="btn btn-outline btn-sm px-2" disabled={page === 2} onClick={() => setPage(page + 1)} aria-label="Later days"><ChevronRight className="h-4 w-4" /></button></div></div>
              <div className="grid grid-cols-5 gap-2">{days.slice(page * 5, page * 5 + 5).map((d) => { const k = dayKey(d); const n = slotsFor(k).filter((x) => x.free).length; return <button key={k} disabled={!n} onClick={() => { setDay(k); setSlot(null) }} aria-pressed={day === k} className={clsx('rounded-xl border py-2.5 text-center', day === k ? 'border-ink bg-ink text-white' : n ? 'border-line bg-paper hover:border-ink/40' : 'border-transparent bg-mist/60 text-slate/50')}><span className="block text-xs">{fmtDate(d, { weekday: 'short' })}</span><span className="block font-display text-xl font-semibold num">{d.getDate()}</span><span className={clsx('block text-[11px]', day === k ? 'text-white/70' : 'text-slate')}>{n ? `${n} free` : 'Full'}</span></button> })}</div>
            </div>
            {day && <div><p className="font-semibold mb-2">{fmtDate(`${day}T12:00:00`, { weekday: 'long', month: 'long', day: 'numeric' })} <span className="font-normal text-slate">· {mt.minutes}-minute meeting</span></p>
              <ul className="grid grid-cols-3 sm:grid-cols-7 gap-2" aria-label="Available times">{slotsFor(day).map((x) => <li key={x.t}><button disabled={!x.free} onClick={() => setSlot(x)} aria-pressed={slot?.start === x.start} className={clsx('w-full h-10 rounded-lg border text-sm font-medium num', slot?.start === x.start ? 'bg-wine border-wine text-white' : x.free ? 'bg-paper border-line hover:border-ink' : 'bg-mist/60 border-transparent text-slate/45 line-through')}>{fmtTime(x.start)}</button></li>)}</ul></div>}
            <fieldset><legend className="font-semibold mb-2">Format</legend><div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Meeting format">{[['Phone', Phone], ['Video', Video], ['In office', Building2]].map(([f, I]) => <button key={f} role="radio" aria-checked={format === f} onClick={() => setFormat(f)} className={clsx('flex items-center justify-center gap-2 rounded-xl border h-12 font-medium', format === f ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}><I className="h-4 w-4" />{f}</button>)}</div></fieldset>
            {err.slot && <p className="text-sm text-bad" role="alert">{err.slot}</p>}
          </div>}
          {step === 3 && <div className="space-y-4">
            <div className="rounded-xl bg-mist/70 p-3.5 text-sm"><b>{mt.name}</b> · {mt.minutes} min · {fmtDateTime(slot.start)} · {staffById(staffId).name} · {format}</div>
            {client ? <p className="text-[15px]">Booking for <b>{client.business || client.name}</b> ({client.email}). Confirmation follows your notification settings.</p> : <>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full name" id="bk-name" error={err.name}><input id="bk-name" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" /></Field>
                <Field label="Business name (optional)" id="bk-biz"><input id="bk-biz" className="field" value={v.business} onChange={(e) => setV({ ...v, business: e.target.value })} /></Field>
                <Field label="Email" id="bk-email" error={err.email}><input id="bk-email" type="email" className="field" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" /></Field>
                <Field label="Mobile (optional)" id="bk-phone"><input id="bk-phone" type="tel" className="field" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} autoComplete="tel" /></Field>
              </div>
              <fieldset><legend className="label">Services you’re interested in</legend><div className="flex flex-wrap gap-2">{SERVICES.map((x) => { const on = v.services.includes(x.id); return <button key={x.id} type="button" aria-pressed={on} onClick={() => setV({ ...v, services: on ? v.services.filter((y) => y !== x.id) : [...v.services, x.id] })} className={clsx('rounded-lg border px-3.5 h-10 text-sm font-medium', on ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}>{x.name}</button> })}</div>{err.services && <p className="mt-1 text-sm text-bad" role="alert">{err.services}</p>}</fieldset>
              <ConsentBoxes email={v.consent.email} sms={v.consent.sms} hasPhone={!!v.phone.trim()} onChange={(x) => setV({ ...v, consent: x })} />
            </>}
            <Field label="Anything to prepare? (optional)" id="bk-note"><textarea id="bk-note" rows={2} className="field" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} placeholder="For example: I started a side business this year" /></Field>
          </div>}
        </div>
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
          <button className="btn btn-ghost" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Back</button>
          <button className={clsx('btn', step === 3 ? 'btn-wine' : 'btn-primary')} onClick={next}>{step === 3 ? 'Confirm booking' : 'Continue'}<ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  )
}

function ics(m, c) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TaxFlow Pro demo//EN', 'BEGIN:VEVENT', `UID:${m.id}@harborline.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(m.start)}`, `DTEND:${f(new Date(new Date(m.start).getTime() + m.minutes * 6e4))}`, `SUMMARY:${meetingType(m.type).name} with ${staffById(m.staffId).name} (sample)`, `DESCRIPTION:Concept demonstration booking for ${c.name}.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = `${m.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function Confirmation({ r, again }) {
  const s = useTF()
  const m = s.meetings.find((x) => x.id === r.meeting.id)
  const c = s.clients.find((x) => x.id === m.clientId)
  const sent = s.notifications.filter((n) => n.clientId === c.id && n.kind === 'Meeting confirmed' && n.at === m.createdAt)
  return (
    <div className="animate-rise max-w-2xl mx-auto">
      <div className="card overflow-hidden">
        <div className="bg-bar text-white px-6 py-6 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/15"><CheckCircle2 className="h-7 w-7" /></span><h1 className="mt-3 text-2xl font-semibold">You’re booked</h1><p className="mt-1 text-white/70">Confirmation {m.id}</p></div>
        <dl className="divide-y divide-line px-6">{[['Meeting', `${meetingType(m.type).name} (${m.minutes} minutes)`], ['With', `${staffById(m.staffId).name}, ${staffById(m.staffId).title}`], ['When', fmtDateTime(m.start)], ['Format', m.format === 'In office' ? `In office, ${FIRM.address}` : m.format], ['For', c.business ? `${c.business} (${c.name})` : c.name], ['Confirmation', sent.filter((n) => n.status === 'Sent' || n.status.startsWith('Delivered')).map((n) => n.channel).join(', ') || 'Portal notice']].map(([k, val]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-sm text-slate">{k}</dt><dd className="text-right font-medium text-[15px]">{val}</dd></div>)}</dl>
        <div className="border-t border-line bg-mist/50 px-6 py-5 flex flex-wrap gap-2">
          {c.stage !== 'Lead' && <Link to="/portal" onClick={() => s.setPortalClient(c.id)} className="btn btn-wine"><LayoutGrid className="h-4 w-4" />Open client portal</Link>}
          <button className="btn btn-outline" onClick={() => ics(m, c)}><Download className="h-4 w-4" />Add to calendar</button>
          <Link to={`/crm?client=${c.id}`} className="btn btn-ghost">See it in the CRM</Link>
          <button className="btn btn-ghost" onClick={again}>Book another</button>
        </div>
      </div>
      {c.stage === 'Lead' && <p className="mt-4 text-center text-sm text-slate">You’re now a new lead in the firm’s CRM. Your accountant will send your engagement letter after the call.</p>}
    </div>
  )
}
