import type { Entity } from './detector'

export type Action = 'mask' | 'redact' | 'allow'
export type Vault = Record<string, { value: string; type: string; sensitivity: string }>

/**
 * Replace entities according to the action chosen for their type.
 * mask   -> numbered placeholder such as [EMAIL_1]; the real value goes in the vault
 * redact -> [REDACTED]; the value is not kept anywhere
 * allow  -> value left untouched
 */
export function mask(
  text: string,
  entities: Entity[],
  actions: Record<string, Action> = {},
  counters: Record<string, number> = {},
  vault: Vault = {},
): string {
  let out = ''
  let pos = 0
  for (const e of entities) {
    out += text.slice(pos, e.start)
    pos = e.end
    const action = actions[e.type] ?? 'mask'
    if (action === 'allow') out += e.value
    else if (action === 'redact') out += '[REDACTED]'
    else {
      counters[e.type] = (counters[e.type] ?? 0) + 1
      const key = `${e.type}_${counters[e.type]}`
      vault[key] = { value: e.value, type: e.type, sensitivity: e.sensitivity }
      out += `[${key}]`
    }
  }
  return out + text.slice(pos)
}
