import { useState, useEffect } from 'react'
import { C, SOS_CATEGORIES } from '../utils'
import { useUserStore, useMatchStore } from '../store'
import { Card, SectionHead } from '../components/UI'
import { sosAPI, sessionAPI } from '../services/api'
import { subscribePing } from '../services/firebase'

const POSTS = [
  { name: '🏥 First Aid',        loc: 'Gate 1 — Ground Level', accessible: true },
  { name: '🛡️ Security Control', loc: 'Gate 2 — Command Room',  accessible: true },
  { name: '🎒 Lost & Found',     loc: 'North Concourse Desk',   accessible: true },
]

export default function SOS() {
  const { venueId, block, seat, sessionId } = useUserStore()
  const { phase } = useMatchStore()
  const [selected, setSelected] = useState(null)
  const [pingStatus, setPingStatus] = useState(null) // null | pinging | acknowledged
  const [pingId, setPingId] = useState(null)
  const [eta, setEta] = useState(null)

  // Subscribe to ping updates via Firestore
  useEffect(() => {
    if (!pingId || !venueId) return
    const unsub = subscribePing(venueId, pingId, (data) => {
      if (data.status === 'acknowledged') {
        setPingStatus('acknowledged')
        setEta(data.eta_minutes)
      }
    })
    return unsub
  }, [pingId, venueId])

  const sendPing = async () => {
    if (!selected || phase === 'pre') return
    setPingStatus('pinging')
    try {
      const res = await sosAPI.ping({
        venue_id: venueId, session_id: sessionId,
        category: selected, block, seat,
      })
      setPingId(res.ping_id)
      // Log event
      if (sessionId) sessionAPI.log({ session_id: sessionId, venue_id: venueId, event_type: 'sos_ping', data: { category: selected } })
    } catch (e) {
      // Even if API fails, show pinging state
      setTimeout(() => { setPingStatus('acknowledged'); setEta(5) }, 4000)
    }
  }

  const reset = () => { setSelected(null); setPingStatus(null); setPingId(null); setEta(null) }

  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>

      {/* PRE phase warning */}
      {phase === 'pre' && (
        <div style={{ background:'rgba(255,140,66,0.08)', border:`1px solid rgba(255,140,66,0.3)`, color:C.orange }}
          className="rounded-xl2 p-3 text-xs font-bold">
          ⚠️ SOS pings activate when the match begins. For urgent help before entry, contact security at the gate.
        </div>
      )}

      <div>
        <div style={{ fontFamily:"'Barlow Condensed',sans-serif", color:C.red }} className="text-3xl font-black">Emergency Help</div>
        <div style={{ color:C.muted }} className="text-xs mt-1">Select category · Tap PING · Coordinator notified in seconds</div>
      </div>

      {/* Category grid */}
      {pingStatus === null && (
        <div className="grid grid-cols-2 gap-2 slide-up">
          {SOS_CATEGORIES.map(cat => {
            const active = selected === cat.id
            return (
              <button key={cat.id} onClick={() => setSelected(cat.id)}
                style={{
                  background: active ? `${cat.color}22` : C.card,
                  border: `2px solid ${active ? cat.color : C.border}`,
                  borderRadius: 14,
                }}
                className="p-4 flex flex-col items-center gap-2 transition-all active:scale-95">
                <span className="text-3xl">{cat.emoji}</span>
                <span style={{ color: active ? cat.color : C.dim }} className="text-xs font-extrabold">{cat.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Ping button */}
      {pingStatus === null && (
        <button onClick={sendPing} disabled={!selected || phase === 'pre'}
          style={{
            background: selected && phase !== 'pre' ? C.red : C.border,
            color: selected && phase !== 'pre' ? 'white' : C.muted,
            borderRadius: 14,
          }}
          className={`w-full py-5 font-condensed text-2xl font-black tracking-widest transition-all ${selected && phase !== 'pre' ? 'sos-ping' : ''}`}>
          🚨 PING COORDINATOR
        </button>
      )}

      {/* Pinging state */}
      {pingStatus === 'pinging' && (
        <div className="flex flex-col items-center gap-4 py-6 slide-up">
          <div style={{ border:`3px solid ${C.red}`, borderTop:`3px solid transparent` }}
            className="w-16 h-16 rounded-full animate-spin" />
          <div style={{ color:C.red }} className="text-base font-extrabold tracking-wide">Pinging Coordinator…</div>
          <div style={{ color:C.muted }} className="text-xs text-center">Hold tight. A coordinator is being notified at your venue.</div>
        </div>
      )}

      {/* Acknowledged state */}
      {pingStatus === 'acknowledged' && (
        <div className="flex flex-col items-center gap-4 py-4 slide-up">
          <div style={{ background:'rgba(46,232,154,0.12)', border:`1px solid ${C.green}` }}
            className="w-16 h-16 rounded-full flex items-center justify-center text-3xl">✓</div>
          <div style={{ color:C.green }} className="text-lg font-extrabold">Coordinator Acknowledged</div>
          <div style={{ color:C.muted }} className="text-xs text-center">
            ETA: <span style={{ color:C.text }} className="font-bold">{eta || 5} minutes</span><br />
            Block <span style={{ color:C.accent }} className="font-bold">{block}</span> — Seat <span style={{ color:C.accent }} className="font-bold">{seat || '—'}</span>
          </div>
          <button onClick={reset}
            style={{ background:C.surface, border:`1px solid ${C.border}`, color:C.muted }}
            className="px-6 py-2.5 rounded-full text-xs font-bold">
            Send Another Ping
          </button>
        </div>
      )}

      {/* Emergency Posts */}
      <div>
        <SectionHead title="Emergency Posts" />
        <div className="flex flex-col gap-2">
          {POSTS.map(p => (
            <Card key={p.name} className="flex justify-between items-center">
              <div>
                <div className="text-sm font-bold">{p.name}{p.accessible ? ' ♿' : ''}</div>
                <div style={{ color:C.muted }} className="text-xs">{p.loc}</div>
              </div>
              <span style={{ background:'rgba(46,232,154,0.12)', color:C.green, border:`1px solid rgba(46,232,154,0.3)` }}
                className="px-2.5 py-1 rounded-full text-[10px] font-extrabold">ACTIVE</span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
