import { describe, expect, it } from 'vitest'
import { detect } from './detector'

const types = (text: string) => detect(text).map((e) => e.type)

describe('detect', () => {
  it('finds email and phone', () => {
    expect(types('Mail ravi.kumar@acme.in or call +91 98765 43210')).toEqual(['EMAIL', 'PHONE'])
  })
  it('finds spaced and unspaced Aadhaar', () => {
    expect(types('ID 2345 6789 0123')).toEqual(['AADHAAR'])
    expect(types('ID 234567890123')).toEqual(['AADHAAR'])
  })
  it('matches PAN in any case', () => {
    expect(types('PAN ABCDE1234F and abcde1234f')).toEqual(['PAN', 'PAN'])
  })
  it('does not mistake a card for Aadhaar', () => {
    expect(types('Card 4111 1111 1111 1111')).toEqual(['CARD'])
  })
  it('returns nothing for clean text', () => {
    expect(detect('Please summarise the meeting notes.')).toEqual([])
  })
})
