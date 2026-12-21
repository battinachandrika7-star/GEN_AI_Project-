import type { Token } from '../lib/masker'

const CLASS: Record<string, string | undefined> = { masked: 'chip', hidden: 'chip', real: 'chip real', locked: 'chip lock' }

/** Show tokens, drawing placeholders and restored values as coloured chips. */
export default function Chips({ tokens }: { tokens: Token[] }) {
  return (
    <>
      {tokens.map((t, i) =>
        t.kind === 'text' ? <span key={i}>{t.text}</span> : <span key={i} className={CLASS[t.kind]}>{t.text}</span>,
      )}
    </>
  )
}
