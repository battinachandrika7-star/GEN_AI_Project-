import { detect, type Entity } from './detector'
import { mask, type Vault } from './masker'
import { actionMap, activeRules, type Policy } from './policy'

export type Risk = 'None' | 'Medium' | 'High'

export interface Result {
  promptEntities: Entity[]
  contextEntities: Entity[]
  maskedPrompt: string
  maskedContext: string
  vault: Vault
  modelAnswer: string
  found: number
  leaked: number
  risk: Risk
}

export const riskOf = (entities: Entity[]): Risk =>
  entities.length === 0 ? 'None' : entities.some((e) => e.sensitivity === 'High') ? 'High' : 'Medium'

/** Stand-in for the language model. It only ever sees masked text. */
export function simulate(masked: string): string {
  const seen = [...new Set(masked.match(/\[[A-Z_]+_\d+\]/g) ?? [])]
  const name = seen.find((s) => s.startsWith('[NAME'))
  const contacts = seen.filter((s) => s.startsWith('[EMAIL') || s.startsWith('[PHONE'))
  const card = seen.find((s) => s.startsWith('[CARD'))
  let answer = `Complaint from ${name ?? 'the customer'} reviewed. `
  if (contacts.length) answer += `Contact them at ${contacts.join(' or ')}. `
  answer += card ? `Refund will be issued to ${card}.` : 'Refund request logged.'
  return answer
}

export function process(prompt: string, context: string, policy: Policy): Result {
  const rules = activeRules(policy)
  const actions = actionMap(policy)
  const vault: Vault = {}
  const counters: Record<string, number> = {}
  const promptEntities = detect(prompt, rules)
  const contextEntities = detect(context, rules)
  const maskedPrompt = mask(prompt, promptEntities, actions, counters, vault)
  const maskedContext = mask(context, contextEntities, actions, counters, vault)
  const leaked =
    promptEntities.filter((e) => maskedPrompt.includes(e.value)).length +
    contextEntities.filter((e) => maskedContext.includes(e.value)).length
  const all = [...promptEntities, ...contextEntities]
  return {
    promptEntities,
    contextEntities,
    maskedPrompt,
    maskedContext,
    vault,
    modelAnswer: simulate(`${maskedPrompt} ${maskedContext}`),
    found: all.length,
    leaked,
    risk: riskOf(all),
  }
}
