import { describe, expect, it } from 'vitest'
import { hitRateAtK, mrr, runBenchmark } from './evaluate'

describe('runBenchmark', () => {
  it('ranks the three methods by leakage', () => {
    const r = runBenchmark()
    expect(r.total).toBe(12)
    expect(r.leaked).toEqual({ unprotected: 12, basic: 10, framework: 2 })
    expect(r.percent).toEqual({ unprotected: 100, basic: 83, framework: 17 })
  })
})

describe('retrieval metrics', () => {
  const ranked = [['d1', 'd2', 'd3'], ['d4', 'd5', 'd6'], ['d7', 'd8', 'd9']]
  const relevant = ['d1', 'd6', 'dX']
  it('hit rate at k', () => {
    expect(hitRateAtK(ranked, relevant, 1)).toBeCloseTo(1 / 3)
    expect(hitRateAtK(ranked, relevant, 3)).toBeCloseTo(2 / 3)
  })
  it('mean reciprocal rank', () => {
    expect(mrr(ranked, relevant)).toBeCloseTo((1 + 1 / 3 + 0) / 3)
  })
})
