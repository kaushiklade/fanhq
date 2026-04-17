import { PHASE_RANGES } from '../services/simulation'

const PHASE_STYLES = {
  pre:  { fill: 'var(--blue)',   label: 'PRE-MATCH',  bg: 'rgba(77,168,255,0.08)'  },
  live: { fill: 'var(--green)',  label: 'LIVE MATCH', bg: 'rgba(46,232,154,0.08)'  },
  post: { fill: 'var(--orange)', label: 'POST MATCH', bg: 'rgba(255,140,66,0.08)'  },
}

export default function SimBar({ tick, phase, onReset }) {
  const range  = PHASE_RANGES[phase] || PHASE_RANGES.pre
  const ps     = PHASE_STYLES[phase] || PHASE_STYLES.pre
  const tickInPhase = Math.max(0, tick - range.start)
  const progress    = Math.min((tickInPhase / Math.max(range.totalTicks - 1, 1)) * 100, 100)
  const secsLeft    = Math.max(0, (range.totalTicks - 1 - tickInPhase) * 6)

  return (
    <div style={{ background: ps.bg, borderBottom: '1px solid var(--border)', padding: '5px 16px 7px' }}
      className="flex-shrink-0">
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-2">
          {phase === 'live' && (
            <span className="live-dot inline-block w-1.5 h-1.5 rounded-full" style={{ background: ps.fill }} />
          )}
          <span style={{ color: ps.fill, fontFamily:"'Barlow Condensed',sans-serif" }}
            className="text-[11px] font-black tracking-widest">
            {ps.label}
          </span>
          <span style={{ color: 'var(--muted)' }} className="text-[10px] font-bold">
            {secsLeft > 0 ? `${secsLeft}s left` : 'transitioning…'}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          {/* Phase segment indicators */}
          <div className="flex gap-1 items-center">
            {['pre','live','post'].map(p => {
              const done = (p === 'pre' && (phase === 'live' || phase === 'post')) || (p === 'live' && phase === 'post')
              const active = p === phase
              return (
                <div key={p} style={{
                  width:  p === 'live' ? 24 : 12,
                  height: 4,
                  borderRadius: 2,
                  background: active ? ps.fill : done ? 'var(--dim)' : 'var(--border)',
                  transition: 'all 0.3s ease',
                }} />
              )
            })}
          </div>
          {/* Reset */}
          <button onClick={onReset}
            style={{ color:'var(--muted)', border:'1px solid var(--border)', borderRadius:6, fontSize:10, padding:'2px 7px' }}
            className="font-bold">
            ↺ Reset
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ background: 'var(--border)', borderRadius: 3, height: 3, overflow: 'hidden' }}>
        <div style={{
          width: `${progress}%`,
          background: ps.fill,
          height: '100%',
          borderRadius: 3,
          transition: 'width 0.5s ease',
        }} />
      </div>

      {/* Tick dots */}
      <div className="flex justify-between mt-1.5">
        {Array.from({ length: range.totalTicks }).map((_, i) => (
          <div key={i} style={{
            width: 3, height: 3, borderRadius: '50%',
            background: i <= tickInPhase ? ps.fill : 'var(--border)',
            opacity: i <= tickInPhase ? 1 : 0.4,
            transition: 'background 0.3s',
            flex: 1,
            margin: '0 0.5px',
          }} />
        ))}
      </div>
    </div>
  )
}
