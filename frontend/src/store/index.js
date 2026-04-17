import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUserStore = create(
  persist(
    (set) => ({
      onboarded: false,
      venueId:   null,
      venueName: null,
      block:     null,
      seat:      null,
      accessNeeds: [],
      sessionId: null,
      uid:       null,
      parkingZone:  null,
      parkingRow:   null,
      parkingSlot:  null,
      parkingLevel: null,
      parkingLat:   null,
      parkingLng:   null,
      parkingNote:  null,

      setVenue:   (id, name) => set({ venueId: id, venueName: name }),
      setBlock:   (b)        => set({ block: b }),
      setSeat:    (s)        => set({ seat: s }),
      setNeeds:   (n)        => set({ accessNeeds: n }),
      setSession: (id)       => set({ sessionId: id }),
      setUid:     (uid)      => set({ uid }),
      setParking: (p)        => set({
        parkingZone:  p.zone,
        parkingRow:   p.row,
        parkingSlot:  p.slot,
        parkingLevel: p.level,
        parkingLat:   p.lat || null,
        parkingLng:   p.lng || null,
        parkingNote:  p.note || null,
      }),
      completeOnboarding: () => set({ onboarded: true }),

      reset: () => set({
        onboarded: false, venueId: null, venueName: null,
        block: null, seat: null, accessNeeds: [], sessionId: null,
        parkingZone: null, parkingRow: null, parkingSlot: null,
        parkingLevel: null, parkingLat: null, parkingLng: null, parkingNote: null,
      }),
    }),
    { name: 'fanhq-user' }
  )
)

export const useMatchStore = create((set) => ({
  phase: 'pre',
  tick:  0,
  kpis: { gates: 1, food: 1, washroom: 1, parking: 20, metro: 2 },
  score: {
    team1: 'IND', score1: '—', overs1: '—',
    team2: 'AUS', score2: '—', overs2: '—',
    status: 'Match starts soon',
    crr: '—', rrr: '—', target: '—',
  },
  setPhase: (phase, tick) => set({ phase, tick }),
  setKPIs:  (kpis)        => set({ kpis }),
  setScore: (score)       => set({ score }),
}))
