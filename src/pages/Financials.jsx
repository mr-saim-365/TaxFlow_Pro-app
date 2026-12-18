import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, TrendingDown, Wallet, ClipboardCheck, Receipt, Table2, BarChart3, CalendarClock, Building2, Store } from 'lucide-react'
import clsx from 'clsx'
import { useTF } from '../store'
import { financials, filingCalendar } from '../data/seed'
import { Stat, Badge, ServiceTag } from '../components/ui'
import Select from '../components/Select'
import { usd, fmtDate } from '../lib/format'
import { useScopedTF } from '../scope'
import { useViewer } from '../auth'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const REV = '#8b5a2b', EXP = '#c9974f'
const FIN = financials()

function Bars({ rows }) {
  const [hov, setHov] = useState(null)
  const W = 680, H = 250, P = { l: 48, r: 8, t: 12, b: 28 }
  const max = Math.max(...rows.flatMap((r) => [r.revenue, r.expenses]))
  const step = Math.pow(10, Math.floor(Math.log10(max))) / 2
  const top = Math.ceil(max / step) * step
  const y = (v) => P.t + (H - P.t - P.b) * (1 - v / top)
  const gw = (W - P.l - P.r) / rows.length, bw = Math.min(18, gw * 0.32)
  const bar = (x, v, fill) => { const h = H - P.b - y(v); return <path d={`M${x},${H - P.b} v${-(h - 3)} q0,-3 3,-3 h${bw - 6} q3,0 3,3 v${h - 3} z`} fill={fill} /> }
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Revenue and expenses by month">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1={P.l} x2={W - P.r} y1={y(top * f)} y2={y(top * f)} stroke="#e8ded1" /><text x={P.l - 6} y={y(top * f) + 4} textAnchor="end" fontSize="11" fill="#7a6758">{usd(top * f, true).replace('$0', '0')}</text></g>)}
        {rows.map((r, i) => { const cx = P.l + i * gw + gw / 2; return (
          <g key={r.m} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} opacity={hov == null || hov === i ? 1 : 0.55}>
            <rect x={P.l + i * gw} y={P.t} width={gw} height={H - P.t - P.b} fill="transparent" />
            {bar(cx - bw - 1, r.revenue, REV)}{bar(cx + 1, r.expenses, EXP)}
            <text x={cx} y={H - 9} textAnchor="middle" fontSize="11" fill="#7a6758">{MONTHS[r.m]}</text>
          </g>) })}
      </svg>
      {hov != null && <div className="pointer-events-none absolute top-0 rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-float whitespace-nowrap" style={{ left: `${((P.l + hov * gw + gw / 2) / W) * 100}%`, transform: 'translateX(-50%)' }}><b>{MONTHS[rows[hov].m]}</b><br />Revenue {usd(rows[hov].revenue)}<br />Expenses {usd(rows[hov].expenses)}<br />Net {usd(rows[hov].revenue - rows[hov].expenses)}</div>}
    </div>
  )
}

function CashLine({ rows }) {
  const [hov, setHov] = useState(null)
  const W = 680, H = 200, P = { l: 48, r: 12, t: 14, b: 26 }
  let run = 0
  const pts = rows.map((r) => { run += r.revenue - r.expenses; return { m: r.m, net: r.revenue - r.expenses, cum: run } })
  const lo = Math.min(0, ...pts.map((p) => p.cum)), hi = Math.max(...pts.map((p) => p.cum))
  const y = (v) => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo || 1))
  const x = (i) => P.l + (pts.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (pts.length - 1))
  return (
    <div className="relative" onMouseLeave={() => setHov(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Cumulative net cash flow">
        {[0, 0.5, 1].map((f) => { const v = lo + (hi - lo) * f; return <g key={f}><line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="#e8ded1" /><text x={P.l - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#7a6758">{usd(v, true)}</text></g> })}
        <path d={`M${pts.map((p, i) => `${x(i)},${y(p.cum)}`).join(' L')}`} fill="none" stroke={REV} strokeWidth="2" strokeLinejoin="round" />
        {pts.map((p, i) => <g key={p.m} onMouseEnter={() => setHov(i)}><rect x={x(i) - 20} y={P.t} width={40} height={H - P.t - P.b} fill="transparent" /><circle cx={x(i)} cy={y(p.cum)} r={hov === i ? 5 : 3.5} fill={REV} stroke="#fff" strokeWidth="2" /><text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#7a6758">{MONTHS[p.m]}</text></g>)}
        {hov != null && <line x1={x(hov)} x2={x(hov)} y1={P.t} y2={H - P.b} stroke="#2b1d14" strokeOpacity=".25" strokeDasharray="3 3" />}
      </svg>
      {hov != null && <div className="pointer-events-none absolute top-0 rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-float whitespace-nowrap" style={{ left: `${(x(hov) / W) * 100}%`, transform: 'translateX(-50%)' }}><b>{MONTHS[pts[hov].m]}</b> · net {usd(pts[hov].net)}<br />Year to date {usd(pts[hov].cum)}</div>}
    </div>
  )
}

export default function Financials() {
  const s = useScopedTF()
  const { all } = useViewer()
  const [who, setWho] = useState('firm')
  const [fy, setFy] = useState(2026)
  const [q, setQ] = useState(0)
  const [table, setTable] = useState(false)
  const rows = FIN[`${who}-${fy}`].filter((r) => !q || Math.floor(r.m / 3) + 1 === q)
  const prev = FIN[`${who}-${fy - 1}`]?.filter((r) => !q || Math.floor(r.m / 3) + 1 === q)
  const sum = (a, k) => a.reduce((x, r) => x + r[k], 0)
  const rev = sum(rows, 'revenue'), exp = sum(rows, 'expenses'), net = rev - exp
  const prevRev = prev ? sum(prev, 'revenue') : null
  const m = useMemo(() => {
    const tax = s.clients.filter((c) => c.services.includes('CPA') && !['Lead', 'Proposal Sent'].includes(c.stage))
    const filed = tax.filter((c) => c.stage === 'Filed').length
    const inProg = tax.filter((c) => c.stage === 'In Progress').length
    const pending = s.invoices.filter((i) => i.status !== 'Paid')
    const recurring = s.invoices.filter((i) => i.kind === 'Monthly recurring')
    const monthlyRecurring = [...new Set(recurring.map((i) => i.clientId))].reduce((a, id) => a + (recurring.find((i) => i.clientId === id)?.amount || 0), 0)
    return { tax, filed, inProg, pct: tax.length ? Math.round((filed / tax.length) * 100) : 0, pending, pendingTotal: pending.reduce((a, i) => a + i.amount, 0), overdue: pending.filter((i) => i.status === 'Overdue'), monthlyRecurring }
  }, [s.clients, s.invoices])
  const cal = filingCalendar().slice(0, 7)
  const now = Date.now()
  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl"><p className="eyebrow mb-1.5">Module 4B.5 · Financial dashboard</p><h1 className="text-3xl font-semibold">{all ? 'Financial snapshot' : 'My clients: billing and filings'}</h1><p className="mt-1.5 text-slate text-[15px]">{all ? 'Sample reporting figures for the firm, or for a sample business client. Tax preparation progress and invoices come live from the CRM.' : 'Billing and filing progress for the clients you look after. Firm revenue and expenses are visible to the firm administrator only.'}</p></div>
        {all && <div className="flex flex-wrap gap-2">
          <Select size="md" menuWidth={280} value={who} onChange={setWho} ariaLabel="Whose figures" options={[{ value: 'firm', label: 'Harborline firm practice', hint: 'Firm revenue, expenses and filings', icon: <Building2 className="h-4 w-4 text-wine" /> }, { value: 'client', label: 'Client: Blue Agave Taqueria LLC', hint: 'Sample client books', icon: <Store className="h-4 w-4 text-wine" /> }]} />
          <Select size="md" menuWidth={150} value={fy} onChange={setFy} ariaLabel="Fiscal year" options={[{ value: 2026, label: 'FY 2026' }, { value: 2025, label: 'FY 2025' }]} />
          <div className="flex rounded-lg border border-line bg-paper p-0.5" role="group" aria-label="Quarter">{[0, 1, 2, 3, 4].map((x) => <button key={x} onClick={() => setQ(x)} aria-pressed={q === x} className={clsx('h-9 px-3 rounded-md text-sm font-medium', q === x ? 'bg-ink text-white' : 'text-slate')}>{x ? `Q${x}` : 'Year'}</button>)}</div>
        </div>}
      </div>
      <div className={clsx('grid grid-cols-2 gap-3 mb-5', all ? 'lg:grid-cols-5' : 'lg:grid-cols-2')}>
        {all && <><Stat label="Revenue" value={usd(rev, true)} icon={TrendingUp} sub={prevRev ? `${rev >= prevRev ? '+' : ''}${Math.round(((rev - prevRev) / prevRev) * 100)}% vs FY ${fy - 1}` : `FY ${fy}${q ? ` Q${q}` : ''}`} />
        <Stat label="Expenses" value={usd(exp, true)} icon={TrendingDown} sub={`${Math.round((exp / rev) * 100)}% of revenue`} />
        <Stat label="Net cash flow" value={usd(net, true)} icon={Wallet} tone={net >= 0 ? 'ok' : undefined} sub={`Margin ${Math.round((net / rev) * 100)}%`} />
        </>}
        <Stat label="Tax preparation complete" value={`${m.pct}%`} icon={ClipboardCheck} tone="wine" sub={`${m.filed} filed · ${m.inProg} in progress · ${m.tax.length} engaged`} />
        <Stat label="Pending invoices" value={usd(m.pendingTotal, true)} icon={Receipt} sub={`${m.pending.length} open · ${m.overdue.length} overdue · ${usd(m.monthlyRecurring, true)}/mo recurring`} />
      </div>
      {all && <div className="grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 mb-4">
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-sans font-semibold">Revenue vs expenses by month</h2><div className="flex items-center gap-4 text-sm"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: REV }} />Revenue</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: EXP }} />Expenses</span><button className="btn btn-ghost btn-sm" onClick={() => setTable(!table)} aria-pressed={table}>{table ? <BarChart3 className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}{table ? 'Chart' : 'Table'}</button></div></div>
          <div className="mt-3">{table ? <table className="w-full text-sm"><thead className="text-left text-xs text-slate"><tr><th className="py-1.5">Month</th><th>Revenue</th><th>Expenses</th><th>Net</th></tr></thead><tbody className="divide-y divide-line num">{rows.map((r) => <tr key={r.m}><td className="py-1.5">{MONTHS[r.m]} {fy}</td><td>{usd(r.revenue)}</td><td>{usd(r.expenses)}</td><td className={r.revenue - r.expenses < 0 ? 'text-bad' : ''}>{usd(r.revenue - r.expenses)}</td></tr>)}</tbody></table> : <Bars rows={rows} />}</div>
        </section>
        <section className="card p-5">
          <h2 className="font-sans font-semibold">Cash flow trend</h2>
          <p className="text-sm text-slate">Cumulative net cash flow, FY {fy}{q ? ` Q${q}` : ''}</p>
          <div className="mt-2"><CashLine rows={rows} /></div>
          <p className="mt-2 text-sm">{net >= 0 ? 'Positive' : 'Negative'} net cash flow of <b>{usd(net)}</b> over the period{rows.length > 1 ? `, with the strongest month in ${MONTHS[rows.reduce((a, r) => (r.revenue - r.expenses > a.revenue - a.expenses ? r : a)).m]}` : ''}.</p>
        </section>
      </div>}
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-5">
          <h2 className="font-sans font-semibold flex items-center gap-2"><CalendarClock className="h-4 w-4 text-wine" />Upcoming statutory filing dates</h2>
          <ul className="mt-3 divide-y divide-line">{cal.map((d) => { const days = Math.ceil((new Date(d.date) - now) / 864e5); const n = s.clients.filter((c) => c.services.includes(d.service) && c.stage !== 'Lead').length; return (
            <li key={d.id} className="flex items-center gap-3 py-2.5">
              <div className="w-14 shrink-0 rounded-lg bg-mist py-1 text-center"><p className="text-[10px] uppercase text-slate">{fmtDate(d.date, { month: 'short' })}</p><p className="font-display font-semibold num leading-tight">{new Date(d.date).getDate()}</p></div>
              <div className="min-w-0 flex-1"><p className="text-sm font-medium leading-tight">{d.label}</p><p className="text-xs text-slate flex items-center gap-1.5"><ServiceTag s={d.service} />{n} clients with this service</p></div>
              <Badge tone={days <= 14 ? 'red' : days <= 45 ? 'amber' : 'grey'}>{days} days</Badge>
            </li>) })}</ul>
          <p className="mt-2 text-[11px] text-slate">Sample filing calendar shown for demonstration. Confirm the dates that apply to each client.</p>
        </section>
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="font-sans font-semibold">Pending invoices</h2><span className="text-sm text-slate num">{usd(m.monthlyRecurring)} monthly recurring billing</span></div>
          <ul className="mt-3 divide-y divide-line max-h-[380px] overflow-y-auto">{[...m.pending].sort((a, b) => a.dueAt.localeCompare(b.dueAt)).map((i) => { const c = s.clients.find((x) => x.id === i.clientId); return (
            <li key={i.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1"><Link to={`/crm?client=${c.id}`} className="font-medium hover:underline">{c.business || c.name}</Link><p className="text-xs text-slate">{i.id} · {i.kind} · due {fmtDate(i.dueAt)}</p></div>
              <span className="num font-semibold">{usd(i.amount)}</span><Badge tone={i.status === 'Overdue' ? 'red' : 'amber'}>{i.status}</Badge>
              <button className="btn btn-outline btn-sm" onClick={() => { s.markInvoicePaid(i.id); s.toast(`${i.id} marked paid`) }}>Mark paid</button>
            </li>) })}</ul>
          {!m.pending.length && <p className="py-6 text-center text-sm text-slate">No open invoices.</p>}
        </section>
      </div>
      <p className="mt-5 text-xs text-slate">All figures are fictional sample data for a concept demonstration and are not financial advice.</p>
    </div>
  )
}
