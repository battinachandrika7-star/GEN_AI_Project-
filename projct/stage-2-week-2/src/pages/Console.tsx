import { useEffect, useState } from 'react'
import Chips from '../components/Chips'
import Highlight from '../components/Highlight'
import RevealModal from '../components/RevealModal'
import { logEvent, logRun } from '../lib/audit'
import type { Session } from '../lib/auth'
import { RULES } from '../lib/detector'
import { tokenize } from '../lib/masker'
import { process } from '../lib/pipeline'
import { canView, loadPolicy } from '../lib/policy'

const EXAMPLE_PROMPT = 'Summarise the complaint from Ravi Kumar (ravi.kumar@acme.in, +91 98765 43210) and arrange his refund.'
const EXAMPLE_CONTEXT = 'Customer record: Ravi Kumar, Aadhaar 2345 6789 0123, PAN ABCDE1234F. Refund to card 4111 1111 1111 1111.'
const REVEAL_MS = 15_000

export default function Console({ session }: { session: Session }) {
  const [prompt, setPrompt] = useState(EXAMPLE_PROMPT)
  const [context, setContext] = useState(EXAMPLE_CONTEXT)
  const [revealUntil, setRevealUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [modal, setModal] = useState(false)
  const [note, setNote] = useState('')
  const [latency, setLatency] = useState<number | null>(null)

  const policy = loadPolicy()
  const result = process(prompt, context, policy)
  const revealed = revealUntil > now
  const allowed = (role: string, type: string) => canView(role, type, policy)
  const canRevealAny = RULES.some((r) => r.sensitivity === 'High' && allowed(session.r, r.name))

  useEffect(() => {
    if (!revealUntil) return
    const t = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= revealUntil) setRevealUntil(0)
    }, 500)
    return () => clearInterval(t)
  }, [revealUntil])

  function run() {
    const t0 = performance.now()
    const r = process(prompt, context, policy)
    setLatency(Math.max(1, Math.round(performance.now() - t0)))
    logRun('Console prompt', session.u, session.r, [...r.promptEntities, ...r.contextEntities], r.leaked, r.risk)
  }

  function toggleReveal() {
    setNote('')
    if (revealed) return setRevealUntil(0)
    if (!canRevealAny) {
      logEvent('Reveal denied', session.u, session.r)
      return setNote('Your role cannot reveal protected values. Attempt logged.')
    }
    setModal(true)
  }

  function onReveal(ok: boolean) {
    if (!ok) return logEvent('Reveal failed', session.u, session.r)
    logEvent('Protected values revealed', session.u, session.r)
    setNow(Date.now())
    setRevealUntil(Date.now() + REVEAL_MS)
    setModal(false)
  }

  const answer = tokenize(result.modelAnswer, result.vault, session.r, allowed, revealed)
  return (
    <div className="cols">
      <div>
        <div className="card">
          <h4>User prompt</h4>
          <textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="User prompt" />
        </div>
        <div className="card">
          <h4>Retrieved context (optional)</h4>
          <textarea rows={4} value={context} onChange={(e) => setContext(e.target.value)} aria-label="Retrieved context" />
        </div>
        <div className="row" style={{ margin: '0 0 18px' }}>
          <button onClick={run}>Run through gateway</button>
          <button className="g" onClick={() => { setPrompt(EXAMPLE_PROMPT); setContext(EXAMPLE_CONTEXT) }}>Load example</button>
          <button className="g" onClick={() => { setPrompt(''); setContext('') }}>Clear</button>
        </div>
        <div className="kpis" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
          <div className="kpi"><b>{result.found}</b><small>Entities found</small></div>
          <div className="kpi"><b>{result.leaked}</b><small>Leaked to model</small></div>
          <div className="kpi"><b>{latency ?? '-'}</b><small>Latency (ms)</small></div>
          <div className="kpi"><b>{result.risk}</b><small>Risk level</small></div>
        </div>
      </div>
      <div>
        <div className="card">
          <h4>1 · Detected in your input</h4>
          <div className="out">
            <Highlight text={prompt} entities={result.promptEntities} />
            {context && <>{'\n\n— context —\n'}<Highlight text={context} entities={result.contextEntities} /></>}
          </div>
        </div>
        <div className="card">
          <h4>2 · Sent to the model</h4>
          <div className="out"><Chips tokens={tokenize(result.maskedPrompt, result.vault, session.r, allowed, false, false)} /></div>
          <div className="out"><Chips tokens={tokenize(result.maskedContext, result.vault, session.r, allowed, false, false)} /></div>
        </div>
        <div className="card">
          <div className="row" style={{ margin: '0 0 10px', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0 }}>3 · Answer shown to {session.r}</h4>
            <span>
              <span className="hi">{note} </span>
              <button className="g sm" onClick={toggleReveal}>
                {revealed ? `🔒 Hide now (${Math.max(0, Math.ceil((revealUntil - now) / 1000))} s)` : '🔓 Reveal protected values'}
              </button>
            </span>
          </div>
          <div className="out"><Chips tokens={answer} /></div>
        </div>
      </div>
      {modal && <RevealModal user={session.u} onClose={() => setModal(false)} onResult={onReveal} />}
    </div>
  )
}
