import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shell from './components/Shell'
import { Guard } from './components/Auth'
import Login from './pages/Login'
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
      <Route path="login" element={<Login />} />
      <Route element={<Shell />}>
        <Route index element={<Website />} />
        <Route path="portal" element={<Guard group="Client"><Portal /></Guard>} />
        <Route path="vault" element={<Guard group="Client" staff><Vault /></Guard>} />
        <Route path="booking" element={<Booking />} />
        <Route path="crm" element={<Guard group="Team"><CRM /></Guard>} />
        <Route path="workload" element={<Guard group="Team"><Workload /></Guard>} />
        <Route path="financials" element={<Guard group="Team"><Financials /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
