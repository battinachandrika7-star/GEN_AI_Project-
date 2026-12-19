import { useEffect, useState } from 'react'
import { lockedForMs, login, register, rememberUser, rememberedUser, type Role, type Session } from '../lib/auth'

const ROLES: { id: Role; icon: string; label: string; text: string }[] = [
  { id: 'admin', icon: '👑', label: 'Admin', text: 'Manage policies and view the audit log' },
  { id: 'analyst', icon: '🧑‍💼', label: 'Analyst', text: 'Company staff. Use your company email' },
  { id: 'guest', icon: '👤', label: 'Guest', text: 'Limited access. Sign in or register with your email' },
]

export default function Login({ onSignedIn }: { onSignedIn: (s: Session) => void }) {
  const [role, setRole] = useState<Role | null>(null)
  const [tab, setTab] = useState<'in' | 'reg'>('in')
  const [user, setUser] = useState(rememberedUser)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [remember, setRemember] = useState(() => rememberedUser() !== '')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [locked, setLocked] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setLocked(Math.ceil(lockedForMs() / 1000)), 500)
    return () => clearInterval(t)
  }, [])

  function choose(next: Role | null) {
    setRole(next)
    setTab('in')
    setError('')
    setNotice('')
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!role) return
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (tab === 'in') {
        const session = await login(user, pw, role)
        rememberUser(remember ? user.trim().toLowerCase() : null)
        onSignedIn(session)
      } else {
        if (pw !== pw2) throw new Error('Passwords do not match.')
        await register(user, pw, role)
        setTab('in')
        setPw('')
        setPw2('')
        setNotice('Account created. Please sign in.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ov">
      <div className="box">
        <h2>🛡️ Privacy Gateway</h2>
        {!role ? (
          <>
            <p className="mute">Who are you?</p>
            {ROLES.map((r) => (
              <button key={r.id} type="button" className="rolebtn" onClick={() => choose(r.id)}>
                <b>
                  {r.icon} {r.label}
                </b>
                <span>{r.text}</span>
              </button>
            ))}
          </>
        ) : (
          <>
            <button type="button" className="link" onClick={() => choose(null)}>
              ← Change role
            </button>
            <h3 style={{ marginTop: 8 }}>{ROLES.find((r) => r.id === role)?.label}</h3>
            <div className="tabs">
              <button type="button" className={'tab' + (tab === 'in' ? ' on' : '')} onClick={() => setTab('in')}>
                Sign in
              </button>
              {role !== 'admin' && (
                <button type="button" className={'tab' + (tab === 'reg' ? ' on' : '')} onClick={() => setTab('reg')}>
                  Register
                </button>
              )}
            </div>
            <form onSubmit={submit} autoComplete="on">
              <label htmlFor="user">{tab === 'reg' || role !== 'admin' ? 'Email' : 'Username'}</label>
              <input
                id="user"
                name="username"
                type="text"
                autoComplete="username"
                placeholder={role === 'admin' ? 'chandu' : role === 'analyst' ? 'name@company.in' : 'you@example.com'}
                value={user}
                onChange={(e) => setUser(e.target.value)}
                required
              />
              <label htmlFor="pw">{tab === 'reg' ? 'Create password' : 'Password'}</label>
              <input
                id="pw"
                name="password"
                type="password"
                autoComplete={tab === 'reg' ? 'new-password' : 'current-password'}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                required
              />
              {tab === 'reg' && (
                <>
                  <label htmlFor="pw2">Confirm password</label>
                  <input id="pw2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
                  <p className="mute small">Password needs 4+ characters with upper and lower case letters.</p>
                </>
              )}
              {tab === 'in' && (
                <label className="chk">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember my username
                </label>
              )}
              <button className="full" type="submit" disabled={busy || locked > 0}>
                {tab === 'in' ? 'Sign in' : 'Create account'}
              </button>
              {locked > 0 && <p className="hi small">Too many attempts. Try again in {locked} s.</p>}
              {error && (
                <p className="hi small" role="alert">
                  {error}
                </p>
              )}
              {notice && <p className="ok small">{notice}</p>}
            </form>
          </>
        )}
      </div>
    </div>
  )
}
