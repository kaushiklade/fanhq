// Design tokens — reads live CSS variables so light/dark just works
// Use these in inline styles throughout the app
export const C = {
  get bg()      { return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()      || '#08090B' },
  get surface() { return getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#0F1115' },
  get card()    { return getComputedStyle(document.documentElement).getPropertyValue('--card').trim()    || '#14171D' },
  get border()  { return getComputedStyle(document.documentElement).getPropertyValue('--border').trim()  || '#1E2530' },
  get text()    { return getComputedStyle(document.documentElement).getPropertyValue('--text').trim()    || '#EDF0F4' },
  get muted()   { return getComputedStyle(document.documentElement).getPropertyValue('--muted').trim()   || '#5A6478' },
  get dim()     { return getComputedStyle(document.documentElement).getPropertyValue('--dim').trim()     || '#8A96A8' },
  get accent()  { return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()  || '#E8FF47' },
  get red()     { return getComputedStyle(document.documentElement).getPropertyValue('--red').trim()     || '#FF4444' },
  get orange()  { return getComputedStyle(document.documentElement).getPropertyValue('--orange').trim()  || '#FF8C42' },
  get green()   { return getComputedStyle(document.documentElement).getPropertyValue('--green').trim()   || '#2EE89A' },
  get blue()    { return getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()    || '#4DA8FF' },
  get purple()  { return getComputedStyle(document.documentElement).getPropertyValue('--purple').trim()  || '#A78BFA' },
}

export function waitColor(min) {
  if (min < 2)  return { color: C.green,  bg: 'rgba(46,232,154,0.12)',  border: 'rgba(46,232,154,0.3)'  }
  if (min < 5)  return { color: C.accent, bg: 'rgba(232,255,71,0.12)', border: 'rgba(232,255,71,0.3)'  }
  if (min < 10) return { color: C.orange, bg: 'rgba(255,140,66,0.12)', border: 'rgba(255,140,66,0.3)'  }
  return          { color: C.red,    bg: 'rgba(255,68,68,0.12)',  border: 'rgba(255,68,68,0.3)'   }
}

export function parkingColor(pct) {
  if (pct < 65) return { color: C.green,  bg: 'rgba(46,232,154,0.12)',  border: 'rgba(46,232,154,0.3)'  }
  if (pct < 85) return { color: C.orange, bg: 'rgba(255,140,66,0.12)', border: 'rgba(255,140,66,0.3)'  }
  return          { color: C.red,    bg: 'rgba(255,68,68,0.12)',  border: 'rgba(255,68,68,0.3)'   }
}

export const DIET_COLORS = {
  veg:             { label: 'Veg',       color: '#2EE89A', bg: 'rgba(46,232,154,0.12)',  dot: '🟢' },
  'non-veg':       { label: 'Non-Veg',   color: '#FF4444', bg: 'rgba(255,68,68,0.12)',   dot: '🔴' },
  vegan:           { label: 'Vegan',     color: '#86EFAC', bg: 'rgba(134,239,172,0.14)', dot: '🌱' },
  jain:            { label: 'Jain',      color: '#4DA8FF', bg: 'rgba(77,168,255,0.12)',  dot: '🔵' },
  healthy:         { label: 'Healthy',   color: '#E8FF47', bg: 'rgba(232,255,71,0.12)', dot: '🥗' },
  egg:             { label: 'Egg',       color: '#FF8C42', bg: 'rgba(255,140,66,0.12)', dot: '🥚' },
  alcoholic:       { label: 'Alcoholic', color: '#A78BFA', bg: 'rgba(167,139,250,0.12)',dot: '🍺' },
  'non-alcoholic': { label: 'Non-Alc',  color: '#8A96A8', bg: 'rgba(138,150,168,0.12)',dot: '🥤' },
}

export const ACCESS_OPTIONS = [
  { id: 'wheelchair', emoji: '♿', label: 'Wheelchair User',    tip: 'Ramp info, accessible gates, washrooms & parking bay' },
  { id: 'visual',     emoji: '👁️', label: 'Visual Impairment', tip: 'Audio & tactile guidance tips, companion desk info' },
  { id: 'hearing',    emoji: '🦻', label: 'Hearing Impairment',tip: 'Caption & induction loop info, visual alert notes' },
  { id: 'elderly',    emoji: '🧓', label: 'Elderly / Senior',  tip: 'Lift access, rest areas, priority queue info' },
  { id: 'pram',       emoji: '🍼', label: 'Pram / Stroller',   tip: 'Stroller parking, nursing room, family washrooms' },
  { id: 'cognitive',  emoji: '🧠', label: 'Cognitive / Autism',tip: 'Quiet room, sensory kit, low-stimulation zone' },
]

export const SOS_CATEGORIES = [
  { id: 'medical',     emoji: '🏥', label: 'Medical',     color: '#FF4444' },
  { id: 'security',    emoji: '🛡️', label: 'Security',    color: '#4DA8FF' },
  { id: 'lost_person', emoji: '👦', label: 'Lost Person', color: '#A78BFA' },
  { id: 'lost_item',   emoji: '🎒', label: 'Lost Item',   color: '#FF8C42' },
  { id: 'food_issue',  emoji: '🍽️', label: 'Food Issue',  color: '#2EE89A' },
  { id: 'other',       emoji: '📣', label: 'Other',       color: '#E8FF47' },
]

export const VENUES = [
  { id: 'wankhede',    name: 'Wankhede Stadium',         city: 'Mumbai',    emoji: '🏟️' },
  { id: 'nm_stadium',  name: 'Narendra Modi Stadium',    city: 'Ahmedabad', emoji: '🏟️' },
  { id: 'chinnaswamy', name: 'M. Chinnaswamy Stadium',   city: 'Bengaluru', emoji: '🏟️' },
]

export const BLOCKS = ['A', 'B', 'C', 'D', 'E', 'F']

export const QUICK_PROMPTS = [
  { label: 'Veg food nearby 🌱',   text: 'What vegetarian food is nearest to my block?' },
  { label: 'Vegan options 🌿',     text: 'Are there any vegan food options here?' },
  { label: 'Beer & drinks 🍺',     text: 'Where can I get beer and alcoholic drinks?' },
  { label: 'Wheelchair access ♿', text: 'What accessibility facilities are available?' },
  { label: 'Score update 🏏',      text: 'What is the current match score?' },
  { label: 'Best exit 🚇',         text: 'What is the best way to exit the stadium right now?' },
  { label: "Where's my car 🅿️",   text: 'Where is my car parked and how do I get there?' },
]

// Lower score = better. Combines walk time + wait time.
// We weight wait slightly heavier (×1.4) because you can't skip a queue
// but you can walk faster.
export function score(walk, wait) {
  return walk + wait * 1.4
}

export function smartSort(items, waitMin) {
  return items
    .map(item => ({ ...item, score: score(item.walk, waitMin) }))
    .sort((a, b) => a.score - b.score)
}
