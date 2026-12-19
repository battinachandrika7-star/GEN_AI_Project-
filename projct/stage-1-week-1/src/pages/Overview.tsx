import { useState } from 'react'
import Highlight from '../components/Highlight'
import { detect } from '../lib/detector'

const MEASURES = [
  'Login required',
  'Role comes from the account, not a menu',
  'Password re-entry to reveal protected values',
  'Revealed values hide again after 15 s',
  '3 wrong passwords lock sign-in for 30 s',
  'Auto-logout after 15 minutes idle',
]

export default function Overview() {
  const [text, setText] = useState('Call Ravi Kumar on +91 98765 43210 or mail ravi.kumar@acme.in about card 4111 1111 1111 1111.')
  const found = detect(text)
  return (
    <>
      <div className="banner">
        <h2>A Privacy-Aware Prompt Processing Framework for Sensitive Information Protection</h2>
        <p>Sensitive data is masked before it reaches the model and restored only for people who are allowed to see it.</p>
      </div>
      <div className="card">
        <h4>Security measures</h4>
        <div className="seclist">
          {MEASURES.map((m) => (
            <span key={m}>✓ {m}</span>
          ))}
        </div>
      </div>
      <div className="card">
        <h4>Try the detector</h4>
        <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-label="Text to scan" />
        <div className="out" style={{ marginTop: 12 }}>
          <Highlight text={text} entities={found} />
        </div>
        <p className="mute small">{found.length} sensitive item{found.length === 1 ? '' : 's'} found.</p>
      </div>
    </>
  )
}
