import { useState } from 'react'
import { useUserStore, useMatchStore } from '../store'
import VenueMap from '../components/VenueMap'

const FOOD_TAGS = [
  { id: 'veg', label: '🟢 Veg', color: '#2EE89A', bg: 'rgba(46,232,154,0.15)' },
  { id: 'non-veg', label: '🔴 Non-Veg', color: '#FF4444', bg: 'rgba(255,68,68,0.15)' },
  { id: 'vegan', label: '🌱 Vegan', color: '#86EFAC', bg: 'rgba(134,239,172,0.15)' },
  { id: 'jain', label: '🔵 Jain', color: '#4DA8FF', bg: 'rgba(77,168,255,0.15)' },
  { id: 'healthy', label: '🥗 Healthy', color: '#E8FF47', bg: 'rgba(232,255,71,0.15)' },
  { id: 'egg', label: '🥚 Egg', color: '#FF8C42', bg: 'rgba(255,140,66,0.15)' },
]
const BEV_TAGS = [
  { id: 'alcoholic', label: '🍺 Alcoholic', color: '#A78BFA', bg: 'rgba(167,139,250,0.15)' },
  { id: 'non-alcoholic', label: '🥤 Non-Alc', color: '#8A96A8', bg: 'rgba(138,150,168,0.15)' },
]
const TAG_STYLE = {
  veg: { label: 'Veg', color: '#2EE89A', bg: 'rgba(46,232,154,0.12)' },
  'non-veg': { label: 'Non-Veg', color: '#FF4444', bg: 'rgba(255,68,68,0.12)' },
  vegan: { label: 'Vegan', color: '#86EFAC', bg: 'rgba(134,239,172,0.12)' },
  jain: { label: 'Jain', color: '#4DA8FF', bg: 'rgba(77,168,255,0.12)' },
  healthy: { label: 'Healthy', color: '#E8FF47', bg: 'rgba(232,255,71,0.12)' },
  egg: { label: 'Egg', color: '#FF8C42', bg: 'rgba(255,140,66,0.12)' },
  alcoholic: { label: 'Alc', color: '#A78BFA', bg: 'rgba(167,139,250,0.12)' },
  'non-alcoholic': { label: 'Non-Alc', color: '#8A96A8', bg: 'rgba(138,150,168,0.12)' },
}

const VENDORS = {
  wankhede: [
    { id: 'W-V1', name: 'Mumbai Bites', loc: 'Block A — Level 1', tags: ['veg', 'jain'], type: 'food', dist: { A: 2, B: 3, C: 5, D: 6, E: 8, F: 7 } },
    { id: 'W-V2', name: 'Green Bowl', loc: 'Block B — Ground', tags: ['vegan', 'healthy'], type: 'food', dist: { A: 3, B: 1, C: 4, D: 5, E: 7, F: 6 } },
    { id: 'W-V3', name: 'Street Eats', loc: 'Block C — Ground', tags: ['non-veg', 'egg'], type: 'food', dist: { A: 4, B: 3, C: 1, D: 2, E: 4, F: 5 } },
    { id: 'W-V4', name: 'Spice Garden', loc: 'Block E — Level 2', tags: ['non-veg', 'healthy'], type: 'food', dist: { A: 7, B: 6, C: 4, D: 3, E: 1, F: 2 } },
    { id: 'W-V5', name: 'Bar & Spirits', loc: 'Block B — Level 1', tags: ['alcoholic'], type: 'beverage', dist: { A: 2, B: 1, C: 3, D: 4, E: 6, F: 5 }, age: true },
    { id: 'W-V6', name: 'Refreshment Corner', loc: 'Block D — Ground', tags: ['non-alcoholic'], type: 'beverage', dist: { A: 5, B: 4, C: 2, D: 1, E: 3, F: 4 } },
  ],
  nm_stadium: [
    { id: 'NM-V1', name: 'Gujarat Flavours', loc: 'Block A — Ground', tags: ['veg', 'jain'], type: 'food', dist: { A: 1, B: 2, C: 4, D: 5, E: 7, F: 6 } },
    { id: 'NM-V2', name: 'Sprout & Seed', loc: 'Block C — Level 1', tags: ['vegan', 'healthy'], type: 'food', dist: { A: 4, B: 3, C: 1, D: 2, E: 4, F: 5 } },
    { id: 'NM-V3', name: 'Dhaba Express', loc: 'Block D — Ground', tags: ['non-veg', 'egg'], type: 'food', dist: { A: 5, B: 4, C: 2, D: 1, E: 3, F: 4 } },
    { id: 'NM-V4', name: 'Spirits Zone', loc: 'Block B — Level 1', tags: ['alcoholic'], type: 'beverage', dist: { A: 2, B: 1, C: 3, D: 4, E: 6, F: 5 }, age: true },
    { id: 'NM-V5', name: 'Cool Drinks', loc: 'Block D — Ground', tags: ['non-alcoholic'], type: 'beverage', dist: { A: 5, B: 4, C: 2, D: 1, E: 3, F: 4 } },
  ],
  chinnaswamy: [
    { id: 'CS-V1', name: 'South Spice', loc: 'Block A — Ground', tags: ['veg', 'non-veg'], type: 'food', dist: { A: 1, B: 2, C: 4, D: 5, E: 7, F: 6 } },
    { id: 'CS-V2', name: 'Tiffin Centre', loc: 'Block C — Level 1', tags: ['veg', 'vegan', 'jain'], type: 'food', dist: { A: 4, B: 3, C: 1, D: 2, E: 4, F: 5 } },
    { id: 'CS-V3', name: 'Chettinad Corner', loc: 'Block E — Ground', tags: ['non-veg', 'egg'], type: 'food', dist: { A: 7, B: 6, C: 4, D: 3, E: 1, F: 2 } },
    { id: 'CS-V4', name: 'Brew Bar', loc: 'Block B — Level 1', tags: ['alcoholic'], type: 'beverage', dist: { A: 2, B: 1, C: 3, D: 4, E: 6, F: 5 }, age: true },
    { id: 'CS-V5', name: 'Filter Coffee Hub', loc: 'Block D — Ground', tags: ['non-alcoholic'], type: 'beverage', dist: { A: 5, B: 4, C: 2, D: 1, E: 3, F: 4 } },
  ],
}

const MENU = {
  wankhede: [
    { id: 'w1', vid: 'W-V1', name: 'Vada Pav', price: 60, tags: ['veg'], cat: 'food', desc: 'Mumbai street burger — spiced potato fritter in a bun' },
    { id: 'w2', vid: 'W-V1', name: 'Jain Pav Bhaji', price: 130, tags: ['veg', 'jain'], cat: 'food', desc: 'No onion no garlic spiced vegetable curry with buns' },
    { id: 'w3', vid: 'W-V2', name: 'Acai Bowl', price: 180, tags: ['vegan', 'healthy'], cat: 'food', desc: 'Acai, banana, granola — plant-based energy bowl' },
    { id: 'w4', vid: 'W-V2', name: 'Sprouts Salad', price: 120, tags: ['vegan', 'healthy'], cat: 'food', desc: 'Mixed sprouts with lemon and cumin dressing' },
    { id: 'w5', vid: 'W-V3', name: 'Chicken Frankie', price: 150, tags: ['non-veg'], cat: 'food', desc: 'Spicy chicken wrap — Mumbai street style' },
    { id: 'w6', vid: 'W-V3', name: 'Egg Frankie', price: 100, tags: ['egg'], cat: 'food', desc: 'Egg and spice wrap, quick and filling' },
    { id: 'w7', vid: 'W-V4', name: 'Keema Pav', price: 180, tags: ['non-veg'], cat: 'food', desc: 'Spiced minced mutton with soft buns' },
    { id: 'w8', vid: 'W-V4', name: 'Grilled Chicken', price: 220, tags: ['non-veg', 'healthy'], cat: 'food', desc: 'Tandoor-grilled chicken with mint chutney' },
    { id: 'w9', vid: 'W-V5', name: 'Kingfisher Beer', price: 200, tags: ['alcoholic'], cat: 'beverage', desc: '330ml chilled lager' },
    { id: 'w10', vid: 'W-V5', name: 'Whisky Peg', price: 350, tags: ['alcoholic'], cat: 'beverage', desc: '30ml blended whisky with soda' },
    { id: 'w11', vid: 'W-V6', name: 'Sugarcane Juice', price: 60, tags: ['non-alcoholic', 'vegan'], cat: 'beverage', desc: 'Fresh pressed with ginger and lemon' },
    { id: 'w12', vid: 'W-V6', name: 'Masala Chaas', price: 50, tags: ['non-alcoholic', 'healthy'], cat: 'beverage', desc: 'Chilled spiced buttermilk' },
  ],
  nm_stadium: [
    { id: 'nm1', vid: 'NM-V1', name: 'Dhokla', price: 70, tags: ['veg', 'jain'], cat: 'food', desc: 'Steamed fermented chickpea cake' },
    { id: 'nm2', vid: 'NM-V1', name: 'Fafda-Jalebi', price: 90, tags: ['veg'], cat: 'food', desc: 'Crispy chickpea strips with sweet jalebi' },
    { id: 'nm3', vid: 'NM-V2', name: 'Quinoa Bowl', price: 180, tags: ['vegan', 'healthy'], cat: 'food', desc: 'Quinoa with roasted veggies and tahini' },
    { id: 'nm4', vid: 'NM-V2', name: 'Sprouts Chaat', price: 80, tags: ['vegan', 'healthy', 'jain'], cat: 'food', desc: 'Mixed sprouted legumes with spices' },
    { id: 'nm5', vid: 'NM-V3', name: 'Mutton Seekh', price: 220, tags: ['non-veg'], cat: 'food', desc: 'Minced mutton skewers' },
    { id: 'nm6', vid: 'NM-V3', name: 'Egg Bhurji Pav', price: 110, tags: ['egg'], cat: 'food', desc: 'Scrambled spiced eggs with buns' },
    { id: 'nm7', vid: 'NM-V4', name: 'Tuborg Beer', price: 220, tags: ['alcoholic'], cat: 'beverage', desc: '330ml chilled premium lager' },
    { id: 'nm8', vid: 'NM-V5', name: 'Aam Panna', price: 60, tags: ['non-alcoholic', 'vegan'], cat: 'beverage', desc: 'Raw mango cooler with cumin' },
    { id: 'nm9', vid: 'NM-V5', name: 'Chaas', price: 40, tags: ['non-alcoholic', 'healthy'], cat: 'beverage', desc: 'Chilled salted buttermilk' },
  ],
  chinnaswamy: [
    { id: 'cs1', vid: 'CS-V1', name: 'Masala Dosa', price: 90, tags: ['veg'], cat: 'food', desc: 'Crispy rice crepe with spiced potato filling' },
    { id: 'cs2', vid: 'CS-V2', name: 'Idli Sambar', price: 70, tags: ['veg', 'vegan'], cat: 'food', desc: 'Soft steamed rice cakes with lentil stew' },
    { id: 'cs3', vid: 'CS-V2', name: 'Medu Vada', price: 60, tags: ['veg', 'vegan'], cat: 'food', desc: 'Crispy lentil donuts with chutney' },
    { id: 'cs4', vid: 'CS-V2', name: 'Pongal', price: 80, tags: ['veg', 'healthy'], cat: 'food', desc: 'Rice and lentil with pepper and ghee' },
    { id: 'cs5', vid: 'CS-V3', name: 'Chettinad Chicken', price: 250, tags: ['non-veg'], cat: 'food', desc: 'Bold spiced chicken curry with rice' },
    { id: 'cs6', vid: 'CS-V3', name: 'Egg Kothu', price: 150, tags: ['egg'], cat: 'food', desc: 'Shredded parotta with spiced egg' },
    { id: 'cs7', vid: 'CS-V4', name: 'Kingfisher Ultra', price: 210, tags: ['alcoholic'], cat: 'beverage', desc: '330ml premium strong lager' },
    { id: 'cs8', vid: 'CS-V5', name: 'Filter Coffee', price: 50, tags: ['non-alcoholic'], cat: 'beverage', desc: 'South Indian decoction with frothy milk' },
    { id: 'cs9', vid: 'CS-V5', name: 'Tender Coconut', price: 70, tags: ['non-alcoholic', 'vegan'], cat: 'beverage', desc: 'Fresh tender coconut water' },
  ],
}

function waitStyle(min) {
  if (min < 2) return { color: '#2EE89A', bg: 'rgba(46,232,154,0.15)', bd: 'rgba(46,232,154,0.4)' }
  if (min < 5) return { color: '#E8FF47', bg: 'rgba(232,255,71,0.15)', bd: 'rgba(232,255,71,0.4)' }
  if (min < 10) return { color: '#FF8C42', bg: 'rgba(255,140,66,0.15)', bd: 'rgba(255,140,66,0.4)' }
  return { color: '#FF4444', bg: 'rgba(255,68,68,0.15)', bd: 'rgba(255,68,68,0.4)' }
}

function Tag({ id }) {
  const s = TAG_STYLE[id]; if (!s) return null
  return <span style={{ background: s.bg, color: s.color, fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 10 }}>{s.label}</span>
}

export default function Food() {
  const { venueId, block } = useUserStore()
  const { kpis } = useMatchStore()

  const [tab, setTab] = useState('food')
  const [filters, setFilters] = useState([])
  const [selected, setSelected] = useState(null)
  const [showMap, setShowMap] = useState(false)

  const vid = venueId || 'wankhede'
  const allV = VENDORS[vid] || VENDORS.wankhede
  const allMenu = MENU[vid] || MENU.wankhede
  const tagDefs = tab === 'food' ? FOOD_TAGS : BEV_TAGS

  const filteredVendors = allV
    .filter(v => v.type === tab)
    .filter(v => filters.length === 0 || filters.every(f => v.tags.includes(f)))
    .sort((a, b) => (a.dist[block] || 99) - (b.dist[block] || 99))

  const vendorMenu = selected
    ? allMenu
      .filter(m => m.vid === selected.id && m.cat === tab)
      .filter(m => filters.length === 0 || filters.every(f => m.tags.includes(f)))
    : []

  const ws = waitStyle(kpis.food || 1)

  const toggleFilter = id =>
    setFilters(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id])

  // ── MENU VIEW ──────────────────────────────────────────────────────────────
  if (selected) {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button onClick={() => setSelected(null)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 13, fontWeight: 700, textAlign: 'left', padding: 0 }}>
          ← Back
        </button>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 26, fontWeight: 900, color: 'var(--text)', lineHeight: 1 }}>{selected.name}</div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 3 }}>{selected.loc}</div>
          {selected.age && (
            <div style={{ display: 'inline-block', marginTop: 8, background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.35)', color: '#A78BFA', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 700 }}>
              🔞 18+ · ID check at counter
            </div>
          )}
        </div>

        {vendorMenu.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32 }}>🍽️</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8 }}>No items match your filters</div>
          </div>
        ) : vendorMenu.map(item => (
          <div key={item.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 3 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 7 }}>{item.desc}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {item.tags.map(t => <Tag key={t} id={t} />)}
                </div>
              </div>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 900, color: '#E8FF47', whiteSpace: 'nowrap' }}>₹{item.price}</div>
            </div>
          </div>
        ))}

        <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 12, textAlign: 'center', color: 'var(--muted)', fontSize: 12 }}>
          Order at counter · No in-app ordering
        </div>
        <div style={{ height: 8 }} />
      </div>
    )
  }

  // ── STALL LIST VIEW ────────────────────────────────────────────────────────
  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 28, fontWeight: 900, color: 'var(--text)', lineHeight: 1 }}>
          Food & Drinks
        </div>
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

      {/* Food / Beverage tabs */}
      <div style={{ display: 'flex', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 4, gap: 4 }}>
        {[['food', '🍛 Food'], ['beverage', '🥤 Beverages']].map(([id, label]) => (
          <button key={id} onClick={() => { setTab(id); setFilters([]) }}
            style={{
              flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 12, fontWeight: 800,
              background: tab === id ? '#E8FF47' : 'transparent',
              color: tab === id ? '#08090B' : 'var(--muted)',
              border: 'none', cursor: 'pointer',
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Dietary filters */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ color: 'var(--muted)', fontSize: 10, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>Filter</span>
          {filters.length > 0 && (
            <button onClick={() => setFilters([])} style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>✕ Clear</button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {tagDefs.map(t => {
            const on = filters.includes(t.id)
            return (
              <button key={t.id} onClick={() => toggleFilter(t.id)}
                style={{
                  flexShrink: 0, padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, cursor: 'pointer',
                  background: on ? t.bg : 'var(--card)',
                  color: on ? t.color : 'var(--muted)',
                  border: `1px solid ${on ? t.color : 'var(--border)'}`,
                }}>
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Wait legend */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ color: 'var(--muted)', fontSize: 10, fontWeight: 700 }}>Wait:</span>
        {[['#2EE89A', '< 2 min'], ['#E8FF47', '2–5 min'], ['#FF8C42', '5–10 min'], ['#FF4444', '10+ min']].map(([c, l]) => (
          <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }} />{l}
          </span>
        ))}
      </div>

      {/* Stall list */}
      {filteredVendors.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 32 }}>🍽️</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8 }}>No stalls match your filters</div>
        </div>
      ) : filteredVendors.map(v => (
        <button key={v.id} onClick={() => setSelected(v)}
          style={{
            background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14,
            padding: 14, width: '100%', textAlign: 'left', cursor: 'pointer',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
          }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{v.name}</span>
              {v.age && <span style={{ fontSize: 10, fontWeight: 700, color: '#A78BFA' }}>18+</span>}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 7 }}>{v.loc}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {v.tags.map(t => <Tag key={t} id={t} />)}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
            <span style={{ background: ws.bg, color: ws.color, border: `1px solid ${ws.bd}`, borderRadius: 20, padding: '4px 10px', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
              {kpis.food || 1} min
            </span>
            <span style={{ color: 'var(--muted)', fontSize: 10 }}>{v.dist[block] || '?'} min away ›</span>
          </div>
        </button>
      ))}

      <div style={{ height: 8 }} />
    </div>
  )
}