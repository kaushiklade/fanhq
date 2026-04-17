import { describe, it, expect, vi } from 'vitest'
import { score, smartSort, waitColor } from './utils'

describe('Utility Logic', () => {
  describe('score()', () => {
    it('calculates total time with wait multiplier', () => {
      // 5 min walk + 10 min wait (weighted 1.4) = 5 + 14 = 19
      expect(score(5, 10)).toBe(19)
      expect(score(2, 0)).toBe(2)
    })
  })

  describe('smartSort()', () => {
    it('sorts items by total score (lowest first)', () => {
      const items = [
        { id: 'A', walk: 10 }, // score = 10 + 5*1.4 = 17
        { id: 'B', walk: 2 },  // score = 2 + 5*1.4 = 9
      ]
      const sorted = smartSort(items, 5)
      expect(sorted[0].id).toBe('B')
      expect(sorted[1].id).toBe('A')
    })
  })

  describe('waitColor()', () => {
    it('returns green for low wait', () => {
      const res = waitColor(1)
      expect(res.color).toContain('#2EE89A')
    })
    it('returns red for high wait', () => {
      const res = waitColor(15)
      expect(res.color).toContain('#FF4444')
    })
  })
})
