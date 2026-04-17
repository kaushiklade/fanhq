import { useState } from 'react'
import { C, VENUES } from '../utils'
import { useUserStore, useMatchStore } from '../store'
import { Card, SectionHead, Spinner } from '../components/UI'
import { chatAPI } from '../services/api'
import { parkingColor } from '../utils'
import VenueMap from '../components/VenueMap'

const ZONES   = ['A','B','C','D']
const LEVELS  = ['Ground','Level 1','Level 2','Basement']
const SUGGESTED = ['How do I get to my car?','Zone status','Best exit route','Parking congestion']

// Directions template by zone
const DIRECTIONS_MAP = {
  A: ['Exit via your block staircase to Ground Floor','Follow yellow arrows → Security Check Point','Exit Gate 1 North — turn right','Walk 60m along boundary wall','Enter Parking Zone A via Gate PA-1'],
  B: ['Exit via your block staircase to Ground Floor','Follow green arrows → Gate 2 East','Exit stadium via Gate 2','Turn left, walk 80m','Enter Parking Zone B via Gate PB-1'],
  C: ['Exit via your block staircase','Follow signs → Gate 3 South exit','Exit stadium, cross pedestrian lane','Walk 100m south','Parking Zone C — main entrance'],
  D: ['Exit via your block staircase','Head toward Gate 4 VIP exit','Exit stadium boundary','Walk 50m, turn right','Parking Zone D — Gate PD-2'],
}

export default function Parking() {
  const {
    venueId, block, sessionId, accessNeeds,
    parkingZone, parkingRow, parkingSlot, parkingLevel, parkingLat, parkingLng, parkingNote,
    setParking,
  } = useUserStore()
  const { phase, kpis } = useMatchStore()

  const [subTab, setSubTab]   = useState('directions')
  const [showForm, setShowForm] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! Log where you parked and I can guide you back after the match. 🚗' }
  ])
  const [input, setInput]   = useState('')
  const [typing, setTyping] = useState(false)

  // Parking form state
  const [fZone,  setFZone]  = useState('B')
  const [fRow,   setFRow]   = useState('')
  const [fSlot,  setFSlot]  = useState('')
  const [fLevel, setFLevel] = useState('Ground')
  const [fNote,  setFNote]  = useState('')

  const hasParking = !!parkingZone
  const hasWheel   = accessNeeds.includes('wheelchair')

  const saveParking = () => {
    setParking({ zone: fZone, row: fRow, slot: fSlot, level: fLevel, note: fNote })
    setShowForm(false)
    setMessages([{ role: 'bot', text: `Got it! Your car is in Zone ${fZone}, Row ${fRow || '—'}, Slot ${fSlot || '—'} (${fLevel}). I'll guide you back after the match. 🚗` }])
  }

  const mapsLink = (zone) => {
    // Link to parking area near venue (approximate coords per zone)
    const venueCoords = { wankhede:'18.9388,72.8258', nm_stadium:'23.0902,72.0601', chinnaswamy:'12.9788,77.5996' }
    const base = venueCoords[venueId] || venueCoords.wankhede
    return `https://www.google.com/maps/search/parking+zone+${zone}/@${base},17z`
  }

  const sendChat = async (text) => {
    const msg = text || input
    if (!msg.trim()) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: msg }])
    setTyping(true)
    try {
      const res = await chatAPI.send({
        venue_id: venueId, session_id: sessionId, message: msg, block,
        parking_zone: parkingZone, access_needs: accessNeeds,
        history: messages.slice(-6).map(m => ({ role: m.role === 'bot' ? 'model' : 'user', parts: m.text }))
      })
      setMessages(m => [...m, { role: 'bot', text: res.reply }])
    } catch {
      const fallback = hasParking
        ? `Your car is in Zone ${parkingZone}, Row ${parkingRow || '—'}, Slot ${parkingSlot || '—'} (${parkingLevel}). ${phase === 'post' ? 'Parking is ' + kpis.parking + '% full — exits clearing now.' : ''}`
        : 'Please log your parking details first using the Log My Car button.'
      setMessages(m => [...m, { role: 'bot', text: fallback }])
    }
    setTyping(false)
  }

  const zoneOccupancy = {
    A: Math.max(5, kpis.parking - 5),
    B: Math.min(100, kpis.parking),
    C: Math.max(5, kpis.parking - 12),
    D: Math.max(5, kpis.parking - 20),
  }

  const directions = DIRECTIONS_MAP[parkingZone] || DIRECTIONS_MAP['B']

  // ── POST MATCH view ──────────────────────────────────────────────────────
  if (phase === 'post' && hasParking) {
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Hero card — find your car */}
        <div style={{ background:'var(--score-grad)', border:`1px solid ${C.green}44` }}
          className="rounded-xl3 p-4 slide-up">
          <div style={{ color:C.green }} className="text-[10px] font-extrabold tracking-widest uppercase mb-2">🚗 Time to head home</div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-2xl font-black mb-3">Your Car</div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[['Zone', parkingZone],['Row', parkingRow || '—'],['Slot', parkingSlot || '—'],['Level', parkingLevel]].map(([l,v]) => (
              <div key={l} style={{ background:'rgba(255,255,255,0.04)', borderRadius:10 }} className="px-3 py-2">
                <div style={{ color:C.muted }} className="text-[9px] font-extrabold tracking-widest uppercase">{l}</div>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-xl font-black">{v}</div>
              </div>
            ))}
          </div>
          {parkingNote && (
            <div style={{ color:C.dim }} className="text-xs mb-3">📝 {parkingNote}</div>
          )}
          {/* Google Maps link */}
          <a href={mapsLink(parkingZone)} target="_blank" rel="noopener noreferrer"
            style={{ background:C.green, color:C.bg, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'14px', fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:18, letterSpacing:1, textDecoration:'none' }}>
            📍 Navigate to Zone {parkingZone} in Maps
          </a>
          <div style={{ color:C.muted }} className="text-[10px] text-center mt-2">Opens Google Maps with walking directions</div>
        </div>

        {/* Zone congestion */}
        <div>
          <SectionHead title="Zone Congestion" sub="Exit when your zone clears" />
          <div className="flex flex-col gap-2">
            {ZONES.map(z => {
              const occ = Math.max(0, Math.min(100, zoneOccupancy[z]))
              const c = parkingColor(occ)
              const isYours = z === parkingZone
              return (
                <div key={z} style={{ background: isYours ? 'rgba(46,232,154,0.05)' : C.card, border:`1px solid ${isYours ? C.green : C.border}` }}
                  className="rounded-xl2 p-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2">
                      <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:17 }}>Zone {z}</span>
                      {isYours && <span style={{ background:C.green, color:C.bg }} className="text-[9px] font-black px-2 py-0.5 rounded-full">YOUR CAR</span>}
                    </div>
                    <span style={{ color:c.color }} className="text-sm font-extrabold">{occ}%</span>
                  </div>
                  <div style={{ background:C.border, borderRadius:3, height:5, overflow:'hidden' }}>
                    <div style={{ width:`${occ}%`, background:c.color, height:'100%', transition:'width 0.6s ease', borderRadius:3 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Step-by-step */}
        <div>
          <SectionHead title="Walking Directions" sub={`Block ${block} → Zone ${parkingZone}`} />
          {directions.map((step, i) => (
            <div key={i} style={{ background:C.card, border:`1px solid ${C.border}` }}
              className="rounded-xl2 p-3 flex gap-3 items-start mb-2">
              <div style={{ background:C.green, color:C.bg, minWidth:22, height:22 }}
                className="rounded-full flex items-center justify-center font-black text-xs">{i + 1}</div>
              <div className="text-sm font-semibold leading-snug">{step}</div>
            </div>
          ))}
          <div style={{ color:C.muted, fontStyle:'italic' }} className="text-[11px] mt-1">
            Then find Row {parkingRow || '—'}, Slot {parkingSlot || '—'}
          </div>
        </div>
      </div>
    )
  }

  // ── No parking logged yet ────────────────────────────────────────────────
  if (!hasParking) {
    return (
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {!showForm ? (
          <div className="flex flex-col items-center gap-5 py-8 slide-up">
            <div className="text-5xl">🅿️</div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-2xl font-black text-center">
              Where did you park?
            </div>
            <div style={{ color:C.muted }} className="text-sm text-center leading-relaxed max-w-[260px]">
              Log your parking spot now — after the match we'll navigate you straight back to your car.
            </div>
            <button onClick={() => setShowForm(true)}
              style={{ background:C.accent, color:C.bg }}
              className="w-full py-4 rounded-xl2 font-condensed text-xl font-black tracking-wide">
              Log My Car 🚗
            </button>
            <div style={{ color:C.muted }} className="text-xs text-center">
              Takes 15 seconds · Helps a lot at exit time
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 slide-up">
            <button onClick={() => setShowForm(false)} style={{ color:C.muted }} className="text-xs font-bold text-left">← Cancel</button>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-2xl font-black">Log Your Parking</div>

            {/* Zone */}
            <div>
              <div style={{ color:C.muted }} className="text-[11px] font-extrabold tracking-wide uppercase mb-2">Parking Zone</div>
              <div className="grid grid-cols-4 gap-2">
                {ZONES.map(z => (
                  <button key={z} onClick={() => setFZone(z)}
                    style={{ background: fZone === z ? 'rgba(232,255,71,0.1)' : C.card, border:`1.5px solid ${fZone === z ? C.accent : C.border}`, color: fZone === z ? C.accent : C.muted, fontFamily:"'Barlow Condensed',sans-serif" }}
                    className="py-3 rounded-xl font-black text-xl text-center">
                    {z}
                  </button>
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <div style={{ color:C.muted }} className="text-[11px] font-extrabold tracking-wide uppercase mb-2">Level</div>
              <div className="grid grid-cols-2 gap-2">
                {LEVELS.map(l => (
                  <button key={l} onClick={() => setFLevel(l)}
                    style={{ background: fLevel === l ? 'rgba(232,255,71,0.08)' : C.card, border:`1.5px solid ${fLevel === l ? C.accent : C.border}`, color: fLevel === l ? C.accent : C.muted }}
                    className="py-2.5 rounded-xl text-xs font-bold">
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Row + Slot */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div style={{ color:C.muted }} className="text-[11px] font-extrabold tracking-wide uppercase mb-2">Row (optional)</div>
                <input value={fRow} onChange={e => setFRow(e.target.value)} placeholder="e.g. 3"
                  style={{ background:C.card, border:`1.5px solid ${fRow ? C.accent : C.border}`, color:C.text, outline:'none', width:'100%', fontFamily:'Barlow,sans-serif', borderRadius:10 }}
                  className="px-3 py-2.5 text-sm font-semibold" />
              </div>
              <div>
                <div style={{ color:C.muted }} className="text-[11px] font-extrabold tracking-wide uppercase mb-2">Slot (optional)</div>
                <input value={fSlot} onChange={e => setFSlot(e.target.value)} placeholder="e.g. 14"
                  style={{ background:C.card, border:`1.5px solid ${fSlot ? C.accent : C.border}`, color:C.text, outline:'none', width:'100%', fontFamily:'Barlow,sans-serif', borderRadius:10 }}
                  className="px-3 py-2.5 text-sm font-semibold" />
              </div>
            </div>

            {/* Note */}
            <div>
              <div style={{ color:C.muted }} className="text-[11px] font-extrabold tracking-wide uppercase mb-2">Note (optional)</div>
              <input value={fNote} onChange={e => setFNote(e.target.value)} placeholder="e.g. Near pillar 3, red signage"
                style={{ background:C.card, border:`1.5px solid ${fNote ? C.accent : C.border}`, color:C.text, outline:'none', width:'100%', fontFamily:'Barlow,sans-serif', borderRadius:10 }}
                className="px-3 py-2.5 text-sm font-semibold" />
            </div>

            {hasWheel && (
              <div style={{ background:'rgba(77,168,255,0.08)', border:`1px solid rgba(77,168,255,0.25)`, color:C.blue }}
                className="rounded-xl2 p-3 text-xs font-bold">
                ♿ Accessible bays are marked with blue signs — usually near zone entrance
              </div>
            )}

            <button onClick={saveParking}
              style={{ background:C.accent, color:C.bg }}
              className="w-full py-4 rounded-xl2 font-condensed text-xl font-black tracking-wide">
              Save Parking Spot ✓
            </button>
          </div>
        )}
      </div>
    )
  }

  // ── Parking logged — normal view (PRE / LIVE) ────────────────────────────
  return (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Token Card */}
      <div style={{ background:'var(--token-grad)', border:'1px solid rgba(77,168,255,0.2)' }}
        className="rounded-xl3 p-4 relative">
        <div style={{ color:C.muted }} className="text-[10px] font-extrabold tracking-widest uppercase mb-2">My Parking</div>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex gap-4">
              {[['Zone', parkingZone],['Row', parkingRow || '—'],['Slot', parkingSlot || '—'],['Level', parkingLevel]].map(([l,v]) => (
                <div key={l}>
                  <div style={{ color:C.muted }} className="text-[9px] font-extrabold tracking-widest uppercase">{l}</div>
                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-xl font-black">{v}</div>
                </div>
              ))}
            </div>
            {parkingNote && <div style={{ color:C.dim }} className="text-xs mt-2">📝 {parkingNote}</div>}
          </div>
          <button onClick={() => setShowForm(true)} style={{ color:C.muted, fontSize:10, border:`1px solid ${C.border}`, borderRadius:8, padding:'4px 8px' }} className="font-bold">Edit</button>
        </div>
        {hasWheel && (
          <div style={{ background:'rgba(77,168,255,0.12)', color:C.blue }} className="rounded-lg px-3 py-1.5 text-[11px] font-bold mt-3">
            ♿ Accessible bay — near Zone {parkingZone} entrance
          </div>
        )}
        <div style={{ color:C.orange }} className="text-[11px] font-bold mt-3">
          🚗 After the match, come here for navigation to your car
        </div>
      </div>

      {/* Edit form overlay */}
      {showForm && (
        <div style={{ background:C.card, border:`1px solid ${C.border}` }} className="rounded-xl2 p-4 flex flex-col gap-3 slide-up">
          <div className="flex justify-between">
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif" }} className="text-lg font-black">Update Parking</div>
            <button onClick={() => setShowForm(false)} style={{ color:C.muted }}>✕</button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ZONES.map(z => (
              <button key={z} onClick={() => setFZone(z)}
                style={{ background: fZone === z ? 'rgba(232,255,71,0.1)' : C.surface, border:`1.5px solid ${fZone === z ? C.accent : C.border}`, color: fZone === z ? C.accent : C.muted, fontFamily:"'Barlow Condensed',sans-serif" }}
                className="py-2 rounded-lg font-black text-lg text-center">{z}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input value={fRow} onChange={e => setFRow(e.target.value)} placeholder="Row"
              style={{ background:C.surface, border:`1px solid ${C.border}`, color:C.text, outline:'none', fontFamily:'Barlow,sans-serif', borderRadius:8 }}
              className="px-3 py-2 text-sm font-semibold" />
            <input value={fSlot} onChange={e => setFSlot(e.target.value)} placeholder="Slot"
              style={{ background:C.surface, border:`1px solid ${C.border}`, color:C.text, outline:'none', fontFamily:'Barlow,sans-serif', borderRadius:8 }}
              className="px-3 py-2 text-sm font-semibold" />
          </div>
          <button onClick={saveParking} style={{ background:C.accent, color:C.bg }} className="py-3 rounded-xl font-condensed text-lg font-black">Update ✓</button>
        </div>
      )}

      {/* Sub-tabs */}
      <div style={{ background:C.surface, border:`1px solid ${C.border}` }} className="flex rounded-xl p-1 gap-1">
        {[['directions','Directions'],['map','Zone Map'],['chat','Assistant']].map(([id,label]) => (
          <button key={id} onClick={() => setSubTab(id)}
            style={{ background: subTab === id ? C.accent : 'transparent', color: subTab === id ? C.bg : C.muted }}
            className="flex-1 py-2 rounded-lg text-[11px] font-extrabold transition-all">{label}</button>
        ))}
      </div>

      {/* Directions */}
      {subTab === 'directions' && (
        <div className="flex flex-col gap-2 slide-up">
          <SectionHead title="Step-by-Step" sub={`Block ${block} → Zone ${parkingZone}`} />
          {directions.map((step, i) => (
            <div key={i} style={{ background:C.card, border:`1px solid ${C.border}` }} className="rounded-xl2 p-3 flex gap-3 items-start">
              <div style={{ background:C.accent, color:C.bg, minWidth:22, height:22 }} className="rounded-full flex items-center justify-center font-black text-xs">{i+1}</div>
              <div className="text-sm font-semibold leading-snug">{step}</div>
            </div>
          ))}
        </div>
      )}

      {/* Zone Map */}
      {subTab === 'map' && (
        <div className="flex flex-col gap-3 slide-up">
          <VenueMap venueId={venueId} userBlock={block} />
          <SectionHead title="Zone Occupancy" />
          {ZONES.map(z => {
            const occ = Math.max(0, Math.min(100, zoneOccupancy[z]))
            const c = parkingColor(occ)
            const isYours = z === parkingZone
            return (
              <div key={z} style={{ background: isYours ? 'rgba(232,255,71,0.04)' : C.card, border:`1px solid ${isYours ? C.accent : C.border}` }} className="rounded-xl2 p-3">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:17 }}>Zone {z}</span>
                    {isYours && <span style={{ background:C.accent, color:C.bg }} className="text-[9px] font-black px-2 py-0.5 rounded-full">YOUR CAR</span>}
                  </div>
                  <span style={{ color:c.color }} className="text-sm font-extrabold">{occ}%</span>
                </div>
                <div style={{ background:C.border, borderRadius:3, height:5, overflow:'hidden' }}>
                  <div style={{ width:`${occ}%`, background:c.color, height:'100%', transition:'width 0.6s ease', borderRadius:3 }} />
                </div>
                <div style={{ color:C.muted }} className="text-[11px] mt-1">{Math.round((100-occ)*2)} free slots</div>
              </div>
            )
          })}
        </div>
      )}

      {/* Chat */}
      {subTab === 'chat' && (
        <div className="flex flex-col gap-3 slide-up">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {SUGGESTED.map(s => (
              <button key={s} onClick={() => sendChat(s)} style={{ background:C.card, border:`1px solid ${C.border}`, color:C.dim, flexShrink:0 }}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold">{s}</button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {messages.map((m, i) => (
              <div key={i} style={{ background: m.role==='user' ? 'rgba(232,255,71,0.12)' : C.card, border:`1px solid ${m.role==='user' ? 'rgba(232,255,71,0.2)' : C.border}`, alignSelf: m.role==='user' ? 'flex-end' : 'flex-start', maxWidth:'85%' }}
                className="rounded-xl2 px-3.5 py-2.5 text-sm font-semibold leading-relaxed">
                {m.role==='bot' && <span className="mr-1.5">🤖</span>}{m.text}
              </div>
            ))}
            {typing && (
              <div style={{ background:C.card, border:`1px solid ${C.border}`, alignSelf:'flex-start' }} className="rounded-xl2 px-4 py-3 flex gap-1">
                {[0,1,2].map(i => <span key={i} className="typing-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background:C.muted }} />)}
              </div>
            )}
          </div>
          <div style={{ background:C.surface, border:`1px solid ${C.border}` }} className="flex gap-2 rounded-xl2 p-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && sendChat()}
              placeholder="Ask about your parking…"
              style={{ background:'transparent', color:C.text, outline:'none', fontFamily:'Barlow,sans-serif', flex:1 }}
              className="text-sm px-2 font-medium" />
            <button onClick={() => sendChat()} style={{ background:C.accent, color:C.bg, borderRadius:10 }} className="px-4 py-2 text-xs font-black">Send</button>
          </div>
        </div>
      )}
    </div>
  )
}
