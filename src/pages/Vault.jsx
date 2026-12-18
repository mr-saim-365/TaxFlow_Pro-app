import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Folder, FolderOpen, Users, UserRound, CheckCircle2, Plus } from 'lucide-react'
import clsx from 'clsx'
import { useTF, missingDocs, docProgress, isIn } from '../store'
import { CATEGORIES, TAX_YEAR } from '../data/seed'
import { DocBadge, Badge, Empty } from '../components/ui'
import Select from '../components/Select'
const DOTS = { Missing: '#a3392f', Uploaded: '#a86410', Reviewed: '#3f7a4f', Verified: '#3f7a4f', 'Action Required': '#a3392f', 'Not uploaded': '#a99a8c', 'Pending Review': '#a86410', 'Reupload Needed': '#a3392f' }
import { FileLine, DropZone } from '../components/shared'
import { ClientPicker } from './Portal'
import { fmtDate } from '../lib/format'
import { useAuth, clientRef } from '../auth'
import { useScopedTF } from '../scope'

export default function Vault() {
  const s = useScopedTF()
  const mine = clientRef(useAuth((a) => a.user))
  const c = mine ? s.clients.find((x) => x.id === mine) : s.clients.find((x) => x.id === s.vaultClient) || s.clients.find((x) => x.stage !== 'Lead')
  const [cat, setCat] = useState('all')
  const [year, setYear] = useState('all')
  const [modeSel, setMode] = useState(() => (useAuth.getState().user?.role === 'staff' ? 'staff' : 'client'))
  const mode = mine ? 'client' : modeSel
  const [target, setTarget] = useState('')
  const [note, setNote] = useState({})
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  if (!c) return <div className="mx-auto max-w-md py-16 text-center"><h1 className="text-2xl font-semibold">We couldn't find your client file</h1><p className="mt-2 text-slate">It may have been removed when the demo data was reset. Please sign out and sign in again, or contact the firm.</p></div>
  const miss = missingDocs(c)
  const years = [...new Set(c.docs.map((d) => d.year))].sort((a, b) => b - a)
  const list = c.docs.filter((d) => (cat === 'all' || d.cat === cat) && (year === 'all' || d.year === +year))
  const open = c.docs.filter((d) => d.status !== 'Reviewed' && (cat === 'all' || d.cat === cat))
  const tgt = open.find((d) => d.id === target) ? target : open[0]?.id
  const ref = { id: c.id, client: c.business || c.name }
  const up = (docId) => (files) => { const d = c.docs.find((x) => x.id === docId); s.uploadFiles(c.id, docId, files); s.toast(`${files.length === 1 ? files[0].name : `${files.length} files`} added to “${d.name}”`) }
  return (
    <div className="animate-rise">
      {!mine && <ClientPicker value={c.id} onChange={s.setVaultClient} />}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Module 4B.3 · Document vault</p>
          <h1 className="text-3xl font-semibold">{c.business || c.name}: documents</h1>
          <p className="mt-1.5 text-slate text-[15px]">Folders by document type instead of email attachments. Files stay in this browser in the demo.</p>
        </div>
        {!mine && <div className="flex rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="View as">{[['client', UserRound, 'Client view'], ['staff', Users, 'Staff view']].map(([k, I, t]) => <button key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className={clsx('flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium', mode === k ? 'bg-ink text-white' : 'text-slate')}><I className="h-4 w-4" />{t}</button>)}</div>}
      </div>

      <div className={clsx('mb-5 flex flex-wrap items-center gap-4 rounded-2xl border px-5 py-4', miss.length ? 'border-bad/25 bg-bad/5' : 'border-sage/30 bg-sage/8')} role="status">
        {miss.length ? <AlertTriangle className="h-6 w-6 text-bad shrink-0" /> : <CheckCircle2 className="h-6 w-6 text-sage shrink-0" />}
        <div className="flex-1 min-w-[200px]">
          <p className="font-semibold">{miss.length ? `${miss.length} required document${miss.length > 1 ? 's' : ''} missing or need attention` : 'All required documents received'}</p>
          <p className="text-sm text-slate">Due by {fmtDate(c.docsDueBy, { weekday: 'short', month: 'long', day: 'numeric' })} · {docProgress(c)}% of required items received · stage: {c.stage}</p>
        </div>
        <div className="w-full sm:w-56"><div className="h-2.5 rounded-full bg-white/70 overflow-hidden"><div className={clsx('h-full rounded-full', miss.length ? 'bg-wine' : 'bg-sage')} style={{ width: `${docProgress(c)}%` }} /></div></div>
      </div>

      <div className="grid lg:grid-cols-[240px_minmax(0,1fr)_320px] gap-5 items-start">
        <nav className="card p-2 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar" aria-label="Document folders">
          {[{ id: 'all', name: 'All documents' }, ...CATEGORIES].map((k) => { const items = c.docs.filter((d) => k.id === 'all' || d.cat === k.id); const m = items.filter((d) => d.required && !isIn(d)).length; const sel = cat === k.id; const I = sel ? FolderOpen : Folder; return (
            <button key={k.id} onClick={() => setCat(k.id)} aria-current={sel ? 'true' : undefined} className={clsx('shrink-0 flex items-center gap-2.5 rounded-xl px-3 h-11 text-left text-[15px]', sel ? 'bg-ink text-white' : 'hover:bg-mist', !items.length && !sel && 'text-slate/60')}>
              <I className={clsx('h-4.5 w-4.5', sel ? 'text-rose' : 'text-wine')} /><span className="flex-1 whitespace-nowrap">{k.name}</span>
              {m > 0 ? <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold text-white" title={`${m} missing`}>{m}</span> : <span className={clsx('num text-xs', sel ? 'text-white/60' : 'text-slate')}>{items.length}</span>}
            </button>) })}
        </nav>

        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="font-sans font-semibold">{cat === 'all' ? 'All documents' : CATEGORIES.find((k) => k.id === cat).name}</h2>
            <label className="flex items-center gap-2 text-sm"><span className="text-slate">Tax year</span><Select size="sm" menuWidth={150} value={year} onChange={setYear} ariaLabel="Tax year" options={[{ value: 'all', label: 'All years' }, ...years.map((y) => ({ value: y, label: String(y) }))]} /></label>
          </div>
          <ul className="divide-y divide-line">
            {list.map((d) => (
              <li key={d.id} className={clsx('p-4', d.required && d.status === 'Missing' && 'bg-bad/[0.03]')}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0"><p className="font-semibold">{d.name}</p><p className="text-xs text-slate">{CATEGORIES.find((k) => k.id === d.cat).name} · {d.year} · {d.required ? 'Required' : 'Optional'}</p></div>
                  {mode === 'staff' ? <Select size="xs" menuWidth={190} value={d.status} onChange={(v) => { s.setDocStatus(c.id, d.id, v, note[d.id]); s.toast(`${d.name}: ${v}`) }} ariaLabel={`Status of ${d.name}`} options={['Missing', 'Uploaded', 'Reviewed', 'Action Required'].map((x) => ({ value: x, label: x, dot: DOTS[x] }))} /> : <DocBadge s={d.status} />}
                </div>
                {d.note && <p className="mt-2 rounded-lg bg-bad/8 px-3 py-2 text-sm text-bad">{d.note}</p>}
                {d.files.length > 0 && <ul className="mt-2.5 space-y-1.5">{d.files.map((f) => <FileLine key={f.id} f={f} matter={ref} docName={d.name} onRemove={mode === 'client' && d.status !== 'Reviewed' ? () => s.removeFile(c.id, d.id, f.id) : null} />)}</ul>}
                {mode === 'staff' && d.status !== 'Reviewed' && <input className="field mt-2.5 h-9 text-sm" placeholder="Note to the client if action is required (optional)" value={note[d.id] || ''} onChange={(e) => setNote({ ...note, [d.id]: e.target.value })} aria-label={`Note for ${d.name}`} />}
                {mode === 'client' && d.status !== 'Reviewed' && !d.files.length && <div className="mt-2.5"><DropZone compact onFiles={up(d.id)} label={`Drop ${d.name.toLowerCase()} here`} /></div>}
              </li>
            ))}
          </ul>
          {!list.length && <div className="p-5"><Empty icon={Folder} title="Nothing in this folder" text={year !== 'all' ? 'Try another tax year.' : 'Nothing is requested in this folder for this client.'} /></div>}
          {mode === 'client' && cat !== 'all' && <div className="border-t border-line p-4">
            {adding ? <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; const id = s.addDoc(c.id, cat, newName.trim(), TAX_YEAR); setTarget(id); setNewName(''); setAdding(false) }}><input className="field h-9 text-sm" autoFocus placeholder="What is the document?" value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="Document name" /><button className="btn btn-primary btn-sm">Add</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdding(false)}>Cancel</button></form>
              : <button className="inline-flex items-center gap-1.5 text-sm font-medium text-wine hover:underline" onClick={() => setAdding(true)}><Plus className="h-4 w-4" />Add another document to this folder</button>}
          </div>}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-32">
          {mode === 'client' ? (
            <section className="card p-5">
              <h2 className="font-sans font-semibold">Upload</h2>
              {open.length ? <>
                <label className="label mt-3" htmlFor="v-target">This file is for</label>
                <div className="mb-3"><Select id="v-target" full value={tgt} onChange={setTarget} options={open.map((d) => ({ value: d.id, label: `${d.name} (${d.year})`, hint: d.status, dot: DOTS[d.status] }))} /></div>
                <DropZone onFiles={up(tgt)} />
              </> : <p className="mt-2 text-sm text-sage font-medium">Everything in this folder is reviewed.</p>}
            </section>
          ) : (
            <section className="card p-5 text-sm">
              <h2 className="font-sans font-semibold text-base">Staff review</h2>
              <p className="mt-1 text-slate">Set each item to Uploaded, Reviewed or Action Required. Action Required sends the client a notice with your note. When every required item is in, an Onboarding client moves to Docs Collected in the CRM.</p>
              <Link to={`/crm?client=${c.id}`} className="btn btn-outline btn-sm mt-3 w-full">Open in CRM</Link>
            </section>
          )}
          <section className="card p-5 text-sm">
            <p className="font-semibold">Status labels</p>
            <ul className="mt-2 space-y-2">{[['Missing', 'Still needed'], ['Uploaded', 'Received, waiting for review'], ['Reviewed', 'Checked by your accountant'], ['Action Required', 'A new or complete copy is needed']].map(([k, v]) => <li key={k} className="flex items-start gap-2"><DocBadge s={k} /><span className="text-slate">{v}</span></li>)}</ul>
            <p className="mt-3 text-xs text-slate">Accepted: PDF, JPG, PNG, HEIC, DOC, DOCX up to 10 MB. Please don’t upload full account numbers you haven’t been asked for.</p>
          </section>
          <Badge tone="grey">Client {c.id}</Badge>
        </aside>
      </div>
    </div>
  )
}
