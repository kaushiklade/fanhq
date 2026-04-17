import { describe, it, expect, beforeEach } from 'vitest'
import { useUserStore, useMatchStore } from './index'

describe('Zustand Stores', () => {
  describe('useUserStore', () => {
    beforeEach(() => {
      useUserStore.getState().reset()
    })

    it('initializes with default values', () => {
      const state = useUserStore.getState()
      expect(state.onboarded).toBe(false)
      expect(state.venueId).toBe(null)
    })

    it('updates venue correctly', () => {
      useUserStore.getState().setVenue('wankhede', 'Wankhede Stadium')
      expect(useUserStore.getState().venueId).toBe('wankhede')
      expect(useUserStore.getState().venueName).toBe('Wankhede Stadium')
    })

    it('completes onboarding', () => {
      useUserStore.getState().completeOnboarding()
      expect(useUserStore.getState().onboarded).toBe(true)
    })
  })

  describe('useMatchStore', () => {
    it('updates phase and tick', () => {
      useMatchStore.getState().setPhase('live', 15)
      expect(useMatchStore.getState().phase).toBe('live')
      expect(useMatchStore.getState().tick).toBe(15)
    })

    it('updates KPIs', () => {
      const newKPIs = { gates: 5, food: 10, washroom: 2, parking: 50, metro: 8 }
      useMatchStore.getState().setKPIs(newKPIs)
      expect(useMatchStore.getState().kpis.gates).toBe(5)
    })
  })
})
