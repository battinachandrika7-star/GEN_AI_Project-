import { useState } from 'react'
import Layout from './components/Layout'
import Login from './components/Login'
import { clearSession, loadSession, type Session } from './lib/auth'
import { useHash } from './lib/useHash'
import Overview from './pages/Overview'

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const page = useHash('overview')

  if (!session) return <Login onSignedIn={setSession} />
  const logout = () => {
    clearSession()
    setSession(null)
  }
  return (
    <Layout session={session} page={page} onLogout={logout}>
      <Overview />
    </Layout>
  )
}
