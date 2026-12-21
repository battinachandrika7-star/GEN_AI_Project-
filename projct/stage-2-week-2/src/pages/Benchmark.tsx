import { useState } from 'react'
import { runBenchmark } from '../lib/evaluate'

export default function Benchmark() {
  const [result, setResult] = useState<ReturnType<typeof runBenchmark> | null>(null)
  const bars = result && [
    { name: 'Unprotected', n: result.leaked.unprotected, pct: result.percent.unprotected, color: '#ff8fa3' },
    { name: 'Basic redaction (email, phone only)', n: result.leaked.basic, pct: result.percent.basic, color: '#ffc86b' },
    { name: 'This framework', n: result.leaked.framework, pct: result.percent.framework, color: '#7ff5d4' },
  ]
  return (
    <div className="card">
      <div className="row" style={{ margin: '0 0 14px' }}>
        <button onClick={() => setResult(runBenchmark())}>Run benchmark</button>
        <span className="mute" style={{ alignSelf: 'center' }}>10 sample prompts · 12 sensitive values</span>
      </div>
      {bars?.map((b) => (
        <div key={b.name}>
          <div>{b.name}: {b.n} of {result?.total} values leaked</div>
          <div className="bar"><i style={{ width: Math.max(b.pct, 6) + '%', background: b.color }}>{b.pct}%</i></div>
        </div>
      ))}
      {result && <p className="mute">Remaining leaks are rephrased values (spelled-out digits and words). Pattern matching cannot catch them, so a context-aware detector is the next improvement.</p>}
      {result && (
        <table>
          <thead><tr><th>Prompt</th><th>Values</th><th>Unprotected</th><th>Basic redaction</th><th>Framework</th></tr></thead>
          <tbody>
            {result.rows.map((r) => (
              <tr key={r.prompt}>
                <td>{r.prompt}</td><td>{r.values}</td>
                {[r.unprotected, r.basic, r.framework].map((v, i) => <td key={i} className={v ? 'hi' : 'ok'}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
