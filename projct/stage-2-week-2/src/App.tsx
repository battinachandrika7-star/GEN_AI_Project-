import { useState } from 'react'
import Layout from './components/Layout'
import Login from './components/Login'
import { logEvent } from './lib/audit'
import { clearSession, hooks, loadSession, type Session } from './lib/auth'
import { useHash } from './lib/useHash'
import { NAV } from './nav'
import AuditLog from './pages/AuditLog'
import Benchmark from './pages/Benchmark'
import Console from './pages/Console'
import Documents from './pages/Documents'
import Overview from './pages/Overview'
import Policies from './pages/Policies'

// Security events from the sign-in code go straight to the audit log.
hooks.event = (message, user = '-', role = '-') => logEvent(message, user, role)

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const hash = useHash('overview')

  if (!session) return <Login onSignedIn={setSession} />
  const allowed = NAV.find((n) => n.id === hash && n.roles.includes(session.r))
  const page = allowed ? allowed.id : 'overview'
  const logout = () => {
    clearSession()
    setSession(null)
  }
  return (
    <Layout session={session} page={page} onLogout={logout}>
      {page === 'overview' && <Overview />}
      {page === 'console' && <Console session={session} />}
      {page === 'documents' && <Documents session={session} />}
      {page === 'policies' && <Policies session={session} />}
      {page === 'audit' && <AuditLog session={session} />}
      {page === 'benchmark' && <Benchmark />}
    </Layout>
  )
}
