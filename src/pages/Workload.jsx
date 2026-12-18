import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, CalendarClock, Users, Briefcase } from 'lucide-react'
import clsx from 'clsx'
import { useTF, staffStats } from '../store'
import { STAFF, staffById } from '../data/seed'
import { Badge, CAP_TONE, Portrait, ServiceTag, Stat, Empty } from '../components/ui'
import Select from '../components/Select'
import { fmtDate } from '../lib/format'
import { useScopedTF } from '../scope'
import { useViewer } from '../auth'

const D = 864e5

export default function Workload() {
  const s = useScopedTF()
  const { all, me } = useViewer()
  const TEAM = all ? STAFF : STAFF.filter((x) => x.id === me)
  const [who, setWho] = useState('')
  const [due, setDue] = useState('open')
  const now = Date.now()
  const stats = useMemo(() => Object.fromEntries(TEAM.map((x) => [x.id, staffStats(s, x.id, now)])), [s.tasks, s.clients, TEAM]) // eslint-disable-line
  const tasks = s.tasks.filter((t) => (!who || t.staffId === who) && (due === 'done' ? t.status === 'Done' : t.status === 'Open') && (due !== 'week' || (new Date(t.due).getTime() >= now && new Date(t.due).getTime() < now + 7 * D)) && (due !== 'overdue' || new Date(t.due).getTime() < now)).sort((a, b) => (due === 'done' ? b.doneAt.localeCompare(a.doneAt) : a.due.localeCompare(b.due)))
  const totals = TEAM.reduce((a, x) => ({ open: a.open + stats[x.id].open.length, week: a.week + stats[x.id].dueWeek, overdue: a.overdue + stats[x.id].overdue, over: a.over + (stats[x.id].capacity === 'Overloaded' ? 1 : 0) }), { open: 0, week: 0, overdue: 0, over: 0 })
  return (
    <div className="animate-rise">
      <div className="mb-5 max-w-3xl"><p className="eyebrow mb-1.5">Module 4B.7 · Team workload</p><h1 className="text-3xl font-semibold">{all ? 'Team capacity' : 'My workload'}</h1><p className="mt-1.5 text-slate text-[15px]">Who is working on what, how close each person is to capacity, and what is due. Reassigning or completing work updates every count at once.</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Open tasks" value={totals.open} icon={Briefcase} />
        <Stat label="Due this week" value={totals.week} icon={CalendarClock} />
        <Stat label="Overdue" value={totals.overdue} icon={AlertTriangle} tone={totals.overdue ? 'wine' : undefined} />
        {all ? <Stat label="Overloaded staff" value={totals.over} icon={Users} sub="Active clients above capacity" /> : <Stat label="Your capacity" value={stats[me]?.capacity || "Normal"} icon={Users} sub={`${stats[me]?.active ?? 0} active clients of ${TEAM[0]?.capacity ?? 0} planned`} />}
      </div>

      <section className="card overflow-x-auto mb-5">
        <table className="w-full text-sm min-w-[880px]">
          <thead className="bg-mist/60 text-left text-xs uppercase tracking-wide text-slate"><tr>{['Team member', 'Active clients', 'Capacity', 'Returns in progress', 'Completed', 'Due this week', 'Overdue'].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{TEAM.map((x) => { const st = stats[x.id]; return (
            <tr key={x.id} className={clsx('cursor-pointer hover:bg-mist/40', who === x.id && 'bg-wine-light/40')} onClick={() => setWho(who === x.id ? '' : x.id)}>
              <td className="px-4 py-3"><span className="flex items-center gap-3"><Portrait a={x} className="h-9 w-9" /><span><span className="block font-semibold">{x.name}</span><span className="text-xs text-slate">{x.title}</span></span></span></td>
              <td className="px-4 py-3 num"><b>{st.active}</b> <span className="text-slate">/ {x.capacity}</span></td>
              <td className="px-4 py-3 w-[220px]"><div className="flex items-center gap-2"><div className="h-2.5 flex-1 rounded-full bg-mist overflow-hidden" title={`${Math.round(st.ratio * 100)}% of capacity`}><div className={clsx('h-full rounded-full transition-all duration-500', st.capacity === 'Overloaded' ? 'bg-bad' : st.capacity === 'Near Capacity' ? 'bg-warn' : 'bg-sage')} style={{ width: `${Math.min(100, st.ratio * 100)}%` }} /></div><Badge tone={CAP_TONE[st.capacity]}>{st.capacity}</Badge></div></td>
              <td className="px-4 py-3 num">{st.returns}</td>
              <td className="px-4 py-3 num">{st.completed}</td>
              <td className="px-4 py-3 num">{st.dueWeek}</td>
              <td className="px-4 py-3 num">{st.overdue ? <Badge tone="red">{st.overdue} overdue</Badge> : <span className="text-slate">0</span>}</td>
            </tr>) })}</tbody>
        </table>
        <p className="px-4 py-2.5 text-xs text-slate border-t border-line">Capacity: active clients against each person’s planned maximum. Normal below 80%, Near Capacity from 80%, Overloaded above 100%. Click a row to filter the tasks below.</p>
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-4 border-b border-line">
          <h2 className="font-sans font-semibold">{!all ? 'Your tasks' : who ? `${staffById(who).name}’s tasks` : 'All tasks'}</h2>
          <div className="flex flex-wrap gap-2">
            {all && <Select size="sm" menuWidth={250} value={who} onChange={setWho} ariaLabel="Team member" options={[{ value: '', label: 'Everyone' }, ...STAFF.map((x) => ({ value: x.id, label: x.name, hint: x.title, icon: <Portrait a={x} className="h-6 w-6 !rounded-full" /> }))]} />}
            <div className="flex max-w-full overflow-x-auto no-scrollbar rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="Due">{[['open', 'All open'], ['week', 'Due this week'], ['overdue', 'Overdue'], ['done', 'Completed']].map(([k, t]) => <button key={k} onClick={() => setDue(k)} aria-pressed={due === k} className={clsx('h-8 px-2.5 sm:px-3 rounded-md text-sm font-medium whitespace-nowrap shrink-0', due === k ? 'bg-ink text-white' : 'text-slate')}>{t}</button>)}</div>
          </div>
        </div>
        <ul className="divide-y divide-line">{tasks.map((t) => { const c = s.clients.find((x) => x.id === t.clientId); const late = t.status === 'Open' && new Date(t.due).getTime() < now; const days = Math.ceil((new Date(t.due) - now) / D); return (
          <li key={t.id} className={clsx('flex flex-wrap items-center gap-3 px-4 py-3', late && 'bg-bad/[0.04]')}>
            <input type="checkbox" className="h-5 w-5 accent-[var(--color-wine)]" checked={t.status === 'Done'} onChange={(e) => { s.completeTask(t.id, e.target.checked); s.toast(e.target.checked ? `Completed: ${t.title}` : 'Task reopened') }} aria-label={`Mark ${t.title} for ${c.business || c.name} complete`} />
            <div className="min-w-0 flex-1">
              <p className={clsx('font-medium', t.status === 'Done' && 'line-through text-slate')}>{t.title}</p>
              <p className="text-sm text-slate flex flex-wrap items-center gap-1.5"><Link to={`/crm?client=${c.id}`} className="hover:underline text-ink">{c.business || c.name}</Link><ServiceTag s={t.service} />{t.status === 'Done' ? <span>completed {fmtDate(t.doneAt)}</span> : <span className={clsx(late ? 'text-bad font-semibold' : days <= 7 ? 'text-warn font-semibold' : '')}>{late ? `${-days} day${-days === 1 ? '' : 's'} overdue` : `due ${fmtDate(t.due, { weekday: 'short', month: 'short', day: 'numeric' })}`}</span>}</p>
            </div>
            {late && <AlertTriangle className="h-4 w-4 text-bad" aria-label="Overdue" />}
            <label className="flex items-center gap-2 text-sm"><span className="sr-only">Reassign</span><Portrait a={staffById(t.staffId)} className="h-7 w-7 rounded-full" />
              {all ? <Select size="sm" menuWidth={260} value={t.staffId} disabled={t.status === 'Done'} onChange={(v) => { s.reassignTask(t.id, v); s.toast(`Reassigned to ${staffById(v).name}. Counts updated.`) }} ariaLabel={`Reassign ${t.title} for ${c.business || c.name}`} options={STAFF.filter((x) => x.services.includes(t.service) || x.id === t.staffId).map((x) => { const st = staffStats(s, x.id, now); return { value: x.id, label: x.name, hint: `${st.capacity} · ${st.active}/${x.capacity} active`, dot: { Normal: '#3f7a4f', 'Near Capacity': '#a86410', Overloaded: '#a3392f' }[st.capacity] } })} /> : <span className="text-sm text-slate">{t.status === 'Done' ? 'Completed' : 'Assigned to you'}</span>}
            </label>
          </li>) })}</ul>
        {!tasks.length && <div className="p-5"><Empty icon={CheckCircle2} title="Nothing here" text="No tasks match these filters." /></div>}
      </section>
    </div>
  )
}
