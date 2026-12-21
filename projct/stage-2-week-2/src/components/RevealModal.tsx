import { useState } from 'react'
import { checkPassword } from '../lib/auth'

interface Props {
  user: string
  onClose: () => void
  onResult: (ok: boolean) => void
}

/** Step-up check: protected values are shown only after the password is entered again. */
export default function RevealModal({ user, onClose, onResult }: Props) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await checkPassword(user, pw)
    onResult(ok)
    if (!ok) setError('Wrong password.')
  }

  return (
    <div className="ov">
      <form className="box" onSubmit={submit}>
        <h3>Confirm it is you</h3>
        <p className="mute">Enter your password to reveal protected values for 15 seconds.</p>
        <input type="password" autoComplete="current-password" aria-label="Password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        <div className="row">
          <button type="submit">Reveal</button>
          <button type="button" className="g" onClick={onClose}>
            Cancel
          </button>
        </div>
        {error && (
          <p className="hi small" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  )
}
