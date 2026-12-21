import { useState } from 'react'
import { logEvent } from '../lib/audit'
import type { Session } from '../lib/auth'
import { RULES } from '../lib/detector'
import type { Action } from '../lib/masker'
import { actionFor, canView, detectEnabled, loadPolicy, resetPolicy, savePolicy, type Policy } from '../lib/policy'

export default function Policies({ session }: { session: Session }) {
  const [policy, setPolicy] = useState<Policy>(loadPolicy)
  const isAdmin = session.r === 'admin'

  function update(next: Policy, message: string) {
    setPolicy(next)
    savePolicy(next)
    logEvent('Policy: ' + message, session.u, session.r)
  }

  return (
    <>
      <div className="card">
        <h4>Detection rules</h4>
        <table>
          <thead><tr><th>Type</th><th>Example</th><th>Sensitivity</th><th>Detect</th><th>Action</th></tr></thead>
          <tbody>
            {RULES.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>{r.example}</td>
                <td className={r.sensitivity === 'High' ? 'hi' : 'md'}>{r.sensitivity}</td>
                <td>
                  <input type="checkbox" aria-label={'Detect ' + r.name} checked={detectEnabled(policy, r.name)}
                    onChange={(e) => update({ ...policy, on: { ...policy.on, [r.name]: e.target.checked } }, `${r.name} detection ${e.target.checked ? 'on' : 'off'}`)} />
                </td>
                <td>
                  <select aria-label={'Action for ' + r.name} value={actionFor(policy, r.name)}
                    onChange={(e) => update({ ...policy, act: { ...policy.act, [r.name]: e.target.value as Action } }, `${r.name} action set to ${e.target.value}`)}>
                    <option value="mask">Mask</option>
                    <option value="redact">Redact</option>
                    <option value="allow">Allow</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mute">Mask can be restored for allowed roles. Redact is permanent. Allow leaves the value untouched and counts as a leak.</p>
      </div>
      <div className="card">
        <h4>Who can see real values</h4>
        <p className="mute">{isAdmin ? 'Admins can change this table.' : 'Only Admins can change who sees real values. You can change detection and actions above.'}</p>
        <table>
          <thead><tr><th>Type</th><th>Admin</th><th>Analyst</th><th>Guest</th></tr></thead>
          <tbody>
            {RULES.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td className="ok">Always</td>
                {(['analyst', 'guest'] as const).map((role) => (
                  <td key={role}>
                    <input type="checkbox" aria-label={`${role} can view ${r.name}`} disabled={!isAdmin} checked={canView(role, r.name, policy)}
                      onChange={(e) => update({ ...policy, perm: { ...policy.perm, [role]: { ...policy.perm[role], [r.name]: e.target.checked } } }, `${role} view ${r.name} ${e.target.checked ? 'allowed' : 'blocked'}`)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {isAdmin && (
          <div className="row"><button className="g sm" onClick={() => { setPolicy(resetPolicy()); logEvent('Policy: reset to defaults', session.u, session.r) }}>Reset to defaults</button></div>
        )}
      </div>
    </>
  )
}
