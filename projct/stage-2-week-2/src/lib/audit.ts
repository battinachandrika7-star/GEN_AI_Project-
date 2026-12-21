import type { Entity } from './detector'

export interface AuditEvent {
  time: string
  user: string
  event: string
  role: string
  found: number | null
  leaked: number | null
  risk: string | null
  types: Record<string, number>
}

export function loadAudit(): AuditEvent[] {
  try {
    return JSON.parse(localStorage.getItem('pg_audit') ?? '[]') as AuditEvent[]
  } catch {
    return []
  }
}
function save(events: AuditEvent[]) {
  try {
    localStorage.setItem('pg_audit', JSON.stringify(events.slice(0, 200)))
  } catch {
    /* ignore */
  }
}
const add = (e: AuditEvent) => save([e, ...loadAudit()])
const now = () => new Date().toLocaleString()

/** Record a security or admin event. Real sensitive values are never written to the log. */
export const logEvent = (event: string, user: string, role: string) =>
  add({ time: now(), user, event, role, found: null, leaked: null, risk: null, types: {} })

export function logRun(event: string, user: string, role: string, entities: Entity[], leaked: number, risk: string) {
  const types: Record<string, number> = {}
  entities.forEach((e) => (types[e.type] = (types[e.type] ?? 0) + 1))
  add({ time: now(), user, event, role, found: entities.length, leaked, risk, types })
}
export const clearAudit = () => save([])

export function toCsv(events: AuditEvent[]): string {
  const cell = (v: unknown) => {
    const s = String(v ?? '-')
    return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`
  }
  const rows = [['Time', 'User', 'Event', 'Role', 'Found', 'Leaked', 'Risk'], ...events.map((e) => [e.time, e.user, e.event, e.role, e.found, e.leaked, e.risk])]
  return rows.map((r) => r.map(cell).join(',')).join('\n')
}
