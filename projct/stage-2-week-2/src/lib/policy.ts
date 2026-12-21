import type { Role } from './auth'
import { RULES, type Rule } from './detector'
import type { Action } from './masker'

export interface Policy {
  on: Record<string, boolean>
  act: Record<string, Action>
  perm: Record<'analyst' | 'guest', Record<string, boolean>>
}

const fresh = (): Policy => ({ on: {}, act: {}, perm: { analyst: { NAME: true, EMAIL: true, PHONE: true }, guest: {} } })

export function loadPolicy(): Policy {
  try {
    const raw = localStorage.getItem('pg_policy')
    return raw ? { ...fresh(), ...(JSON.parse(raw) as Partial<Policy>) } : fresh()
  } catch {
    return fresh()
  }
}
export function savePolicy(p: Policy) {
  try {
    localStorage.setItem('pg_policy', JSON.stringify(p))
  } catch {
    /* ignore */
  }
}
export const resetPolicy = (): Policy => {
  const p = fresh()
  savePolicy(p)
  return p
}

export const detectEnabled = (p: Policy, type: string) => p.on[type] !== false
export const actionFor = (p: Policy, type: string): Action => p.act[type] ?? 'mask'
export const activeRules = (p: Policy): Rule[] => RULES.filter((r) => detectEnabled(p, r.name))
export const actionMap = (p: Policy): Record<string, Action> => Object.fromEntries(RULES.map((r) => [r.name, actionFor(p, r.name)]))

/** Admin may see every type; other roles only the types the policy allows. */
export function canView(role: Role | string, type: string, p: Policy): boolean {
  if (role === 'admin') return true
  if (role !== 'analyst' && role !== 'guest') return false
  return !!p.perm[role]?.[type]
}
