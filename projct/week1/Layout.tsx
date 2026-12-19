import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SESSION_MS, hooks, saveSession, type Session } from '../lib/auth'
import { NAV } from '../nav'

interface Props {
  session: Session
  page: string
  onLogout: () => void
  children: ReactNode
}

const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`

export default function Layout({ session, page, onLogout, children }: Props) {
  const [left, setLeft] = useState(() => session.exp - Date.now())
  const expiry = useRef(session.exp)
  const items = NAV.filter((n) => n.roles.includes(session.r))
  const title = items.find((n) => n.id === page)?.label ?? 'Overview'

  useEffect(() => {
    const bump = () => {
      expiry.current = Date.now() + SESSION_MS
    }
    const events = ['mousemove', 'keydown', 'click', 'touchstart']
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    const timer = setInterval(() => {
      const remaining = expiry.current - Date.now()
      if (remaining <= 0) {
        hooks.event?.('Session expired', session.u, session.r)
        onLogout()
      } else {
        setLeft(remaining)
        saveSession({ ...session, exp: expiry.current })
      }
    }, 1000)
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump))
      clearInterval(timer)
    }
  }, [session, onLogout])

  return (
    <div className="shell">
      <nav className="side">
        <div className="logo">🛡️ Privacy Gateway</div>
        {items.map((n) => (
          <a key={n.id} href={'#' + n.id} className={n.id === page ? 'on' : undefined}>
            {n.icon} {n.label}
          </a>
        ))}
      </nav>
      <div className="main">
        <div className="top">
          <h1>{title}</h1>
          <div className="who">
            <span className="chip real">
              {session.u} · {session.r}
            </span>
            <span className="mute">Auto-logout in {fmt(left)}</span>
            <button
              className="g sm"
              onClick={() => {
                hooks.event?.('Logout', session.u, session.r)
                onLogout()
              }}
            >
              Log out
            </button>
          </div>
        </div>
        <div className="pg">{children}</div>
      </div>
    </div>
  )
}
