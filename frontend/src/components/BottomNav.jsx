const TABS = [
  { id:'home',      icon:'🏟️', label:'Home'      },
  { id:'sos',       icon:'🚨', label:'SOS'       },
  { id:'transport', icon:'🚇', label:'Transport'  },
  { id:'food',      icon:'🍽️', label:'Food'      },
  { id:'parking',   icon:'🅿️', label:'Parking'   },
  { id:'assistant', icon:'💬', label:'Assistant'  },
]

export default function BottomNav({ page, setPage }) {
  return (
    <nav style={{ background:'var(--surface)', borderTop:'1px solid var(--border)' }}
      className="flex justify-around pt-2.5 pb-safe pb-5 flex-shrink-0">
      {TABS.map(t => (
        <button key={t.id} onClick={() => setPage(t.id)}
          className="flex flex-col items-center gap-0.5 cursor-pointer min-w-0 px-1">
          <span className="text-xl leading-none">{t.icon}</span>
          <span style={{ color: page === t.id ? (t.id === 'sos' ? 'var(--red)' : 'var(--accent)') : 'var(--muted)' }}
            className="text-[9px] font-extrabold tracking-wide uppercase">{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
