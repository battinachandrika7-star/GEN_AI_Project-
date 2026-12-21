import { describe, expect, it } from 'vitest'
import { chunkText, validateFile } from './ingest'

describe('ingest', () => {
  it('accepts text and rejects a PDF, an empty file and a large file', () => {
    expect(validateFile('a.txt', 10)).toBeNull()
    expect(validateFile('wrong_document.pdf', 10)).toMatch(/Unsupported/)
    expect(validateFile('a.txt', 0)).toMatch(/empty/)
    expect(validateFile('a.txt', 2_000_000)).toMatch(/larger/)
  })
  it('chunks overlap', () => {
    const chunks = chunkText('x'.repeat(1000))
    expect(chunks[0]).toHaveLength(500)
    expect(chunks[0].slice(-50)).toBe(chunks[1].slice(0, 50))
  })
})
