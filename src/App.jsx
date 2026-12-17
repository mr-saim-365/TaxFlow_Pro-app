import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shell from './components/Shell'
import Website from './pages/Website'
import Portal from './pages/Portal'
import Vault from './pages/Vault'
import Booking from './pages/Booking'
import CRM from './pages/CRM'
import Workload from './pages/Workload'
import Financials from './pages/Financials'
import { useTF } from './store'

export default function App() {
  // Keep two open windows (for example the Client Portal and the CRM) in sync during a demo.
  useEffect(() => {
    const h = (e) => { if (e.key === 'taxflow-pro-v1') useTF.persist.rehydrate() }
    window.addEventListener('storage', h)
    return () => window.removeEventListener('storage', h)
  }, [])
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Website />} />
        <Route path="portal" element={<Portal />} />
        <Route path="vault" element={<Vault />} />
        <Route path="booking" element={<Booking />} />
        <Route path="crm" element={<CRM />} />
        <Route path="workload" element={<Workload />} />
        <Route path="financials" element={<Financials />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
