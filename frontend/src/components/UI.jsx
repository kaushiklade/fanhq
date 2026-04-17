import { C, waitColor, parkingColor, DIET_COLORS } from '../utils'

// ── WaitBadge ──────────────────────────────────────────────────────────────
export function WaitBadge({ min, label }) {
  const c = waitColor(min)
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
      className="px-3 py-1 rounded-full text-xs font-extrabold whitespace-nowrap">
      {label || `${min} min`}
    </span>
  )
}

// ── ParkingBadge ───────────────────────────────────────────────────────────
export function ParkingBadge({ pct }) {
  const c = parkingColor(pct)
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
      className="px-3 py-1 rounded-full text-xs font-extrabold whitespace-nowrap">
      {pct}%
    </span>
  )
}

// ── DietTag ────────────────────────────────────────────────────────────────
export function DietTag({ tag, small }) {
  const d = DIET_COLORS[tag]
  if (!d) return null
  return (
    <span style={{ background: d.bg, color: d.color }}
      className={`rounded-full font-bold ${small ? 'text-[9px] px-2 py-0.5' : 'text-[10px] px-2 py-0.5'}`}>
      {d.label}
    </span>
  )
}

// ── SectionHead ────────────────────────────────────────────────────────────
export function SectionHead({ title, sub }) {
  return (
    <div className="mb-2.5">
      <div style={{ color: C.accent }} className="font-condensed text-[13px] font-black tracking-widest uppercase">{title}</div>
      {sub && <div style={{ color: C.muted }} className="text-[11px] mt-0.5">{sub}</div>}
    </div>
  )
}

// ── Card ───────────────────────────────────────────────────────────────────
export function Card({ children, onClick, style, className = '' }) {
  return (
    <div onClick={onClick}
      style={{ background: C.card, border: `1px solid ${C.border}`, ...style }}
      className={`rounded-xl2 p-3.5 ${onClick ? 'cursor-pointer active:opacity-80' : ''} ${className}`}>
      {children}
    </div>
  )
}

// ── LiveDot ────────────────────────────────────────────────────────────────
export function LiveDot() {
  return <span className="live-dot inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: C.green }} />
}

// ── KPI Dot ───────────────────────────────────────────────────────────────
export function KPIDot({ val, isPct }) {
  const c = isPct ? parkingColor(val) : waitColor(val)
  return <span className="w-2 h-2 rounded-full inline-block" style={{ background: c.color }} />
}

// ── AccessBanner ──────────────────────────────────────────────────────────
export function AccessBanner({ needs }) {
  if (!needs?.length) return null
  const labels = needs.map(n => ({
    wheelchair: '♿ Wheelchair', visual: '👁️ Visual', hearing: '🦻 Hearing',
    elderly: '🧓 Elderly', pram: '🍼 Pram', cognitive: '🧠 Sensory',
  }[n] || n)).join(' · ')
  return (
    <div style={{ background: 'rgba(77,168,255,0.08)', border: `1px solid rgba(77,168,255,0.25)`, color: C.blue }}
      className="rounded-xl2 p-3 text-xs font-bold leading-relaxed">
      {labels} — personalised guidance active
    </div>
  )
}

// ── SOSStrip ──────────────────────────────────────────────────────────────
export function SOSStrip({ onPress }) {
  return (
    <button onClick={onPress} style={{ background: C.red }}
      className="w-full flex justify-between items-center px-5 py-2.5 cursor-pointer flex-shrink-0">
      <span className="text-white text-xs font-extrabold tracking-widest">🚨 EMERGENCY? GET HELP INSTANTLY</span>
      <span className="text-white font-bold">›</span>
    </button>
  )
}

// ── Empty State ────────────────────────────────────────────────────────────
export function EmptyState({ emoji, text }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8" style={{ color: C.muted }}>
      <div className="text-3xl">{emoji}</div>
      <div className="text-sm font-semibold text-center">{text}</div>
    </div>
  )
}

// ── Spinner ────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex justify-center py-6">
      <div style={{ border: `2px solid ${C.border}`, borderTop: `2px solid ${C.accent}` }}
        className="w-6 h-6 rounded-full animate-spin" />
    </div>
  )
}

// ── WaitLegend ─────────────────────────────────────────────────────────────
export function WaitLegend() {
  const items = [
    { color: C.green,  label: '< 2 min',  bg: 'rgba(46,232,154,0.15)'  },
    { color: C.accent, label: '2–5 min',  bg: 'rgba(232,255,71,0.15)'  },
    { color: C.orange, label: '5–10 min', bg: 'rgba(255,140,66,0.15)'  },
    { color: C.red,    label: '10+ min',  bg: 'rgba(255,68,68,0.15)'   },
  ]
  return (
    <div className="wait-legend">
      <span style={{ color: C.muted, fontSize: 10, fontWeight: 700 }}>Wait:</span>
      {items.map(i => (
        <div key={i.label} className="wait-legend-item">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: i.color, display:'inline-block' }} />
          {i.label}
        </div>
      ))}
    </div>
  )
}
