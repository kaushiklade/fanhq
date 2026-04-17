/**
 * Frontend simulation engine
 * Runs independently of backend — drives phase + KPI state locally for demo
 *
 * Timeline:
 *   PRE:  60s  — 10 ticks × 6s each
 *   LIVE: 120s — 20 ticks × 6s each  (rich ups/downs)
 *   POST: 60s  — 10 ticks × 6s each
 *   Total: 240s = 4 minutes
 */

// Each entry: { phase, gates, food, washroom, parking, metro, score }
export const SIM_TICKS = [
  // ── PRE (ticks 0-9, 6s each = 60s) ─────────────────────────────────────
  // Stadium opening, trickle of early arrivals
  { phase:'pre', gates:1, food:1, washroom:1, parking:12, metro:2,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Match starts soon', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:2, food:1, washroom:1, parking:22, metro:3,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Toss in 20 minutes', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:3, food:2, washroom:1, parking:34, metro:4,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Players warming up', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:5, food:2, washroom:2, parking:48, metro:5,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Toss in 5 minutes', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:7, food:3, washroom:2, parking:58, metro:6,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'IND won toss — batting', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:9, food:4, washroom:3, parking:67, metro:7,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Match about to begin!', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:11, food:5, washroom:4, parking:74, metro:8,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Play begins in 1 minute', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:12, food:5, washroom:4, parking:79, metro:8,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'Play begins in 30 seconds', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:13, food:6, washroom:5, parking:82, metro:9,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'First ball delivered!', crr:'—', rrr:'—', target:'—' }},
  { phase:'pre', gates:10, food:6, washroom:5, parking:84, metro:8,
    score:{ team1:'IND', score1:'—', overs1:'—', team2:'AUS', score2:'—', overs2:'—', status:'IND: Early pressure', crr:'—', rrr:'—', target:'—' }},

  // ── LIVE (ticks 10-29, 6s each = 120s) ──────────────────────────────────
  // Overlap: latecomers still arriving, food/wash building
  { phase:'live', gates:8, food:7, washroom:6, parking:86, metro:5,
    score:{ team1:'IND', score1:'18/0', overs1:'3.0', team2:'AUS', score2:'—', overs2:'—', status:'Good start for IND', crr:'6.00', rrr:'—', target:'—' }},
  { phase:'live', gates:6, food:8, washroom:7, parking:88, metro:4,
    score:{ team1:'IND', score1:'34/1', overs1:'6.2', team2:'AUS', score2:'—', overs2:'—', status:'Wicket! Rohit out for 22', crr:'5.36', rrr:'—', target:'—' }},
  { phase:'live', gates:4, food:9, washroom:8, parking:90, metro:3,
    score:{ team1:'IND', score1:'67/1', overs1:'11.0', team2:'AUS', score2:'—', overs2:'—', status:'Virat building nicely', crr:'6.09', rrr:'—', target:'—' }},
  { phase:'live', gates:3, food:10, washroom:9, parking:92, metro:3,
    score:{ team1:'IND', score1:'98/2', overs1:'16.4', team2:'AUS', score2:'—', overs2:'—', status:'Another wicket falls!', crr:'5.88', rrr:'—', target:'—' }},
  { phase:'live', gates:2, food:11, washroom:10, parking:93, metro:3,
    score:{ team1:'IND', score1:'124/2', overs1:'20.0', team2:'AUS', score2:'—', overs2:'—', status:'Powerplay ends — IND 124/2', crr:'6.20', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:10, washroom:10, parking:94, metro:2,
    score:{ team1:'IND', score1:'156/2', overs1:'25.0', team2:'AUS', score2:'—', overs2:'—', status:'SIX! Virat on fire 🔥', crr:'6.24', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:9, washroom:9, parking:94, metro:2,
    score:{ team1:'IND', score1:'178/3', overs1:'29.1', team2:'AUS', score2:'—', overs2:'—', status:'Virat OUT — brilliant 89', crr:'6.10', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:8, washroom:8, parking:93, metro:2,
    score:{ team1:'IND', score1:'201/3', overs1:'33.0', team2:'AUS', score2:'—', overs2:'—', status:'IND accelerating!', crr:'6.09', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:7, washroom:7, parking:92, metro:3,
    score:{ team1:'IND', score1:'224/4', overs1:'37.0', team2:'AUS', score2:'—', overs2:'—', status:'Big over — 18 runs!', crr:'6.05', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:6, washroom:6, parking:91, metro:3,
    score:{ team1:'IND', score1:'251/4', overs1:'41.0', team2:'AUS', score2:'—', overs2:'—', status:'IND 251/4 — on track', crr:'6.12', rrr:'—', target:'—' }},
  // Mid-match — washroom peak, food rush
  { phase:'live', gates:1, food:8, washroom:11, parking:91, metro:3,
    score:{ team1:'IND', score1:'265/5', overs1:'43.0', team2:'AUS', score2:'—', overs2:'—', status:'Drinks break', crr:'6.16', rrr:'—', target:'—' }},
  { phase:'live', gates:1, food:9, washroom:10, parking:90, metro:4,
    score:{ team1:'IND', score1:'276/5', overs1:'44.3', team2:'AUS', score2:'—', overs2:'—', status:'Last 5 overs — final push!', crr:'6.20', rrr:'—', target:'—' }},
  { phase:'live', gates:2, food:7, washroom:8, parking:90, metro:5,
    score:{ team1:'IND', score1:'291/6', overs1:'46.0', team2:'AUS', score2:'—', overs2:'—', status:'IND total: 291/6', crr:'6.33', rrr:'—', target:'—' }},
  { phase:'live', gates:2, food:5, washroom:6, parking:89, metro:6,
    score:{ team1:'IND', score1:'307/7', overs1:'48.0', team2:'AUS', score2:'—', overs2:'—', status:'IND finish at 307! Great innings', crr:'6.40', rrr:'—', target:'308' }},
  // AUS chasing begins
  { phase:'live', gates:2, food:6, washroom:5, parking:89, metro:7,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'12/0', overs2:'2.0', status:'AUS chase begins', crr:'6.00', rrr:'7.17', target:'308' }},
  { phase:'live', gates:2, food:5, washroom:5, parking:88, metro:7,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'44/1', overs2:'7.0', status:'Wicket! Warner out 28', crr:'6.29', rrr:'7.52', target:'308' }},
  { phase:'live', gates:3, food:4, washroom:5, parking:88, metro:8,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'89/1', overs2:'14.0', status:'AUS looking strong', crr:'6.36', rrr:'7.42', target:'308' }},
  { phase:'live', gates:3, food:4, washroom:4, parking:87, metro:9,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'134/2', overs2:'22.0', status:'AUS needs 174 off 28 overs', crr:'6.09', rrr:'6.21', target:'308' }},
  { phase:'live', gates:3, food:3, washroom:4, parking:87, metro:10,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'178/4', overs2:'32.0', status:'Match on a knife edge!', crr:'5.56', rrr:'7.17', target:'308' }},
  { phase:'live', gates:3, food:3, washroom:4, parking:86, metro:11,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'241/5', overs2:'40.0', status:'AUS needs 67 off 10 — tense!', crr:'6.03', rrr:'6.70', target:'308' }},

  // ── POST (ticks 30-39, 6s each = 60s) ───────────────────────────────────
  // Immediate rush, then clearing
  { phase:'post', gates:2, food:3, washroom:14, parking:96, metro:15,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'🏆 IND WON by 43 runs!', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:2, food:2, washroom:11, parking:88, metro:13,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'🏆 IND WON — presentation on', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:2, washroom:8,  parking:74, metro:11,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Exit in phases — avoid rush', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:5,  parking:58, metro:8,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Metro fastest — 8 min wait', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:3,  parking:42, metro:6,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Congestion clearing', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:2,  parking:30, metro:4,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Parking Zone A mostly clear', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:1,  parking:22, metro:3,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Good time to head out now', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:1,  parking:16, metro:2,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'All zones clearing well', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:1,  parking:10, metro:2,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Metro & cabs available', crr:'5.28', rrr:'—', target:'308' }},
  { phase:'post', gates:1, food:1, washroom:1,  parking:8,  metro:1,
    score:{ team1:'IND', score1:'307/7', overs1:'50.0', team2:'AUS', score2:'264/9', overs2:'50.0', status:'Safe travels! 🏏', crr:'5.28', rrr:'—', target:'308' }},
]

export const TOTAL_TICKS   = SIM_TICKS.length  // 40
export const TICK_INTERVAL = 6000              // 6 seconds

// Phase boundaries
export const PHASE_RANGES = {
  pre:  { start: 0,  end: 9,  label: 'PRE-MATCH',    color: '#4DA8FF', totalTicks: 10 },
  live: { start: 10, end: 29, label: 'LIVE MATCH',   color: '#2EE89A', totalTicks: 20 },
  post: { start: 30, end: 39, label: 'POST MATCH',   color: '#FF8C42', totalTicks: 10 },
}

export function getTickData(tick) {
  return SIM_TICKS[Math.min(tick, TOTAL_TICKS - 1)]
}

export function getPhaseProgress(tick) {
  const data = getTickData(tick)
  const range = PHASE_RANGES[data.phase]
  const tickInPhase = tick - range.start
  const progress = (tickInPhase / (range.totalTicks - 1)) * 100
  return { phase: data.phase, tickInPhase, totalInPhase: range.totalTicks, progress: Math.min(progress, 100), ...range }
}
