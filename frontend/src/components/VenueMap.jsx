/**
 * VenueMap — offline-first SVG stadium map with transport stops
 * No network required. Shows stadium outline, gates, transport stops,
 * and highlights the user's current block.
 * Each venue has a tailored layout.
 */

// Transport stop positions per venue (normalised 0-100 coords)
const VENUE_MAPS = {
    wankhede: {
        label: 'Wankhede Stadium',
        stadium: { cx: 50, cy: 50, rx: 28, ry: 22 },
        gates: [
            { id: 'G1', label: 'Gate 1', x: 50, y: 22, accessible: true },
            { id: 'G2', label: 'Gate 2', x: 80, y: 50, accessible: true },
            { id: 'G3', label: 'Gate 3', x: 50, y: 78, accessible: false },
            { id: 'G4', label: 'Gate 4', x: 20, y: 50, accessible: true },
        ],
        stops: [
            { type: 'metro', label: 'Metro', emoji: '🚇', x: 50, y: 6, color: '#4DA8FF' },
            { type: 'train', label: 'Station', emoji: '🚆', x: 62, y: 6, color: '#A78BFA' },
            { type: 'cab', label: 'Cabs', emoji: '🚕', x: 88, y: 35, color: '#FF8C42' },
            { type: 'auto', label: 'Auto', emoji: '🛺', x: 88, y: 62, color: '#E8FF47' },
            { type: 'bus', label: 'Bus', emoji: '🚌', x: 22, y: 88, color: '#2EE89A' },
            { type: 'shuttle', label: 'Shuttle', emoji: '🚐', x: 50, y: 92, color: '#FF4444' },
        ],
        blocks: [
            { id: 'A', x: 50, y: 32 }, { id: 'B', x: 62, y: 38 },
            { id: 'C', x: 65, y: 52 }, { id: 'D', x: 58, y: 64 },
            { id: 'E', x: 42, y: 64 }, { id: 'F', x: 35, y: 52 },
        ],
    },
    nm_stadium: {
        label: 'Narendra Modi Stadium',
        stadium: { cx: 50, cy: 50, rx: 32, ry: 26 },
        gates: [
            { id: 'G1', label: 'Gate 1', x: 50, y: 18, accessible: true },
            { id: 'G2', label: 'Gate 2', x: 84, y: 50, accessible: true },
            { id: 'G3', label: 'Gate 3', x: 16, y: 50, accessible: true },
            { id: 'G4', label: 'Gate 4', x: 50, y: 82, accessible: true },
        ],
        stops: [
            { type: 'metro', label: 'Metro', emoji: '🚇', x: 28, y: 6, color: '#4DA8FF' },
            { type: 'cab', label: 'Cabs', emoji: '🚕', x: 90, y: 28, color: '#FF8C42' },
            { type: 'auto', label: 'Auto', emoji: '🛺', x: 90, y: 62, color: '#E8FF47' },
            { type: 'bus', label: 'Bus', emoji: '🚌', x: 50, y: 93, color: '#2EE89A' },
            { type: 'shuttle', label: 'Shuttle', emoji: '🚐', x: 20, y: 88, color: '#FF4444' },
        ],
        blocks: [
            { id: 'A', x: 50, y: 30 }, { id: 'B', x: 64, y: 38 },
            { id: 'C', x: 68, y: 54 }, { id: 'D', x: 58, y: 67 },
            { id: 'E', x: 40, y: 67 }, { id: 'F', x: 32, y: 54 },
        ],
    },
    chinnaswamy: {
        label: 'M. Chinnaswamy Stadium',
        stadium: { cx: 50, cy: 50, rx: 25, ry: 20 },
        gates: [
            { id: 'G1', label: 'Gate 1', x: 50, y: 24, accessible: true },
            { id: 'G2', label: 'Gate 2', x: 76, y: 50, accessible: false },
            { id: 'G3', label: 'Gate 3', x: 50, y: 76, accessible: true },
            { id: 'G4', label: 'Gate 4', x: 24, y: 50, accessible: true },
        ],
        stops: [
            { type: 'metro', label: 'Metro', emoji: '🚇', x: 78, y: 8, color: '#4DA8FF' },
            { type: 'cab', label: 'Cabs', emoji: '🚕', x: 88, y: 38, color: '#FF8C42' },
            { type: 'auto', label: 'Auto', emoji: '🛺', x: 50, y: 90, color: '#E8FF47' },
            { type: 'bus', label: 'Bus', emoji: '🚌', x: 14, y: 30, color: '#2EE89A' },
            { type: 'shuttle', label: 'Shuttle', emoji: '🚐', x: 50, y: 8, color: '#FF4444' },
        ],
        blocks: [
            { id: 'A', x: 50, y: 34 }, { id: 'B', x: 62, y: 41 },
            { id: 'C', x: 63, y: 54 }, { id: 'D', x: 53, y: 63 },
            { id: 'E', x: 38, y: 58 }, { id: 'F', x: 36, y: 44 },
        ],
    },
}

// Step-by-step directions from stadium to each stop type
const DIRECTIONS = {
    metro: ['Exit via nearest gate', 'Follow METRO signs (blue)', 'Walk to metro entrance (~5-8 min)', 'Platform signs inside station'],
    train: ['Exit Gate 1 North', 'Walk straight 10 min south', 'Follow RAILWAY signs', 'Platform board at entrance'],
    cab: ['Exit Gate 2 East', 'Cab zone is 3 min walk right', 'Open Uber/Ola to confirm pickup', 'Wait at marked bay'],
    auto: ['Exit Gate 1 or Gate 3', 'Auto stand is at gate exit', 'Negotiate or use meter', 'Confirm destination before boarding'],
    bus: ['Exit Gate 3 South', 'Bus stop 5 min walk left', 'Check route board at stop', 'Board from front door'],
    shuttle: ['Exit via main gate', 'Shuttle bay is marked in yellow', 'Check destination board', 'Free or fixed fare — ask driver'],
}

export default function VenueMap({ venueId, userBlock, filterType }) {
    const mapData = VENUE_MAPS[venueId] || VENUE_MAPS.wankhede
    const { stadium, gates, stops, blocks } = mapData

    const visibleStops = filterType ? stops.filter(s => s.type === filterType) : stops

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* SVG Map */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
                <svg viewBox="0 0 100 100" style={{ width: '100%', display: 'block' }}>
                    {/* Background */}
                    <rect width="100" height="100" fill="var(--surface)" />

                    {/* Road ring around stadium */}
                    <ellipse cx={stadium.cx} cy={stadium.cy} rx={stadium.rx + 10} ry={stadium.ry + 10}
                        fill="none" stroke="var(--border)" strokeWidth="4" strokeDasharray="2,2" />

                    {/* Stadium bowl */}
                    <ellipse cx={stadium.cx} cy={stadium.cy} rx={stadium.rx} ry={stadium.ry}
                        fill="rgba(77,168,255,0.06)" stroke="#4DA8FF" strokeWidth="1.2" />

                    {/* Pitch */}
                    <ellipse cx={stadium.cx} cy={stadium.cy} rx={stadium.rx * 0.35} ry={stadium.ry * 0.35}
                        fill="rgba(46,232,154,0.15)" stroke="rgba(46,232,154,0.4)" strokeWidth="0.6" />
                    <text x={stadium.cx} y={stadium.cy + 1.5} textAnchor="middle" fontSize="3.5" fill="rgba(46,232,154,0.7)" fontWeight="bold">PITCH</text>

                    {/* Block labels */}
                    {blocks.map(b => (
                        <g key={b.id}>
                            <circle cx={b.x} cy={b.y} r="4.5"
                                fill={userBlock === b.id ? '#E8FF47' : 'rgba(255,255,255,0.06)'}
                                stroke={userBlock === b.id ? '#E8FF47' : 'var(--border)'}
                                strokeWidth="0.8" />
                            <text x={b.x} y={b.y + 1.4} textAnchor="middle" fontSize="3.5"
                                fill={userBlock === b.id ? '#08090B' : 'var(--dim)'} fontWeight="900">
                                {b.id}
                            </text>
                        </g>
                    ))}

                    {/* Gates */}
                    {gates.map(g => (
                        <g key={g.id}>
                            <rect x={g.x - 3} y={g.y - 2} width="6" height="4" rx="1"
                                fill="rgba(232,255,71,0.15)" stroke="#E8FF47" strokeWidth="0.8" />
                            <text x={g.x} y={g.y + 1.2} textAnchor="middle" fontSize="2.4" fill="#E8FF47" fontWeight="bold">
                                {g.id}{g.accessible ? '♿' : ''}
                            </text>
                        </g>
                    ))}

                    {/* Transport stops */}
                    {visibleStops.map(s => (
                        <g key={s.type}>
                            {/* Connector line to stadium edge */}
                            <line
                                x1={stadium.cx + (s.x - stadium.cx) * 0.62}
                                y1={stadium.cy + (s.y - stadium.cy) * 0.62}
                                x2={s.x} y2={s.y}
                                stroke={s.color} strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="1.5,1.5"
                            />
                            {/* Stop circle */}
                            <circle cx={s.x} cy={s.y} r="5.5"
                                fill={`${s.color}22`} stroke={s.color} strokeWidth="1" />
                            <text x={s.x} y={s.y + 1.5} textAnchor="middle" fontSize="4.5">{s.emoji}</text>
                            {/* Label below */}
                            <text x={s.x} y={s.y + 9} textAnchor="middle" fontSize="2.8" fill={s.color} fontWeight="800">{s.label}</text>
                        </g>
                    ))}

                    {/* YOU ARE HERE pin */}
                    {userBlock && (() => {
                        const b = blocks.find(bl => bl.id === userBlock)
                        return b ? (
                            <g>
                                <circle cx={b.x} cy={b.y - 7} r="2.5" fill="#FF4444" />
                                <text x={b.x} y={b.y - 5.5} textAnchor="middle" fontSize="3" fill="white" fontWeight="900">▼</text>
                                <text x={b.x} y={b.y - 10} textAnchor="middle" fontSize="2.6" fill="#FF4444" fontWeight="900">YOU</text>
                            </g>
                        ) : null
                    })()}
                </svg>

                {/* Legend */}
                <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {[['#E8FF47', '■ Gates'], ['#4DA8FF', '● Block'], ['rgba(46,232,154,0.6)', '● Pitch']].map(([c, l]) => (
                        <span key={l} style={{ fontSize: 9, fontWeight: 700, color: c }}>{l}</span>
                    ))}
                    {visibleStops.slice(0, 4).map(s => (
                        <span key={s.type} style={{ fontSize: 9, fontWeight: 700, color: s.color }}>{s.emoji} {s.label}</span>
                    ))}
                </div>
            </div>

            {/* Step-by-step directions for filtered type */}
            {filterType && DIRECTIONS[filterType] && (
                <div>
                    <div style={{ color: 'var(--muted)', fontSize: 10, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                        Directions to {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                    </div>
                    {DIRECTIONS[filterType].map((step, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
                            <div style={{ background: '#E8FF47', color: '#08090B', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, flexShrink: 0 }}>
                                {i + 1}
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1.4, paddingTop: 2 }}>{step}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}