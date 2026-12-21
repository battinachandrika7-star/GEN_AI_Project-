import { loadAudit } from '../lib/audit'

const MEASURES = [
  'Login required',
  'Role comes from the account, not a menu',
  'Password re-entry to reveal protected values',
  'Revealed values hide again after 15 s',
  '3 wrong passwords lock sign-in for 30 s',
  'Auto-logout after 15 minutes idle',
  'Admins and Analysts set Mask, Redact and Allow; the audit log and who-sees-what are Admin-only',
  'Logins, reveals and denials are logged',
]

export default function Overview() {
  const events = loadAudit()
  const runs = events.filter((e) => e.found !== null)
  const sum = (f: (e: (typeof events)[number]) => number) => runs.reduce((a, e) => a + f(e), 0)
  const types: Record<string, number> = {}
  runs.forEach((e) => Object.entries(e.types).forEach(([k, v]) => (types[k] = (types[k] ?? 0) + v)))
  const max = Math.max(1, ...Object.values(types))
  return (
    <>
      <div className="banner">
        <h2>A Privacy-Aware Prompt Processing Framework for Sensitive Information Protection</h2>
        <p>Sensitive data is masked before it reaches the model and restored only for people who are allowed to see it.</p>
        <a className="btn" href="#console">Open console</a> <a className="btn g" href="#documents">Upload a document</a>
      </div>
      <div className="kpis">
        <div className="kpi"><b>{runs.length}</b><small>Requests checked</small></div>
        <div className="kpi"><b>{sum((e) => e.found ?? 0)}</b><small>Entities protected</small></div>
        <div className="kpi"><b>{sum((e) => e.leaked ?? 0)}</b><small>Leaked to model</small></div>
        <div className="kpi"><b>{runs.filter((e) => e.risk === 'High').length}</b><small>High-risk requests</small></div>
      </div>
      <div className="card">
        <h4>Security measures</h4>
        <div className="seclist">{MEASURES.map((m) => <span key={m}>✓ {m}</span>)}</div>
      </div>
      <div className="cols">
        <div className="card">
          <h4>What was found</h4>
          {Object.keys(types).length === 0 && <div className="empty">Nothing detected yet.</div>}
          {Object.entries(types).map(([k, v]) => (
            <div key={k}>{k}<div className="bar"><i style={{ width: Math.round((v / max) * 100) + '%', background: '#ffc86b' }}>{v}</i></div></div>
          ))}
        </div>
        <div className="card">
          <h4>Recent activity</h4>
          <table><tbody>
            {events.slice(0, 5).map((e, i) => (
              <tr key={i}><td>{e.event}</td><td>{e.found === null ? e.user : `${e.found} found`}</td><td className={e.leaked ? 'hi' : 'ok'}>{e.found === null ? 'security event' : `${e.leaked} leaked`}</td></tr>
            ))}
          </tbody></table>
          {events.length === 0 && <div className="empty">No activity yet. Run something in the Console.</div>}
        </div>
      </div>
    </>
  )
}
