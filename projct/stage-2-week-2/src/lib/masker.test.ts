import { describe, expect, it } from 'vitest'
import { detect } from './detector'
import { mask, restore, type Vault } from './masker'

const TEXT = 'Ravi Kumar, ravi.kumar@acme.in, card 4111 1111 1111 1111'
const view = (role: string, type: string) => role === 'admin' || (role === 'analyst' && ['NAME', 'EMAIL', 'PHONE'].includes(type))

function masked() {
  const vault: Vault = {}
  return { text: mask(TEXT, detect(TEXT), {}, {}, vault), vault }
}

describe('mask', () => {
  it('hides values behind numbered placeholders', () => {
    const { text, vault } = masked()
    expect(text).toBe('[NAME_1], [EMAIL_1], card [CARD_1]')
    expect(vault.EMAIL_1.value).toBe('ravi.kumar@acme.in')
  })
  it('redact keeps nothing and allow keeps the value', () => {
    const vault: Vault = {}
    expect(mask(TEXT, detect(TEXT), { CARD: 'redact', EMAIL: 'allow' }, {}, vault)).toContain('[REDACTED]')
    expect(Object.values(vault).some((v) => v.type === 'CARD')).toBe(false)
  })
})

describe('restore', () => {
  it('admin sees contact data; the card stays protected until revealed', () => {
    const { text, vault } = masked()
    expect(restore(text, vault, 'admin', view)).toBe('Ravi Kumar, ravi.kumar@acme.in, card [PROTECTED CARD]')
    expect(restore(text, vault, 'admin', view, true)).toContain('4111 1111 1111 1111')
  })
  it('analyst never sees the card, even after reveal', () => {
    const { text, vault } = masked()
    expect(restore(text, vault, 'analyst', view, true)).toBe('Ravi Kumar, ravi.kumar@acme.in, card [LOCKED CARD]')
  })
  it('guest sees only locked labels', () => {
    const { text, vault } = masked()
    expect(restore(text, vault, 'guest', view, true).match(/LOCKED/g)).toHaveLength(3)
  })
})
