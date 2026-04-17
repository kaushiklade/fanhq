import { C, ACCESS_OPTIONS } from '../utils'

export default function AccessPanel({ needs, setNeeds, onClose }) {
  const toggle = (id) => {
    setNeeds(needs.includes(id) ? needs.filter(n => n !== id) : [...needs, id])
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col fade-in" style={{ background: C.bg }}>
      <div style={{ borderBottom: `1px solid ${C.border}` }} className="flex justify-between items-center px-5 py-4">
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-2xl font-black">
          Accessibility <span style={{ color: C.blue }}>Settings</span>
        </div>
        <button onClick={onClose} style={{ color: C.muted }} className="text-2xl leading-none">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
        <p style={{ color: C.muted }} className="text-sm">Select your needs — guidance personalises throughout the app.</p>
        {ACCESS_OPTIONS.map(opt => {
          const active = needs.includes(opt.id)
          return (
            <button key={opt.id} onClick={() => toggle(opt.id)}
              style={{
                background: active ? 'rgba(77,168,255,0.08)' : C.card,
                border: `1.5px solid ${active ? C.blue : C.border}`,
              }}
              className="rounded-xl2 p-4 flex gap-4 items-start text-left w-full transition-all">
              <span className="text-2xl">{opt.emoji}</span>
              <div>
                <div style={{ color: active ? C.blue : C.text }} className="font-bold text-sm">{opt.label}</div>
                <div style={{ color: C.muted }} className="text-xs mt-0.5 leading-relaxed">{opt.tip}</div>
              </div>
              <div className="ml-auto mt-0.5">
                <div style={{ background: active ? C.blue : C.border, width: 20, height: 20 }}
                  className="rounded-full flex items-center justify-center text-[10px] font-black text-white">
                  {active ? '✓' : ''}
                </div>
              </div>
            </button>
          )
        })}
      </div>
      <div className="p-5">
        <button onClick={onClose}
          style={{ background: C.accent, color: C.bg }}
          className="w-full py-4 rounded-xl2 font-condensed text-xl font-black tracking-wide">
          Done
        </button>
      </div>
    </div>
  )
}
