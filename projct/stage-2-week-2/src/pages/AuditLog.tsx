import { useState } from 'react'
import { clearAudit, loadAudit, toCsv } from '../lib/audit'
import type { Session } from '../lib/auth'

export default function AuditLog({ session }: { session: Session }) {
  const [events, setEvents] = useState(loadAudit)

  function exportCsv() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toCsv(events)], { type: 'text/csv' }))
    a.download = 'audit-log.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="card">
      <h4>Audit log</h4>
      <div className="row" style={{ margin: '0 0 12px' }}>
        <button className="g sm" onClick={exportCsv}>Export CSV</button>
        {session.r === 'admin' && <button className="g sm" onClick={() => { clearAudit(); setEvents([]) }}>Clear log</button>}
      </div>
      <table>
        <thead><tr><th>Time</th><th>User</th><th>Event</th><th>Role</th><th>Found</th><th>Leaked</th><th>Risk</th></tr></thead>
        <tbody>
          {events.map((e, i) => (
            <tr key={i}>
              <td>{e.time}</td><td>{e.user}</td><td>{e.event}</td><td>{e.role}</td>
              <td>{e.found ?? '-'}</td>
              <td className={e.leaked ? 'hi' : 'ok'}>{e.leaked ?? '-'}</td>
              <td className={e.risk === 'High' ? 'hi' : 'md'}>{e.risk ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {events.length === 0 && <div className="empty">Nothing logged yet.</div>}
    </div>
  )
}
