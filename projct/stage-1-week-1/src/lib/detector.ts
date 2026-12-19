export type Sensitivity = 'High' | 'Medium'

export interface Rule {
  name: string
  pattern: RegExp
  sensitivity: Sensitivity
  example: string
}

export interface Entity {
  start: number
  end: number
  type: string
  value: string
  sensitivity: Sensitivity
}

// Order matters: earlier rules win when two matches overlap.
export const RULES: Rule[] = [
  { name: 'API_KEY', pattern: /\bsk-[A-Za-z0-9]{16,}\b/g, sensitivity: 'High', example: 'sk-test9f8a7b6c5d4e3f2a1b' },
  { name: 'EMAIL', pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, sensitivity: 'Medium', example: 'ravi.kumar@acme.in' },
  { name: 'CARD', pattern: /\b(?:\d{4}[ -]?){3}\d{4}\b/g, sensitivity: 'High', example: '4111 1111 1111 1111' },
  { name: 'AADHAAR', pattern: /\b\d{4}\s\d{4}\s\d{4}\b|\b\d{12}\b/g, sensitivity: 'High', example: '2345 6789 0123' },
  { name: 'PAN', pattern: /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/g, sensitivity: 'High', example: 'ABCDE1234F' },
  { name: 'PHONE', pattern: /(?:\+91[\s-]?)?\b\d{5}[\s-]?\d{5}\b/g, sensitivity: 'Medium', example: '+91 98765 43210' },
  { name: 'NAME', pattern: /\b(?:Ravi|Anita|Priya|Rahul|Sree|Chandrika)\s[A-Z][a-z]+\b/g, sensitivity: 'Medium', example: 'Ravi Kumar' },
]

/** Return the non-overlapping entities found in text, in reading order. */
export function detect(text: string, rules: Rule[] = RULES): Entity[] {
  const found: Entity[] = []
  for (const rule of rules) {
    for (const m of text.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags))) {
      const start = m.index ?? 0
      const end = start + m[0].length
      if (found.some((e) => start < e.end && end > e.start)) continue
      found.push({ start, end, type: rule.name, value: m[0], sensitivity: rule.sensitivity })
    }
  }
  return found.sort((a, b) => a.start - b.start)
}
