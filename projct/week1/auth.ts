export type Role = 'admin' | 'analyst' | 'guest'
export interface Session { u: string; r: Role; exp: number }
interface Account { role: Role; salt: string; hash: string }

export const SESSION_MS = 15 * 60 * 1000
const LOCK_AFTER = 3
const LOCK_MS = 30_000

// Built-in admin account. Passwords are stored as salted SHA-256 hashes, never as plain text.
const BUILT_IN: Record<string, Account> = {
  chandu: { role: 'admin', salt: 'pg-a1', hash: '15ae80215a9d1daa2b0ee074a11b3ed1d95cc92a39b0d5f9b7191b797f0b3f08' },
}

/** Optional hook so other modules (the audit log) can listen for security events. */
export const hooks: { event?: (message: string, user?: string, role?: string) => void } = {}

const read = <T,>(store: Storage, key: string, fallback: T): T => {
  try {
    const v = store.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (store: Storage, key: string, value: unknown) => {
  try {
    store.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable: carry on without saving */
  }
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

const accounts = (): Record<string, Account> => ({ ...read(localStorage, 'pg_acc', {}), ...BUILT_IN })
export const roleForEmail = (email: string): Role => (/@company\.in$/i.test(email) ? 'analyst' : 'guest')
export const strongPassword = (p: string) => p.length >= 4 && p !== p.toLowerCase() && p !== p.toUpperCase()

export async function register(emailRaw: string, password: string, want: Role): Promise<void> {
  const email = emailRaw.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Enter a valid email.')
  if (accounts()[email]) throw new Error('An account with this email already exists.')
  if (want === 'analyst' && roleForEmail(email) !== 'analyst') throw new Error('Analyst accounts need an email ending in @company.in.')
  if (want === 'guest' && roleForEmail(email) === 'analyst') throw new Error('Company emails must register as Analyst. Go back and choose Analyst.')
  if (want === 'admin') throw new Error('Admin accounts cannot be registered.')
  if (!strongPassword(password)) throw new Error('Password needs 4+ characters with both upper and lower case letters.')
  const salt = crypto.randomUUID().slice(0, 8)
  const stored = read<Record<string, Account>>(localStorage, 'pg_acc', {})
  stored[email] = { role: want, salt, hash: await sha256(salt + password) }
  write(localStorage, 'pg_acc', stored)
  hooks.event?.('Account registered', email, want)
}

export async function checkPassword(user: string, password: string): Promise<boolean> {
  const acc = accounts()[user.trim().toLowerCase()]
  return !!acc && (await sha256(acc.salt + password)) === acc.hash
}

export function lockedForMs(): number {
  return Math.max(0, read(sessionStorage, 'pg_lock', 0) - Date.now())
}

export async function login(usernameRaw: string, password: string, want: Role): Promise<Session> {
  const name = usernameRaw.trim().toLowerCase()
  if (lockedForMs() > 0) throw new Error(`Too many attempts. Try again in ${Math.ceil(lockedForMs() / 1000)} s.`)
  const acc = accounts()[name]
  if (!acc || !(await checkPassword(name, password))) {
    const fails = read(sessionStorage, 'pg_fails', 0) + 1
    write(sessionStorage, 'pg_fails', fails >= LOCK_AFTER ? 0 : fails)
    if (fails >= LOCK_AFTER) write(sessionStorage, 'pg_lock', Date.now() + LOCK_MS)
    hooks.event?.('Login failed', name.slice(0, 40))
    throw new Error('Wrong username or password.')
  }
  if (acc.role !== want) {
    hooks.event?.(`Wrong role selected (${want})`, name, acc.role)
    throw new Error('This account does not match the selected role. Go back and choose the right one.')
  }
  write(sessionStorage, 'pg_fails', 0)
  const session: Session = { u: name, r: acc.role, exp: Date.now() + SESSION_MS }
  write(sessionStorage, 'pg_sess', session)
  hooks.event?.('Login success', name, acc.role)
  return session
}

export function loadSession(): Session | null {
  const s = read<Session | null>(sessionStorage, 'pg_sess', null)
  return s && s.exp > Date.now() ? s : null
}
export const saveSession = (s: Session) => write(sessionStorage, 'pg_sess', s)
export function clearSession() {
  try {
    sessionStorage.removeItem('pg_sess')
  } catch {
    /* ignore */
  }
}
export const rememberedUser = (): string => read(localStorage, 'pg_user', '')
export function rememberUser(user: string | null) {
  try {
    if (user) localStorage.setItem('pg_user', JSON.stringify(user))
    else localStorage.removeItem('pg_user')
  } catch {
    /* ignore */
  }
}
