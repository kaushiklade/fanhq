import { C } from '../utils'

export default function AppHeader({ venue, block, seat, phase, setPhase, accessNeeds, onAccessClick, onSOSClick, onReset, darkMode, toggleTheme }) {
  const hasNeeds = accessNeeds?.length > 0

  return (
    <header style={{ borderBottom: `1px solid ${C.border}` }}
      className="flex justify-between items-center px-4 py-2.5 flex-shrink-0">
      <div className="flex items-center gap-2.5">
        {/* Reset */}
        <button onClick={onReset}
          style={{ color:'rgba(255,68,68,0.5)', border:'1px solid rgba(255,68,68,0.2)', fontSize:9, borderRadius:6, padding:'3px 7px', flexShrink:0 }}
          className="font-bold tracking-wide hidden sm:block">
          Reset
        </button>
        <div>
          <div style={{ color: C.muted }} className="text-[10px] font-bold tracking-wide uppercase truncate max-w-[160px]">
            {venue}{block ? ` · Block ${block}` : ''}{seat ? ` · ${seat}` : ''}
          </div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-[24px] font-black leading-none tracking-tight">
            Fan<span style={{ color: C.accent }}>HQ</span>
          </div>
        </div>
      </div>
      <div className="flex gap-1.5 items-center">
        {/* Phase pill */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}` }}
          className="flex gap-0.5 rounded-full p-0.5">
          {['pre','live','post'].map(p => (
            <button key={p} onClick={() => setPhase(p)}
              style={phase === p ? { background: C.accent, color: C.bg } : { color: C.muted }}
              className="px-2 py-1 rounded-full text-[9px] font-extrabold tracking-wide uppercase transition-all">
              {p === 'pre' ? 'PRE' : p === 'live' ? 'LIVE' : 'POST'}
            </button>
          ))}
        </div>
        {/* Theme toggle */}
        <button onClick={toggleTheme}
          style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.muted }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm">
          {darkMode ? '☀️' : '🌙'}
        </button>
        {/* Accessibility */}
        <button onClick={onAccessClick}
          style={{ background: hasNeeds ? 'rgba(77,168,255,0.15)' : C.surface, border: `1px solid ${hasNeeds ? '#4DA8FF' : C.border}`, color: hasNeeds ? '#4DA8FF' : C.muted }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm">
          ♿
        </button>
        {/* Bell */}
        <button onClick={onSOSClick}
          style={{ background: C.surface, border: `1px solid ${C.border}` }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm">
          🔔
        </button>
      </div>
    </header>
  )
}
