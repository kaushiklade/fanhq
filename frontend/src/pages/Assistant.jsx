import { useState, useRef, useEffect } from 'react'
import { C, QUICK_PROMPTS } from '../utils'
import { useUserStore, useMatchStore } from '../store'
import { chatAPI } from '../services/api'

export default function Assistant() {
  const { venueId, block, seat, sessionId, accessNeeds, parkingToken, parkingZone } = useUserStore()
  const { phase, kpis, score } = useMatchStore()

  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hi! I'm your FanHQ assistant. Ask me about food, transport, accessibility, your parking, the score — anything. 🏏` }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const sendMessage = async (text) => {
    const msg = text || input
    if (!msg.trim() || typing) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: msg }])
    setTyping(true)

    try {
      const res = await chatAPI.send({
        venue_id: venueId,
        session_id: sessionId,
        message: msg,
        block, seat,
        parking_token: parkingToken,
        parking_zone: parkingZone,
        access_needs: accessNeeds,
        history: messages.slice(-8).map(m => ({
          role: m.role === 'bot' ? 'model' : 'user',
          parts: m.text,
        })),
      })
      setMessages(m => [...m, { role: 'bot', text: res.reply }])
    } catch {
      // Graceful fallback
      const fallback = getFallback(msg, { phase, kpis, score, block, parkingZone })
      setMessages(m => [...m, { role: 'bot', text: fallback }])
    }
    setTyping(false)
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>

      {/* Quick prompts */}
      <div className="flex gap-2 overflow-x-auto px-4 pt-3 pb-2 flex-shrink-0">
        {QUICK_PROMPTS.map(p => (
          <button key={p.label} onClick={() => sendMessage(p.text)}
            style={{ background:C.card, border:`1px solid ${C.border}`, color:C.dim, flexShrink:0 }}
            className="px-3 py-2 rounded-full text-[11px] font-bold whitespace-nowrap">
            {p.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:"8px 16px", display:"flex", flexDirection:"column", gap:12, minHeight:0 }}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} slide-up`}>
            <div style={{
              background: m.role === 'user' ? 'rgba(232,255,71,0.12)' : C.card,
              border: `1px solid ${m.role === 'user' ? 'rgba(232,255,71,0.25)' : C.border}`,
              maxWidth: '86%',
              borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
            }} className="px-4 py-3 text-sm font-medium leading-relaxed">
              {m.role === 'bot' && <span className="mr-1.5 text-base">🤖</span>}
              {m.text}
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex justify-start">
            <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:'14px 14px 14px 4px' }}
              className="px-4 py-3 flex gap-1.5 items-center">
              {[0,1,2].map(i => (
                <span key={i} className={`typing-dot w-2 h-2 rounded-full`} style={{ background:C.muted }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ background:C.surface, borderTop:`1px solid ${C.border}` }}
        className="flex gap-2 p-3 flex-shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Ask anything about your match day…"
          style={{ background:C.card, border:`1px solid ${C.border}`, color:C.text, outline:'none', fontFamily:'Barlow,sans-serif', flex:1, borderRadius:12 }}
          className="px-4 py-3 text-sm font-medium"
        />
        <button onClick={() => sendMessage()}
          disabled={typing || !input.trim()}
          style={{ background: !typing && input.trim() ? C.accent : C.border, color: !typing && input.trim() ? C.bg : C.muted, borderRadius:12 }}
          className="px-4 py-3 text-xs font-black transition-all">
          Send
        </button>
      </div>
    </div>
  )
}

// ── Offline fallback responses ────────────────────────────────────────────────
function getFallback(msg, { phase, kpis, score, block, parkingZone }) {
  const m = msg.toLowerCase()
  if (m.includes('score') || m.includes('match'))
    return `${score.team1} ${score.score1} vs ${score.team2} ${score.score2}. ${score.status}`
  if (m.includes('gate'))
    return `Current gate wait is ${kpis.gates} minutes. Gate 1 North is nearest to Block ${block || 'A'} — ${kpis.gates > 8 ? 'try Gate 4 VIP, slightly shorter queue.' : 'queue is moving well.'}`
  if (m.includes('food') || m.includes('eat'))
    return `Food wait is ${kpis.food} minutes. Nearest stall to Block ${block || 'A'} is Mumbai Bites — Veg & Jain options. Street Eats has non-veg.`
  if (m.includes('beer') || m.includes('drink') || m.includes('alcohol'))
    return `Bar & Spirits is in Block B Level 1 — ${kpis.food} min wait. 18+ ID required at counter.`
  if (m.includes('washroom') || m.includes('toilet'))
    return `Nearest washroom to Block ${block || 'A'} is at Block A Level 1 — ${kpis.washroom} min wait. Accessible washroom available.`
  if (m.includes('park') || m.includes('car'))
    return `Your car is in Zone ${parkingZone || 'B'}, Row 3, Slot 14. Parking is ${kpis.parking}% full right now.`
  if (m.includes('exit') || m.includes('metro') || m.includes('transport'))
    return `Metro wait is ${kpis.metro} minutes — fastest exit. Cab zone East has a ×1.4 surge. Auto stand is at Gate 1.`
  if (m.includes('wheelchair') || m.includes('access'))
    return `Gate 1, 2 & 4 are wheelchair accessible. Lift at Block A & D. Accessible washroom at Block A Level 1. Companion desk at Gate 1.`
  if (m.includes('sos') || m.includes('help') || m.includes('emergency'))
    return `Please use the SOS tab immediately for emergency help. A coordinator will be with you in minutes.`
  return `I'm your FanHQ assistant. Current phase: ${phase}. Ask me about food, gates, transport, parking, accessibility or the score!`
}
