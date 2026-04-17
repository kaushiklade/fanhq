import { useState } from 'react'
import { C, VENUES, BLOCKS, ACCESS_OPTIONS } from '../utils'
import { useUserStore } from '../store'
import { sessionAPI } from '../services/api'
import { signInAnon } from '../services/firebase'

export default function Onboarding() {
  const [step,       setStep]       = useState(0)
  const [venueIdx,   setVenueIdx]   = useState(null)
  const [block,      setBlock]      = useState(null)
  const [seat,       setSeat]       = useState('')
  const [needs,      setNeeds]      = useState([])
  const [loading,    setLoading]    = useState(false)
  const [ticketText, setTicketText] = useState('')

  const store = useUserStore()

  const parseTicket = (text) => {
    const bm = text.match(/block[:\s]+([A-F])/i)
    const sm = text.match(/seat[:\s]+(\d+)/i)
    if (bm) setBlock(bm[1].toUpperCase())
    if (sm) setSeat(sm[1])
    if (bm || sm) setTicketText('✓ Block & seat auto-filled!')
    else setTicketText('Could not parse — please select manually')
  }

  const finish = async () => {
    if (loading) return
    setLoading(true)

    // Safe venue fallback — default to wankhede if somehow null
    const venue = VENUES[venueIdx] ?? VENUES[0]

    // Always complete onboarding — don't let API errors block the user
    store.setVenue(venue.id, venue.name)
    store.setBlock(block)
    store.setSeat(seat)
    store.setNeeds(needs)

    // Fire-and-forget session creation + auth
    try {
      const uid = await signInAnon()
      if (uid) store.setUid(uid)
      const sess = await sessionAPI.create({ venue_id: venue.id, block, seat, access_needs: needs })
      if (sess?.session_id) store.setSession(sess.session_id)
    } catch (e) {
      // Non-fatal — app works offline
      console.warn('Session create failed (offline ok):', e?.message)
    }

    store.completeOnboarding()
    // No need to setLoading(false) — component unmounts
  }

  const toggleNeed = (id) =>
    setNeeds(prev => prev.includes(id) ? prev.filter(n => n !== id) : [...prev, id])

  // Shared button style helpers
  const accentBtn = { background: C.accent, color: C.bg }
  const dimBtn    = { background: C.surface, border: `1px solid ${C.border}`, color: C.muted }
  const disabledBtn = { background: C.border, color: C.muted }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>

      {/* Progress bar */}
      {step > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, padding: '16px 0 8px', flexShrink: 0 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              width: 24, height: 4, borderRadius: 2,
              background: i <= step ? C.accent : C.border,
              transition: 'background 0.3s',
            }} />
          ))}
        </div>
      )}

      {/* ── STEP 0: WELCOME ── */}
      {step === 0 && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 20, padding: '32px 0' }}>
            <div style={{ background: 'rgba(232,255,71,0.1)', border: '1px solid rgba(232,255,71,0.3)', color: C.accent, padding: '6px 16px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>
              Cricket · Match Day Companion
            </div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 56, fontWeight: 900, lineHeight: 0.92, letterSpacing: -1 }}>
              Your<br /><span style={{ color: C.accent }}>Match Day</span><br />HQ
            </div>
            <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 280 }}>
              Real-time gates · food · transport · emergency — personalised to your seat.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[['⚡','Live KPIs','Gates, food, washrooms'],['🚨','SOS Help','Instant coordinator'],['🤖','AI Guide','Ask anything']].map(([e,t,s]) => (
              <div key={t} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{e}</div>
                <div style={{ fontSize: 11, fontWeight: 700 }}>{t}</div>
                <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{s}</div>
              </div>
            ))}
          </div>
          <button onClick={() => setStep(1)} style={{ ...accentBtn, width: '100%', padding: 16, borderRadius: 14, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, fontWeight: 900, letterSpacing: 1, border: 'none', cursor: 'pointer' }}>
            Let's Go →
          </button>
        </div>
      )}

      {/* ── STEP 1: VENUE ── */}
      {step === 1 && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>Step 1 of 3</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 32, fontWeight: 900 }}>Select Venue</div>
            <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Which stadium are you at today?</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {VENUES.map((v, i) => (
              <button key={v.id} onClick={() => setVenueIdx(i)}
                style={{
                  background: venueIdx === i ? 'rgba(232,255,71,0.08)' : C.card,
                  border: `1.5px solid ${venueIdx === i ? C.accent : C.border}`,
                  borderRadius: 14, padding: '14px 16px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  textAlign: 'left', width: '100%', cursor: 'pointer',
                }}>
                <span style={{ fontSize: 28 }}>{v.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: venueIdx === i ? C.accent : C.text }}>{v.name}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{v.city}</div>
                </div>
                {venueIdx === i && <span style={{ color: C.accent, fontSize: 18 }}>✓</span>}
              </button>
            ))}
          </div>
          <button onClick={() => setStep(2)} disabled={venueIdx === null}
            style={{ ...(venueIdx !== null ? accentBtn : disabledBtn), width: '100%', padding: 16, borderRadius: 14, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, fontWeight: 900, border: 'none', cursor: venueIdx !== null ? 'pointer' : 'default', marginTop: 'auto' }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── STEP 2: SEAT ── */}
      {step === 2 && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>Step 2 of 3</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 32, fontWeight: 900 }}>Your Seat</div>
            <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>We'll personalise distances & recommendations</div>
          </div>

          {/* Ticket import */}
          <div style={{ border: `2px dashed ${C.border}`, borderRadius: 14, padding: 20, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎫</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Import from your ticket</div>
            <div style={{ color: C.muted, fontSize: 12, marginBottom: 12 }}>Auto-fill block & seat from booking confirmation</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['📧', 'Gmail / Email'], ['🪙', 'Google Wallet']].map(([icon, label]) => (
                <button key={label}
                  onClick={() => { const t = prompt(`Paste your ${label} ticket text:`); if (t) parseTicket(t) }}
                  style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, color: C.dim, borderRadius: 10, padding: '8px 6px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                  {icon} {label}
                </button>
              ))}
            </div>
            {ticketText && (
              <div style={{ color: ticketText.startsWith('✓') ? C.green : C.orange, fontSize: 12, fontWeight: 700, marginTop: 10 }}>
                {ticketText}
              </div>
            )}
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: C.muted }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 11, fontWeight: 700 }}>or select manually</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          {/* Block grid */}
          <div>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Select Your Block</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {BLOCKS.map(b => (
                <button key={b} onClick={() => setBlock(b)}
                  style={{
                    background: block === b ? 'rgba(232,255,71,0.08)' : C.card,
                    border: `1.5px solid ${block === b ? C.accent : C.border}`,
                    color: block === b ? C.accent : C.muted,
                    borderRadius: 12, padding: '12px 8px',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: 24, fontWeight: 900, textAlign: 'center', cursor: 'pointer',
                  }}>
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Seat input */}
          <div>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Seat Number (Optional)</div>
            <input value={seat} onChange={e => setSeat(e.target.value)}
              placeholder="e.g. 14"
              style={{
                width: '100%', background: C.card,
                border: `1.5px solid ${seat ? C.accent : C.border}`,
                color: C.text, outline: 'none', borderRadius: 12,
                padding: '12px 16px', fontSize: 14, fontWeight: 600,
                fontFamily: 'Barlow, sans-serif',
              }} />
          </div>

          <button onClick={() => setStep(3)} disabled={!block}
            style={{ ...(block ? accentBtn : disabledBtn), width: '100%', padding: 16, borderRadius: 14, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, fontWeight: 900, border: 'none', cursor: block ? 'pointer' : 'default', marginTop: 'auto' }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── STEP 3: ACCESSIBILITY ── */}
      {step === 3 && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>Step 3 of 3 · Optional</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 32, fontWeight: 900 }}>Accessibility<br />Needs</div>
            <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Personalises routes, facilities & info throughout.</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {ACCESS_OPTIONS.map(opt => {
              const active = needs.includes(opt.id)
              return (
                <button key={opt.id} onClick={() => toggleNeed(opt.id)}
                  style={{
                    background: active ? 'rgba(77,168,255,0.08)' : C.card,
                    border: `1.5px solid ${active ? '#4DA8FF' : C.border}`,
                    borderRadius: 12, padding: 12,
                    display: 'flex', alignItems: 'center', gap: 8,
                    textAlign: 'left', cursor: 'pointer', width: '100%',
                  }}>
                  <span style={{ fontSize: 20 }}>{opt.emoji}</span>
                  <span style={{ color: active ? '#4DA8FF' : C.text, fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>{opt.label}</span>
                </button>
              )
            })}
          </div>

          {needs.length > 0 && (
            <div style={{ background: 'rgba(77,168,255,0.08)', border: '1px solid rgba(77,168,255,0.25)', color: '#4DA8FF', borderRadius: 12, padding: 12, fontSize: 12, fontWeight: 600, lineHeight: 1.6 }}>
              {needs.map(id => ACCESS_OPTIONS.find(o => o.id === id)?.tip).filter(Boolean).join(' · ')}
            </div>
          )}

          {/* Buttons — always enabled, no disabled state here */}
          <div style={{ display: 'flex', gap: 12, marginTop: 'auto' }}>
            <button onClick={finish}
              style={{ ...dimBtn, flex: 1, padding: 16, borderRadius: 14, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 16, fontWeight: 900, cursor: 'pointer' }}>
              {loading ? '…' : 'Skip'}
            </button>
            <button onClick={finish}
              style={{ ...accentBtn, flex: 2, padding: 16, borderRadius: 14, fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, fontWeight: 900, border: 'none', cursor: 'pointer' }}>
              {loading ? 'Setting up…' : 'Enter →'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
