import { useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store/store'
import { AppShell } from './components/layout/AppShell'
import { Landing } from './pages/Landing'
import { Overview } from './pages/Overview'
import { Shipments } from './pages/Shipments'
import { Couriers } from './pages/Couriers'
import { Merchants } from './pages/Merchants'
import { Finance } from './pages/Finance'
import { Reports } from './pages/Reports'
import { Settings } from './pages/Settings'
import { MerchantPortal } from './pages/MerchantPortal'
import { CourierApp } from './pages/CourierApp'
import { Tracking } from './pages/Tracking'
import { Login } from './pages/Login'
import { isAuthed } from './lib/auth'
import { IS_ADMIN, PUBLIC_URL } from './config'

function Guard({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(isAuthed())
  if (!ok) return <Login onDone={() => setOk(true)} />
  return <>{children}</>
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          {IS_ADMIN ? (
            <>
              <Route path="/login" element={<Login onDone={() => { window.location.hash = '#/app' }} />} />
              <Route
                path="/app"
                element={
                  <Guard>
                    <AppShell />
                  </Guard>
                }
              >
                <Route index element={<Overview />} />
                <Route path="shipments" element={<Shipments />} />
                <Route path="couriers" element={<Couriers />} />
                <Route path="merchants" element={<Merchants />} />
                <Route path="finance" element={<Finance />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route path="/merchant" element={<Guard><MerchantPortal /></Guard>} />
              <Route path="/courier" element={<Guard><CourierApp /></Guard>} />
              <Route path="/" element={<Navigate to="/app" replace />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </>
          ) : (
            <>
              <Route path="/" element={<Landing />} />
              <Route path="/track" element={<Tracking />} />
              <Route path="/track/:awb" element={<Tracking />} />
              <Route path="/app/*" element={<ExternalTo url={`${PUBLIC_URL}`} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}

function ExternalTo({ url }: { url: string }) {
  if (typeof window !== 'undefined') window.location.replace(url)
  return null
}
