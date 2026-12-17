import { Link } from 'react-router-dom'
import { CalendarClock, LayoutGrid, Phone, Mail, MapPin, Clock, ArrowRight, Check, Calculator, BookOpen, Wallet, ClipboardCheck, UserCheck, FileSignature, FolderUp, MessageSquare } from 'lucide-react'
import clsx from 'clsx'
import { FIRM, SERVICES, INDUSTRIES, STAFF } from '../data/seed'
import { Portrait } from '../components/ui'

const wrap = 'mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8'
const ICONS = { CPA: Calculator, Bookkeeping: BookOpen, Payroll: Wallet, Audit: ClipboardCheck }

export default function Website() {
  return (
    <div className="animate-fade">
      <nav className="border-b border-line bg-paper/95 backdrop-blur md:sticky md:top-[100px] z-30" aria-label="Firm website">
        <div className={clsx(wrap, 'flex h-14 items-center gap-4 lg:gap-6')}>
          <a href="#top" className="font-display text-lg font-semibold whitespace-nowrap">{FIRM.short}<span className="text-wine"> CPA</span></a>
          <div className="hidden lg:flex items-center gap-5 text-sm text-slate">{[['#services', 'Services'], ['#industries', 'Industries'], ['#team', 'Partners'], ['#portal', 'Client portal'], ['#contact', 'Contact']].map(([h, t]) => <a key={h} href={h} className="hover:text-ink">{t}</a>)}</div>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/portal" className="btn btn-outline btn-sm hidden sm:inline-flex"><LayoutGrid className="h-4 w-4" />Client portal</Link>
            <Link to="/booking?type=onboarding" className="btn btn-wine btn-sm">Book a discovery call</Link>
          </div>
        </div>
      </nav>

      <section id="top" className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_top_right,#f3e6d3_0%,transparent_55%)]">
        <div className={clsx(wrap, 'grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-10 py-14 sm:py-20 items-center')}>
          <div>
            <p className="eyebrow">CPA firm · {FIRM.city}</p>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.05]">Tax season without the email chase.</h1>
            <p className="mt-5 text-lg text-slate max-w-xl">{FIRM.name} prepares taxes, keeps books, runs payroll and supports audits for individuals and small businesses. One client portal holds your checklist, documents, deadlines and messages.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/booking?type=onboarding" className="btn btn-wine h-12 px-5"><CalendarClock className="h-5 w-5" />Book a free discovery call</Link>
              <Link to="/portal" className="btn btn-outline h-12 px-5"><LayoutGrid className="h-5 w-5" />Open the client portal</Link>
            </div>
            <p className="mt-4 text-sm text-slate">30 minutes, by phone, video or in our office. No obligation.</p>
          </div>
          <PortalPreview />
        </div>
      </section>

      <section id="services" className={clsx(wrap, 'py-16 scroll-mt-40')}>
        <p className="eyebrow">Services</p>
        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">Four ways we help</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((x) => { const I = ICONS[x.id]; return (
            <article key={x.id} className="card p-5 flex flex-col">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-wine-light text-wine"><I className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-semibold">{x.name}</h3>
              <p className="mt-1.5 text-[15px] text-slate">{x.blurb}</p>
              <ul className="mt-4 space-y-1.5 flex-1">{x.points.map((pt) => <li key={pt} className="flex gap-2 text-sm"><Check className="h-4 w-4 text-sage shrink-0 mt-0.5" />{pt}</li>)}</ul>
              <Link to="/booking?type=onboarding" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-wine hover:underline">Talk to us about {x.name.toLowerCase()}<ArrowRight className="h-4 w-4" /></Link>
            </article>) })}
        </div>
      </section>

      <section id="industries" className="border-y border-line bg-paper scroll-mt-40">
        <div className={clsx(wrap, 'py-14 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-8 items-center')}>
          <div><p className="eyebrow">Industries served</p><h2 className="mt-2 text-3xl font-semibold">Who we work with</h2><p className="mt-2 text-slate">Individuals, owner-managed businesses and nonprofits across Central Texas.</p></div>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">{INDUSTRIES.map((x) => <li key={x} className="rounded-xl border border-line bg-page px-3.5 py-3 text-[15px] font-medium">{x}</li>)}</ul>
        </div>
      </section>

      <section id="team" className={clsx(wrap, 'py-16 scroll-mt-40')}>
        <p className="eyebrow">Partners</p>
        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">Meet the partners</h2>
        <p className="mt-2 text-slate">Sample partner profiles with placeholder portraits.</p>
        <div className="mt-8 grid sm:grid-cols-3 gap-5">
          {STAFF.filter((x) => x.partner).map((a) => (
            <article key={a.id} className="card overflow-hidden">
              <Portrait a={a} label className="h-40 rounded-none" />
              <div className="p-5"><h3 className="text-xl font-semibold">{a.name}</h3><p className="text-sm text-slate">{a.title}</p><p className="mt-3 text-[15px]">{a.bio}</p><Link to={`/booking?type=advisory&staff=${a.id}`} className="btn btn-outline btn-sm mt-4">Book with {a.name.split(' ')[0]}</Link></div>
            </article>
          ))}
        </div>
      </section>

      <section id="portal" className="border-y border-line bg-paper scroll-mt-40">
        <div className={clsx(wrap, 'py-16')}>
          <p className="eyebrow">How the client portal works</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold">Onboarding in four clear steps</h2>
          <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[[UserCheck, 'Book a discovery call', 'Tell us what you need. We confirm services, fees and a timeline.', '/booking?type=onboarding'], [FileSignature, 'Sign your engagement letter', 'Review and acknowledge it in the portal. No printing or scanning.', '/portal'], [FolderUp, 'Upload your documents', 'Drop files into labeled folders. The portal shows exactly what is still missing.', '/vault'], [MessageSquare, 'Track progress and deadlines', 'See your checklist, upcoming filing dates and messages from your accountant.', '/portal']].map(([I, t, d, to], i) => (
              <li key={t} className="rounded-2xl border border-line bg-page p-5 flex flex-col">
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-wine-light text-wine"><I className="h-5 w-5" /></span><span className="font-display text-3xl font-semibold text-line">{i + 1}</span></div>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3><p className="mt-1.5 text-[15px] text-slate flex-1">{d}</p>
                <Link to={to} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-wine hover:underline">Open<ArrowRight className="h-4 w-4" /></Link>
              </li>))}
          </ol>
        </div>
      </section>

      <footer id="contact" className="bg-bar text-white scroll-mt-40">
        <div className={clsx(wrap, 'py-14 grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] gap-8')}>
          <div>
            <p className="font-display text-2xl font-semibold">{FIRM.name}</p>
            <p className="mt-2 text-white/70 max-w-sm">Ready when you are. Book a free discovery call or open your client portal.</p>
            <div className="mt-5 flex flex-wrap gap-2"><Link to="/booking?type=onboarding" className="btn btn-sm bg-rose text-ink hover:bg-wine-light">Book a discovery call</Link><Link to="/portal" className="btn btn-sm border border-white/25 text-white hover:bg-white/10">Client portal</Link></div>
          </div>
          <ul className="space-y-2.5 text-[15px]">
            <li className="flex gap-2.5"><MapPin className="h-4 w-4 mt-1 text-rose shrink-0" />{FIRM.address}<br />{FIRM.city}</li>
            <li className="flex gap-2.5"><Clock className="h-4 w-4 mt-1 text-rose shrink-0" />{FIRM.hours}</li>
          </ul>
          <ul className="space-y-2.5 text-[15px]">
            <li className="flex gap-2.5"><Phone className="h-4 w-4 mt-1 text-rose shrink-0" />{FIRM.phone}</li>
            <li className="flex gap-2.5"><Mail className="h-4 w-4 mt-1 text-rose shrink-0" />{FIRM.email}</li>
          </ul>
        </div>
        <p className={clsx(wrap, 'pb-8 text-xs text-white/55')}>Information on this site is general and is not tax, accounting or financial advice. Sample firm for a concept demonstration.</p>
      </footer>
    </div>
  )
}

function PortalPreview() {
  return (
    <div className="card p-5 shadow-lift" aria-label="Example of the client portal">
      <div className="flex items-center justify-between"><p className="font-display text-lg font-semibold">Your onboarding</p><span className="text-sm font-semibold text-wine num">60%</span></div>
      <div className="mt-2 h-2.5 rounded-full bg-mist"><div className="h-full w-[60%] rounded-full bg-wine" /></div>
      <ul className="mt-4 space-y-2.5 text-[15px]">
        {[['Engagement letter signed', true], ['Tax organizer completed', true], ['W-2 and 1099 forms uploaded', false], ['Onboarding call booked', true], ['Prior year return uploaded', false]].map(([t, d]) => <li key={t} className="flex items-center gap-2.5"><span className={clsx('grid h-5 w-5 place-items-center rounded-full', d ? 'bg-sage text-white' : 'border-2 border-line')}>{d && <Check className="h-3 w-3" />}</span><span className={clsx(d && 'text-slate line-through decoration-line')}>{t}</span></li>)}
      </ul>
      <div className="mt-4 rounded-xl bg-mist/70 p-3 text-sm"><p className="font-semibold">Next deadline</p><p className="text-slate">Documents due in 9 days · 2 items missing</p></div>
      <p className="mt-3 text-xs text-slate">Illustration with sample data.</p>
    </div>
  )
}
