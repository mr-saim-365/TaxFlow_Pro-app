import { useMemo } from 'react'
import { useTF } from './store'
import { useViewer } from './auth'

/*
  Data isolation for the firm views. The firm administrator (and the demo with login off) sees every record.
  A staff member sees the clients they look after (as the assigned accountant, or through a task of theirs),
  their own tasks and meetings, and the invoices, messages and alerts for those clients.
  Store actions still run against the full data.
*/
const clientOf = (link) => /client=([\w-]+)/.exec(link || '')?.[1]
export function scopeTF(s, me) {
  const tasks = s.tasks.filter((t) => t.staffId === me)
  const ids = new Set([...s.clients.filter((c) => c.staffId === me).map((c) => c.id), ...tasks.map((t) => t.clientId)])
  return {
    ...s,
    clients: s.clients.filter((c) => ids.has(c.id)),
    tasks,
    meetings: s.meetings.filter((m) => m.staffId === me),
    invoices: s.invoices.filter((i) => ids.has(i.clientId)),
    notifications: s.notifications.filter((n) => ids.has(n.clientId)),
    alerts: s.alerts.filter((n) => { const id = clientOf(n.link); return id ? ids.has(id) : false }),
  }
}
export function useScopedTF() {
  const s = useTF()
  const { all, me } = useViewer()
  return useMemo(() => (all ? s : scopeTF(s, me)), [s, all, me])
}
