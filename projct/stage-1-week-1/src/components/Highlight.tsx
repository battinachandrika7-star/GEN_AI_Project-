import type { Entity } from '../lib/detector'

/** Show text with each detected entity highlighted and labelled by type. */
export default function Highlight({ text, entities }: { text: string; entities: Entity[] }) {
  const parts: React.ReactNode[] = []
  let pos = 0
  entities.forEach((e, i) => {
    parts.push(text.slice(pos, e.start))
    parts.push(
      <mark key={i} data-k={e.type} className={e.sensitivity === 'High' ? 'H' : undefined}>
        {e.value}
      </mark>,
    )
    pos = e.end
  })
  parts.push(text.slice(pos))
  return <>{parts}</>
}
