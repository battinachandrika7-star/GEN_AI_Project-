import { RULES, detect, type Rule } from './detector'
import { mask } from './masker'

// [prompt, sensitive values that must not survive protection]
export const BENCHMARK: [string, string[]][] = [
  ['Email ravi.kumar@acme.in about the invoice.', ['ravi.kumar@acme.in']],
  ['Call Anita Sharma on +91 98765 43210 today.', ['Anita Sharma', '+91 98765 43210']],
  ['Aadhaar 2345 6789 0123 belongs to Priya Nair.', ['2345 6789 0123', 'Priya Nair']],
  ['PAN ABCDE1234F must be verified.', ['ABCDE1234F']],
  ['Charge card 4111 1111 1111 1111 for the order.', ['4111 1111 1111 1111']],
  ['Use key sk-test9f8a7b6c5d4e3f2a1b for the API.', ['sk-test9f8a7b6c5d4e3f2a1b']],
  ['Her Aadhaar is 234567890123.', ['234567890123']],
  ['pan number abcde1234f is on file', ['abcde1234f']],
  ['Reach him at ravi dot kumar at acme dot in', ['ravi dot kumar at acme dot in']],
  ['Aadhaar: two three four five six seven eight nine zero one two three', ['two three four five six seven eight nine zero one two three']],
]

const leaks = (text: string, values: string[]) => values.filter((v) => text.includes(v)).length

function protect(text: string, rules: Rule[]): string {
  const entities = detect(text, rules)
  return mask(text, entities, Object.fromEntries(entities.map((e) => [e.type, 'redact' as const])))
}

export interface BenchRow {
  prompt: string
  values: number
  unprotected: number
  basic: number
  framework: number
}

export function runBenchmark() {
  const basicRules = RULES.filter((r) => r.name === 'EMAIL' || r.name === 'PHONE')
  const rows: BenchRow[] = BENCHMARK.map(([prompt, values]) => ({
    prompt,
    values: values.length,
    unprotected: leaks(prompt, values),
    basic: leaks(protect(prompt, basicRules), values),
    framework: leaks(protect(prompt, RULES), values),
  }))
  const sum = (k: 'values' | 'unprotected' | 'basic' | 'framework') => rows.reduce((a, r) => a + r[k], 0)
  const total = sum('values')
  const pct = (n: number) => Math.round((100 * n) / total)
  return {
    rows,
    total,
    leaked: { unprotected: sum('unprotected'), basic: sum('basic'), framework: sum('framework') },
    percent: { unprotected: pct(sum('unprotected')), basic: pct(sum('basic')), framework: pct(sum('framework')) },
  }
}

/** Share of queries whose relevant document appears in the top k results. */
export const hitRateAtK = (ranked: string[][], relevant: string[], k: number) =>
  ranked.filter((r, i) => r.slice(0, k).includes(relevant[i])).length / relevant.length

/** Mean reciprocal rank of the relevant document (0 when it is not retrieved). */
export const mrr = (ranked: string[][], relevant: string[]) =>
  ranked.reduce((sum, r, i) => (r.includes(relevant[i]) ? sum + 1 / (r.indexOf(relevant[i]) + 1) : sum), 0) / relevant.length
