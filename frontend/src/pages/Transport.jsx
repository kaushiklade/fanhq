import { useState } from 'react'
import { useUserStore, useMatchStore } from '../store'
import VenueMap from '../components/VenueMap'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'metro', label: '🚇 Metro' },
  { id: 'cab', label: '🚕 Cab' },
  { id: 'auto', label: '🛺 Auto' },
  { id: 'bus', label: '🚌 Bus' },
  { id: 'shuttle', label: '🚐 Shuttle' },
  { id: 'train', label: '🚆 Train' },
]

const TRANSPORT_DATA = {
  wankhede: [
    { type: 'metro', emoji: '🚇', name: 'Churchgate Metro', eta: 4, walk: 8, freq: 5, accessible: true, info: 'Platform 1 · Western Line', surge: null, fare: '₹20–40', lat: 18.9354, lng: 72.8258 },
    { type: 'train', emoji: '🚆', name: 'Churchgate Station', eta: 8, walk: 10, freq: 8, accessible: true, info: 'Western Line', surge: null, fare: '₹10–30', lat: 18.9354, lng: 72.8258 },
    { type: 'cab', emoji: '🚕', name: 'Cab Zone East', eta: 6, walk: 3, freq: null, accessible: false, info: '~12 cabs nearby', surge: 1.4, fare: 'Surge ×1.4', lat: 18.9392, lng: 72.8270 },
    { type: 'auto', emoji: '🛺', name: 'Auto Stand Gate 1', eta: 2, walk: 2, freq: null, accessible: false, info: 'Available', surge: null, fare: 'Meter', lat: 18.9396, lng: 72.8248 },
    { type: 'bus', emoji: '🚌', name: 'BEST Bus Stop', eta: 9, walk: 5, freq: 12, accessible: true, info: '123, 83B', surge: null, fare: '₹5–15', lat: 18.9380, lng: 72.8240 },
    { type: 'shuttle', emoji: '🚐', name: 'Stadium Shuttle', eta: 3, walk: 1, freq: 15, accessible: true, info: '→ Bandra', surge: null, fare: '₹50', lat: 18.9386, lng: 72.8260 },
  ],
  nm_stadium: [
    { type: 'metro', emoji: '🚇', name: 'Motera Metro', eta: 5, walk: 5, freq: 6, accessible: true, info: 'Blue Line', surge: null, fare: '₹20–50', lat: 23.0920, lng: 72.0580 },
    { type: 'cab', emoji: '🚕', name: 'Cab Zone North', eta: 8, walk: 4, freq: null, accessible: false, info: '~8 cabs nearby', surge: 1.6, fare: 'Surge ×1.6', lat: 23.0915, lng: 72.0610 },
    { type: 'auto', emoji: '🛺', name: 'Auto Stand Gate 2', eta: 3, walk: 3, freq: null, accessible: false, info: 'Negotiated fare', surge: null, fare: 'Negotiate', lat: 23.0905, lng: 72.0620 },
    { type: 'bus', emoji: '🚌', name: 'AMTS Bus Stop', eta: 12, walk: 7, freq: 15, accessible: true, info: '101, 205', surge: null, fare: '₹5–20', lat: 23.0885, lng: 72.0595 },
    { type: 'shuttle', emoji: '🚐', name: 'Stadium Shuttle', eta: 2, walk: 2, freq: 10, accessible: true, info: '→ Ahmedabad Central', surge: null, fare: '₹40', lat: 23.0895, lng: 72.0601 },
  ],
  chinnaswamy: [
    { type: 'metro', emoji: '🚇', name: 'MG Road Metro', eta: 6, walk: 6, freq: 4, accessible: true, info: 'Purple Line', surge: null, fare: '₹20–40', lat: 12.9752, lng: 77.6069 },
    { type: 'cab', emoji: '🚕', name: 'Cab Zone West', eta: 5, walk: 3, freq: null, accessible: false, info: '~10 cabs nearby', surge: 1.5, fare: 'Surge ×1.5', lat: 12.9790, lng: 77.5982 },
    { type: 'auto', emoji: '🛺', name: 'Auto Stand Gate 3', eta: 2, walk: 2, freq: null, accessible: false, info: 'Meter fare', surge: null, fare: 'Meter', lat: 12.9778, lng: 77.5996 },
    { type: 'bus', emoji: '🚌', name: 'BMTC Bus Stop', eta: 10, walk: 4, freq: 10, accessible: true, info: '500C, 335E', surge: null, fare: '₹5–20', lat: 12.9800, lng: 77.5985 },
    { type: 'shuttle', emoji: '🚐', name: 'Stadium Shuttle', eta: 3, walk: 1, freq: 12, accessible: true, info: '→ Majestic', surge: null, fare: '₹30', lat: 12.9788, lng: 77.5990 },
  ],
}

function waitStyle(min) {
  if (min < 2) return { color: '#2EE89A', bg: 'rgba(46,232,154,0.15)', bd: 'rgba(46,232,154,0.4)' }
  if (min < 5) return { color: '#E8FF47', bg: 'rgba(232,255,71,0.15)', bd: 'rgba(232,255,71,0.4)' }
  if (min < 10) return { color: '#FF8C42', bg: 'rgba(255,140,66,0.15)', bd: 'rgba(255,140,66,0.4)' }
  return { color: '#FF4444', bg: 'rgba(255,68,68,0.15)', bd: 'rgba(255,68,68,0.4)' }
}

export default function Transport() {
  const { venueId, block, accessNeeds } = useUserStore()
  const { phase, kpis } = useMatchStore()

  const [filter, setFilter] = useState('all')
  const [showMap, setShowMap] = useState(true)

  const data = TRANSPORT_DATA[venueId] || TRANSPORT_DATA.wankhede
  const filtered = filter === 'all' ? data : data.filter(t => t.type === filter)
  const hasWheel = accessNeeds.includes('wheelchair')

  const openMaps = (t) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}&travelmode=walking`, '_blank')
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 28, fontWeight: 900, color: phase === 'post' ? '#FF8C42' : 'var(--text)', lineHeight: 1 }}>
            {phase === 'post' ? 'Exit Transport' : 'Transport'}
          </div>
          {phase === 'post' && <div style={{ color: '#FF8C42', fontSize: 11, fontWeight: 700, marginTop: 3 }}>Metro fastest — use exits in phases</div>}
        </div>
        {/* Map toggle */}
        <button onClick={() => setShowMap(m => !m)}
          style={{ background: showMap ? 'rgba(232,255,71,0.1)' : 'var(--card)', border: `1px solid ${showMap ? '#E8FF47' : 'var(--border)'}`, color: showMap ? '#E8FF47' : 'var(--muted)', borderRadius: 10, padding: '5px 12px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}>
          {showMap ? '🗺️ Map On' : '🗺️ Map Off'}
        </button>
      </div>

      {hasWheel && (
        <div style={{ background: 'rgba(77,168,255,0.08)', border: '1px solid rgba(77,168,255,0.25)', color: '#4DA8FF', borderRadius: 12, padding: 10, fontSize: 11, fontWeight: 700 }}>
          ♿ Metro has lift access · Low-floor shuttle available
        </div>
      )}

      {/* In-app SVG map — works offline */}
      {showMap && (
        <VenueMap
          venueId={venueId || 'wankhede'}
          userBlock={block}
          filterType={filter === 'all' ? null : filter}
        />
      )}

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {FILTERS.map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            style={{
              flexShrink: 0, padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, cursor: 'pointer', border: 'none',
              background: filter === f.id ? '#E8FF47' : 'var(--card)',
              color: filter === f.id ? '#08090B' : 'var(--muted)',
              outline: filter === f.id ? 'none' : `1px solid var(--border)`,
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Transport cards */}
      {filtered.map(t => {
        const etaMin = t.type === 'metro' ? kpis.metro : t.eta
        const ws = waitStyle(etaMin)
        return (
          <div key={t.name} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 14 }}>
            {/* Top row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22 }}>{t.emoji}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{t.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 11, marginTop: 1 }}>{t.info}{t.accessible ? ' · ♿' : ''}</div>
                </div>
              </div>
              <span style={{ background: ws.bg, color: ws.color, border: `1px solid ${ws.bd}`, borderRadius: 20, padding: '4px 10px', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
                {etaMin} min
              </span>
            </div>

            {/* Meta row */}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 10 }}>
              <span style={{ color: 'var(--muted)', fontSize: 11 }}>🚶 {t.walk}m walk</span>
              {t.freq && <span style={{ color: 'var(--muted)', fontSize: 11 }}>🔄 Every {t.freq}m</span>}
              {t.surge && <span style={{ color: '#FF8C42', fontSize: 11, fontWeight: 700 }}>⚡ {t.fare}</span>}
              {!t.surge && <span style={{ color: 'var(--dim)', fontSize: 11 }}>{t.fare}</span>}
            </div>

            {/* Two action buttons */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setFilter(t.type)}
                style={{ flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 11, fontWeight: 800, cursor: 'pointer', background: 'rgba(232,255,71,0.08)', border: '1px solid rgba(232,255,71,0.3)', color: '#E8FF47' }}>
                📍 In-app directions
              </button>
              <button onClick={() => openMaps(t)}
                style={{ flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 11, fontWeight: 800, cursor: 'pointer', background: 'rgba(77,168,255,0.08)', border: '1px solid rgba(77,168,255,0.3)', color: '#4DA8FF' }}>
                🗺️ Google Maps
              </button>
            </div>
          </div>
        )
      })}

      <div style={{ height: 8 }} />
    </div>
  )
}