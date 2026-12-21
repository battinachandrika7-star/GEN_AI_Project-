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

// ---- Week 2: controlled restoration -------------------------------------------------
export type TokenKind = 'text' | 'masked' | 'real' | 'locked' | 'hidden'
export interface Token {
  kind: TokenKind
  text: string
}
export type CanView = (role: string, type: string) => boolean

/**
 * Split text into tokens. With restore on, each placeholder becomes:
 *  - locked  when the role may not see that type
 *  - hidden  for High-sensitivity values until the user has revealed them
 *  - real    otherwise
 */
export function tokenize(text: string, vault: Vault, role: string, canView: CanView, revealed: boolean, restore = true): Token[] {
  return text.split(/(\[[A-Z_]+_\d+\])/).map((part): Token => {
    const item = /^\[[A-Z_]+_\d+\]$/.test(part) ? vault[part.slice(1, -1)] : undefined
    if (!item) return { kind: part.startsWith('[') && /^\[[A-Z_]+_\d+\]$/.test(part) ? 'masked' : 'text', text: part }
    if (!restore) return { kind: 'masked', text: part }
    if (!canView(role, item.type)) return { kind: 'locked', text: `[LOCKED ${item.type}]` }
    if (item.sensitivity === 'High' && !revealed) return { kind: 'hidden', text: `[PROTECTED ${item.type}]` }
    return { kind: 'real', text: item.value }
  })
}

export const restore = (text: string, vault: Vault, role: string, canView: CanView, revealed = false): string =>
  tokenize(text, vault, role, canView, revealed).map((t) => t.text).join('')
