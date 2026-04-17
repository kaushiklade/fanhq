import { useState, useEffect, useRef } from 'react'
import { useUserStore, useMatchStore } from './store'
import { subscribeKPIs, subscribePhase, signInAnon, onAuthChange } from './services/firebase'
import { getTickData, TOTAL_TICKS, TICK_INTERVAL } from './services/simulation'
import AppHeader from './components/AppHeader'
import BottomNav from './components/BottomNav'
import AccessPanel from './components/AccessPanel'
import SimBar from './components/SimBar'
import { SOSStrip } from './components/UI'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import SOS from './pages/SOS'
import Transport from './pages/Transport'
import Food from './pages/Food'
import Parking from './pages/Parking'
import Assistant from './pages/Assistant'

export default function App() {
  const { onboarded, venueId, venueName, block, seat, accessNeeds, setNeeds, setUid, reset } = useUserStore()
  const { phase, setPhase, setKPIs, setScore } = useMatchStore()

  const [page, setPage]         = useState('home')
  const [showAccess, setAccess] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [simTick, setSimTick]   = useState(0)
  const tickRef  = useRef(0)
  const timerRef = useRef(null)

  // ── Theme ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem('fanhq-theme')
    const isDark = saved ? saved === 'dark' : true
    setDarkMode(isDark)
    document.documentElement.classList.toggle('light', !isDark)
  }, [])

  const toggleTheme = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('light', !next)
    localStorage.setItem('fanhq-theme', next ? 'dark' : 'light')
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    onAuthChange(u => { if (u) setUid(u.uid); else signInAnon().then(uid => uid && setUid(uid)) })
  }, [])

  // ── Firestore ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!venueId) return
    const u1 = subscribeKPIs(venueId, d => { if (d?.tick !== undefined) setKPIs(d) })
    const u2 = subscribePhase(venueId, d => { if (d?.phase) setPhase(d.phase, d.tick || 0) })
    return () => { u1(); u2() }
  }, [venueId])

  // ── Simulation ────────────────────────────────────────────────────────────
  const applyTick = (tick) => {
    const d = getTickData(tick)
    setSimTick(tick)
    setPhase(d.phase, tick)
    setKPIs({ gates:d.gates, food:d.food, washroom:d.washroom, parking:d.parking, metro:d.metro, tick })
    setScore(d.score)
  }

  const startLoop = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      tickRef.current = (tickRef.current + 1) % TOTAL_TICKS
      applyTick(tickRef.current)
    }, TICK_INTERVAL)
  }

  const resetSim = () => {
    clearInterval(timerRef.current)
    tickRef.current = 0
    applyTick(0)
    startLoop()
  }

  const jumpPhase = (p) => {
    const t = { pre:0, live:10, post:30 }[p] ?? 0
    clearInterval(timerRef.current)
    tickRef.current = t
    applyTick(t)
    startLoop()
  }

  useEffect(() => {
    if (!onboarded) return
    applyTick(0)
    startLoop()
    return () => clearInterval(timerRef.current)
  }, [onboarded])

  // ── Onboarding ────────────────────────────────────────────────────────────
  if (!onboarded) {
    return (
      <div style={{ height: '100dvh', overflow: 'hidden', background: 'var(--bg)', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 480, height: '100%', background: 'var(--bg)', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Onboarding />
          <button onClick={toggleTheme} style={{ position:'absolute', top:16, right:16, background:'var(--surface)', border:'1px solid var(--border)', color:'var(--muted)', borderRadius:'50%', width:34, height:34, fontSize:16, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    )
  }

  const renderPage = () => {
    switch (page) {
      case 'home':      return <Home setPage={setPage} />
      case 'sos':       return <SOS />
      case 'transport': return <Transport />
      case 'food':      return <Food />
      case 'parking':   return <Parking />
      case 'assistant': return <Assistant />
      default:          return <Home setPage={setPage} />
    }
  }

  return (
    /*
     * Outer shell — fixed 100dvh, centred, never scrolls
     * On tablet/desktop: outer gets a contrasted bg, inner column has card shadow
     */
    <div style={{
      height: '100dvh',
      overflow: 'hidden',
      background: 'var(--surface)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
    }}>
      {/* App column — fixed height, flex column, nothing overflows */}
      <div style={{
        width: '100%',
        maxWidth: 480,
        height: '100dvh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 0 40px rgba(0,0,0,0.3)',
      }}>

        {/* FIXED HEADER — zero flex-shrink, never pushed */}
        <div style={{ flexShrink: 0 }}>
          <AppHeader
            venue={venueName} block={block} seat={seat} phase={phase}
            setPhase={jumpPhase} accessNeeds={accessNeeds}
            onAccessClick={() => setAccess(true)}
            onSOSClick={() => setPage('sos')}
            onReset={() => { if (confirm('Reset all data?')) { clearInterval(timerRef.current); reset() } }}
            darkMode={darkMode} toggleTheme={toggleTheme}
          />
          <SimBar tick={simTick} phase={phase} onReset={resetSim} />
          {page !== 'sos' && <SOSStrip onPress={() => setPage('sos')} />}
        </div>

        {/* SCROLLABLE CONTENT — takes remaining space, scrolls internally */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', position: 'relative', minHeight: 0 }}>
          {renderPage()}
          {showAccess && (
            <AccessPanel needs={accessNeeds} setNeeds={setNeeds} onClose={() => setAccess(false)} />
          )}
        </div>

        {/* FIXED FOOTER — zero flex-shrink, always at bottom */}
        <div style={{ flexShrink: 0 }}>
          <BottomNav page={page} setPage={setPage} />
        </div>

      </div>
    </div>
  )
}
