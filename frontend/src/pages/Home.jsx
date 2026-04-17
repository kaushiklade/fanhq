import { useState } from 'react'
import { useUserStore, useMatchStore } from '../store'
import { LiveDot } from '../components/UI'
import VenueMap from '../components/VenueMap'
import { smartSort } from '../utils'

// ── All venue data ─────────────────────────────────────────────────────────

const GATES = {
  wankhede: [
    { id: 'G1', name: 'Gate 1 — North', walk: 2, accessible: true },
    { id: 'G4', name: 'Gate 4 — VIP', walk: 3, accessible: true },
    { id: 'G2', name: 'Gate 2 — East', walk: 5, accessible: true },
    { id: 'G3', name: 'Gate 3 — South', walk: 8, accessible: false },
  ],
  nm_stadium: [
    { id: 'G1', name: 'Gate 1 — Main', walk: 2, accessible: true },
    { id: 'G3', name: 'Gate 3 — West', walk: 3, accessible: true },
    { id: 'G2', name: 'Gate 2 — East', walk: 6, accessible: true },
    { id: 'G4', name: 'Gate 4 — South', walk: 9, accessible: true },
  ],
  chinnaswamy: [
    { id: 'G1', name: 'Gate 1 — Main', walk: 2, accessible: true },
    { id: 'G4', name: 'Gate 4 — Press', walk: 3, accessible: true },
    { id: 'G3', name: 'Gate 3 — South', walk: 6, accessible: true },
    { id: 'G2', name: 'Gate 2 — East', walk: 8, accessible: false },
  ],
}

const WASHROOMS = {
  wankhede: [
    { id: 'W1', name: 'Block A — Level 1', walk: 1, accessible: true, baby: true },
    { id: 'W2', name: 'North Concourse', walk: 3, accessible: true, baby: true },
    { id: 'W3', name: 'Block C — Ground', walk: 5, accessible: false, baby: false },
    { id: 'W4', name: 'Block E — Level 2', walk: 8, accessible: false, baby: true },
  ],
  nm_stadium: [
    { id: 'W1', name: 'Block A — Ground', walk: 1, accessible: true, baby: true },
    { id: 'W2', name: 'South Concourse', walk: 3, accessible: true, baby: true },
    { id: 'W3', name: 'Block C — Level 1', walk: 5, accessible: true, baby: false },
    { id: 'W4', name: 'Block E — Level 2', walk: 7, accessible: false, baby: false },
  ],
  chinnaswamy: [
    { id: 'W1', name: 'Block A — Ground', walk: 1, accessible: true, baby: true },
    { id: 'W2', name: 'East Concourse', walk: 3, accessible: true, baby: false },
    { id: 'W3', name: 'Block D — Level 1', walk: 5, accessible: true, baby: false },
    { id: 'W4', name: 'Block F — Ground', walk: 7, accessible: false, baby: false },
  ],
}

const FOOD_STALLS = {
  wankhede: [
    { id: 'F1', name: 'Mumbai Bites', emoji: '🥙', tags: 'Veg · Jain', walk: 2 },
    { id: 'F2', name: 'Green Bowl', emoji: '🌱', tags: 'Vegan · Healthy', walk: 3 },
    { id: 'F3', name: 'Street Eats', emoji: '🍗', tags: 'Non-veg · Egg', walk: 5 },
    { id: 'F4', name: 'Spice Garden', emoji: '🌶️', tags: 'Non-veg', walk: 9 },
  ],
  nm_stadium: [
    { id: 'F1', name: 'Gujarat Flavours', emoji: '🥘', tags: 'Veg · Jain', walk: 2 },
    { id: 'F2', name: 'Sprout & Seed', emoji: '🌱', tags: 'Vegan · Healthy', walk: 3 },
    { id: 'F3', name: 'Dhaba Express', emoji: '🍖', tags: 'Non-veg · Egg', walk: 5 },
    { id: 'F4', name: 'Healthy Eats', emoji: '🥗', tags: 'Healthy', walk: 8 },
  ],
  chinnaswamy: [
    { id: 'F1', name: 'South Spice', emoji: '🍛', tags: 'Veg · Non-veg', walk: 2 },
    { id: 'F2', name: 'Tiffin Centre', emoji: '🫙', tags: 'Veg · Vegan', walk: 3 },
    { id: 'F3', name: 'Chettinad Corner', emoji: '🍗', tags: 'Non-veg · Egg', walk: 6 },
    { id: 'F4', name: 'Filter Coffee Hub', emoji: '☕', tags: 'Non-alc', walk: 8 },
  ],
}



// Human-readable tip explaining why best pick is recommended
function smartTip(best, nearest, waitMin) {
  if (best.id === nearest.id) return null // nearest IS best, no tip needed
  const extraWalk = best.walk - nearest.walk
  const queueSaved = Math.round((nearest.walk + waitMin * 1.4) - (best.walk + waitMin * 1.4))
  // If best is farther but queue is meaningfully better
  if (extraWalk > 0 && waitMin >= 5)
    return `${extraWalk} min farther — but ${waitMin}m queue is same everywhere. Nearest is fine.`
  if (extraWalk > 0)
    return `${extraWalk} min farther walk, but less total time right now`
  return null
}

// ── Colour helpers (no C getter) ──────────────────────────────────────────
function waitClr(min) {
  if (min < 2) return { color: '#2EE89A', bg: 'rgba(46,232,154,0.15)', bd: 'rgba(46,232,154,0.4)' }
  if (min < 5) return { color: '#E8FF47', bg: 'rgba(232,255,71,0.15)', bd: 'rgba(232,255,71,0.4)' }
  if (min < 10) return { color: '#FF8C42', bg: 'rgba(255,140,66,0.15)', bd: 'rgba(255,140,66,0.4)' }
  return { color: '#FF4444', bg: 'rgba(255,68,68,0.15)', bd: 'rgba(255,68,68,0.4)' }
}
function parkClr(pct) {
  if (pct < 65) return '#2EE89A'
  if (pct < 85) return '#FF8C42'
  return '#FF4444'
}

// ── Sub-components ─────────────────────────────────────────────────────────

function SectionTitle({ title, sub }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 13, fontWeight: 900, letterSpacing: 2, textTransform: 'uppercase', color: '#E8FF47' }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>{sub}</div>}
    </div>
  )
}

function WBadge({ min }) {
  const c = waitClr(min)
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.bd}`, borderRadius: 20, padding: '4px 10px', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
      {min} min wait
    </span>
  )
}

function BestBadge() {
  return (
    <span style={{ background: 'rgba(232,255,71,0.15)', color: '#E8FF47', border: '1px solid rgba(232,255,71,0.4)', borderRadius: 20, padding: '2px 8px', fontSize: 9, fontWeight: 900, letterSpacing: 0.5 }}>
      ⚡ BEST NOW
    </span>
  )
}

function SmartTipBanner({ tip }) {
  if (!tip) return null
  return (
    <div style={{ background: 'rgba(232,255,71,0.06)', border: '1px solid rgba(232,255,71,0.2)', borderRadius: 10, padding: '7px 12px', fontSize: 11, color: '#E8FF47', fontWeight: 600, lineHeight: 1.4 }}>
      💡 {tip}
    </div>
  )
}

function ItemRow({ left, right, highlight, onClick }) {
  return (
    <div onClick={onClick}
      style={{
        background: highlight ? 'rgba(232,255,71,0.04)' : 'var(--card)',
        border: `1px solid ${highlight ? 'rgba(232,255,71,0.25)' : 'var(--border)'}`,
        borderRadius: 14, padding: '12px 14px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
        cursor: onClick ? 'pointer' : 'default',
      }}>
      {left}
      {right}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
export default function Home({ setPage }) {
  const { block, accessNeeds, venueId } = useUserStore()
  const { phase, kpis, score: matchScore } = useMatchStore()

  const vid = venueId || 'wankhede'

  // All items sorted by smart score
  const sortedGates = smartSort(GATES[vid] || GATES.wankhede, kpis.gates)
  const sortedWashrooms = smartSort(WASHROOMS[vid] || WASHROOMS.wankhede, kpis.washroom)
  const sortedFood = smartSort(FOOD_STALLS[vid] || FOOD_STALLS.wankhede, kpis.food)

  const bestGate = sortedGates[0]
  const nearestGate = [...(GATES[vid] || GATES.wankhede)].sort((a, b) => a.walk - b.walk)[0]
  const bestWashroom = sortedWashrooms[0]
  const nearestWash = [...(WASHROOMS[vid] || WASHROOMS.wankhede)].sort((a, b) => a.walk - b.walk)[0]
  const bestFood = sortedFood[0]
  const nearestFood = [...(FOOD_STALLS[vid] || FOOD_STALLS.wankhede)].sort((a, b) => a.walk - b.walk)[0]

  const parkingZones = [
    { zone: 'A', occ: Math.max(5, kpis.parking - 5) },
    { zone: 'B', occ: Math.min(100, kpis.parking) },
    { zone: 'C', occ: Math.max(5, kpis.parking - 12) },
    { zone: 'D', occ: Math.max(5, kpis.parking - 20) },
  ].sort((a, b) => a.occ - b.occ) // best (least full) first

  const [showMap, setShowMap] = useState(true)
  const [showAllGates, setShowAllGates] = useState(false)
  const [showAllWash, setShowAllWash] = useState(false)
  const [showAllFood, setShowAllFood] = useState(false)

  const displayGates = showAllGates ? sortedGates : sortedGates.slice(0, 2)
  const displayWashrooms = showAllWash ? sortedWashrooms : sortedWashrooms.slice(0, 2)
  const displayFood = showAllFood ? sortedFood : sortedFood.slice(0, 2)

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── LIVE SCORE ── */}
      {phase === 'live' && (
        <div style={{ background: 'var(--score-grad)', border: '1px solid rgba(77,168,255,0.2)', borderRadius: 16, padding: 16, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, background: 'radial-gradient(circle,rgba(77,168,255,0.12) 0%,transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div style={{ background: 'rgba(46,232,154,0.12)', border: '1px solid #2EE89A', color: '#2EE89A', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 800, letterSpacing: 1, marginBottom: 12 }}>
            <LiveDot /> LIVE
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>{matchScore.team1}</div>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", color: '#EDF0F4', fontSize: 38, fontWeight: 900, lineHeight: 1 }}>{matchScore.score1}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>{matchScore.overs1} ov</div>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, fontWeight: 700 }}>vs</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>{matchScore.team2}</div>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", color: '#EDF0F4', fontSize: 38, fontWeight: 900, lineHeight: 1 }}>{matchScore.score2}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>{matchScore.overs2} ov</div>
            </div>
          </div>
          <div style={{ background: 'rgba(232,255,71,0.06)', color: '#E8FF47', fontSize: 12, fontWeight: 700, textAlign: 'center', padding: '8px', borderRadius: 8, marginBottom: 8 }}>{matchScore.status}</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['CRR', matchScore.crr], ['RRR', matchScore.rrr], ['Target', matchScore.target]].map(([l, v]) => (
              <div key={l} style={{ flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px', textAlign: 'center' }}>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{l}</div>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, fontWeight: 900, color: '#EDF0F4' }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── POST banner ── */}
      {phase === 'post' && (
        <div style={{ background: 'rgba(46,232,154,0.08)', border: '1px solid rgba(46,232,154,0.3)', color: '#2EE89A', borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 800 }}>
          🏆 {matchScore.status}
        </div>
      )}

      {/* ── Accessibility banner ── */}
      {accessNeeds?.length > 0 && (
        <div style={{ background: 'rgba(77,168,255,0.08)', border: '1px solid rgba(77,168,255,0.25)', color: '#4DA8FF', borderRadius: 12, padding: 10, fontSize: 12, fontWeight: 700 }}>
          {accessNeeds.map(n => ({ wheelchair: '♿ Wheelchair', visual: '👁️ Visual', hearing: '🦻 Hearing', elderly: '🧓 Senior', pram: '🍼 Pram', cognitive: '🧠 Sensory' }[n] || n)).join(' · ')} — personalised guidance active
        </div>
      )}

      {/* ── STADIUM MAP ── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <SectionTitle title="Stadium View" sub="Real-time venue map" />
          <button onClick={() => setShowMap(!showMap)}
            style={{ background: showMap ? 'rgba(232,255,71,0.1)' : 'var(--card)', border: `1px solid ${showMap ? '#E8FF47' : 'var(--border)'}`, color: showMap ? '#E8FF47' : 'var(--muted)', borderRadius: 10, padding: '5px 12px', fontSize: 10, fontWeight: 800 }}>
            {showMap ? '🗺️ Map On' : '🗺️ Map Off'}
          </button>
        </div>
        {showMap && (
          <div className="slide-up">
            <VenueMap venueId={vid} userBlock={block} />
          </div>
        )}
      </div>

      {/* ── KPI STRIP ── */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {[
          { label: 'Gates', val: kpis.gates, pct: false },
          { label: 'Food', val: kpis.food, pct: false },
          { label: 'Washroom', val: kpis.washroom, pct: false },
          { label: 'Parking', val: kpis.parking, pct: true },
          { label: 'Metro', val: kpis.metro, pct: false },
        ].map(k => {
          const c = k.pct ? { color: parkClr(k.val) } : waitClr(k.val)
          return (
            <div key={k.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: k.pct ? parkClr(k.val) : waitClr(k.val).color, display: 'inline-block' }} />
              <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700 }}>{k.label}</span>
              <span style={{ fontSize: 12, fontWeight: 800 }}>{k.val}{k.pct ? '%' : 'm'}</span>
            </div>
          )
        })}
      </div>

      {/* Wait legend */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ color: 'var(--muted)', fontSize: 10, fontWeight: 700 }}>Wait:</span>
        {[['#2EE89A', '< 2m'], ['#E8FF47', '2–5m'], ['#FF8C42', '5–10m'], ['#FF4444', '10+m']].map(([c, l]) => (
          <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: c, display: 'inline-block' }} />{l}
          </span>
        ))}
      </div>

      {/* ── ENTRY GATES ── */}
      {phase !== 'post' && (
        <div>
          <SectionTitle title="Entry Gates" sub={`Sorted by shortest total time · Block ${block || 'A'}`} />
          <SmartTipBanner tip={smartTip(bestGate, nearestGate, kpis.gates)} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: smartTip(bestGate, nearestGate, kpis.gates) ? 8 : 0 }}>
            {displayGates.map((g, i) => (
              <ItemRow key={g.id} highlight={i === 0}
                left={
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{g.name}{g.accessible ? ' ♿' : ''}</span>
                      {i === 0 && <BestBadge />}
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                      🚶 {g.walk} min walk · Total ~{Math.round(g.walk + kpis.gates)} min
                    </div>
                  </div>
                }
                right={<WBadge min={kpis.gates} />}
              />
            ))}
          </div>
          {sortedGates.length > 2 && (
            <button onClick={() => setShowAllGates(v => !v)}
              style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, fontWeight: 700, marginTop: 6, cursor: 'pointer', padding: 0 }}>
              {showAllGates ? '▲ Show less' : `▼ Show all ${sortedGates.length} gates`}
            </button>
          )}
        </div>
      )}

      {/* ── WASHROOMS ── */}
      <div>
        <SectionTitle title="Washrooms" sub={`Sorted by shortest total time · Block ${block || 'A'}`} />
        <SmartTipBanner tip={smartTip(bestWashroom, nearestWash, kpis.washroom)} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: smartTip(bestWashroom, nearestWash, kpis.washroom) ? 8 : 0 }}>
          {displayWashrooms.map((w, i) => (
            <ItemRow key={w.id} highlight={i === 0}
              left={
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>🚻 {w.name}{w.accessible ? ' ♿' : ''}{w.baby ? ' 🍼' : ''}</span>
                    {i === 0 && <BestBadge />}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    🚶 {w.walk} min walk · Total ~{Math.round(w.walk + kpis.washroom)} min
                  </div>
                </div>
              }
              right={<WBadge min={kpis.washroom} />}
            />
          ))}
        </div>
        {sortedWashrooms.length > 2 && (
          <button onClick={() => setShowAllWash(v => !v)}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, fontWeight: 700, marginTop: 6, cursor: 'pointer', padding: 0 }}>
            {showAllWash ? '▲ Show less' : `▼ Show all ${sortedWashrooms.length} washrooms`}
          </button>
        )}
      </div>

      {/* ── FOOD ── */}
      <div>
        <SectionTitle title="Food & Drinks" sub={`Sorted by shortest total time · Block ${block || 'A'}`} />
        <SmartTipBanner tip={smartTip(bestFood, nearestFood, kpis.food)} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: smartTip(bestFood, nearestFood, kpis.food) ? 8 : 0 }}>
          {displayFood.map((f, i) => (
            <ItemRow key={f.id} highlight={i === 0} onClick={() => setPage('food')}
              left={
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{f.emoji} {f.name}</span>
                    {i === 0 && <BestBadge />}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {f.tags} · 🚶 {f.walk} min walk · Total ~{Math.round(f.walk + kpis.food)} min
                  </div>
                </div>
              }
              right={<WBadge min={kpis.food} />}
            />
          ))}
        </div>
        {sortedFood.length > 2 && (
          <button onClick={() => setShowAllFood(v => !v)}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, fontWeight: 700, marginTop: 6, cursor: 'pointer', padding: 0 }}>
            {showAllFood ? '▲ Show less' : `▼ See all ${sortedFood.length} stalls`}
          </button>
        )}
      </div>

      {/* ── PARKING ── */}
      <div>
        <SectionTitle title="Parking Zones" sub="Sorted — least full first" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {parkingZones.map(({ zone, occ }, i) => {
            const c = parkClr(occ)
            return (
              <div key={zone} onClick={() => setPage('parking')}
                style={{
                  background: i === 0 ? 'rgba(46,232,154,0.04)' : 'var(--card)',
                  border: `1px solid ${i === 0 ? 'rgba(46,232,154,0.3)' : 'var(--border)'}`,
                  borderRadius: 14, padding: '10px 12px', cursor: 'pointer',
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 17, fontWeight: 900, color: 'var(--text)' }}>Zone {zone}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {i === 0 && <span style={{ background: 'rgba(46,232,154,0.15)', color: '#2EE89A', borderRadius: 10, padding: '1px 6px', fontSize: 8, fontWeight: 900 }}>LEAST FULL</span>}
                    <span style={{ color: c, fontSize: 12, fontWeight: 800 }}>{occ}%</span>
                  </div>
                </div>
                <div style={{ background: 'var(--border)', borderRadius: 3, height: 5, overflow: 'hidden' }}>
                  <div style={{ width: `${occ}%`, background: c, height: '100%', borderRadius: 3, transition: 'width 0.5s ease' }} />
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 10, marginTop: 4 }}>{Math.round((100 - occ) * 2)} free slots</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── EXIT TRANSPORT (POST) ── */}
      {phase === 'post' && (
        <div>
          <SectionTitle title="Exit Transport" sub="Tap for map & directions" />
          <div onClick={() => setPage('transport')}
            style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 14, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>🚇 Metro · 🚕 Cabs · 🚌 Bus</div>
              <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>Metro {kpis.metro}m wait · Use exits in phases</div>
            </div>
            <span style={{ color: '#E8FF47', fontSize: 18 }}>›</span>
          </div>
        </div>
      )}

      <div style={{ height: 8 }} />
    </div>
  )
}