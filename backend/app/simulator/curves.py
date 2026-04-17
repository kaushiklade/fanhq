"""
KPI Simulation Curves
24 ticks total — 10s each = 4 minutes
Ticks  0-5  : PRE  (1 min)  — crowd arriving, low congestion building
Ticks  6-17 : LIVE (2 min)  — peak mid-match, gate overlap early
Ticks 18-23 : POST (1 min)  — heavy exit rush then clearing

Each tick: { gates, food, washroom, parking, metro }
  gates    : wait time in minutes
  food     : wait time in minutes
  washroom : wait time in minutes
  parking  : occupancy percentage 0-100
  metro    : wait time in minutes
"""

KPI_CURVES = [
    # tick  phase   gates  food  washroom  parking  metro
    # --- PRE ---
    {"tick": 0,  "phase": "pre",  "gates": 1, "food": 1, "washroom": 1, "parking": 20, "metro": 2},
    {"tick": 1,  "phase": "pre",  "gates": 2, "food": 1, "washroom": 1, "parking": 35, "metro": 3},
    {"tick": 2,  "phase": "pre",  "gates": 3, "food": 2, "washroom": 2, "parking": 50, "metro": 4},
    {"tick": 3,  "phase": "pre",  "gates": 5, "food": 3, "washroom": 2, "parking": 62, "metro": 5},
    {"tick": 4,  "phase": "pre",  "gates": 8, "food": 4, "washroom": 3, "parking": 72, "metro": 6},
    {"tick": 5,  "phase": "pre",  "gates": 10,"food": 5, "washroom": 4, "parking": 80, "metro": 7},
    # --- LIVE (overlap: ticks 6-8 still have gate traffic) ---
    {"tick": 6,  "phase": "live", "gates": 8, "food": 6, "washroom": 5, "parking": 85, "metro": 5},
    {"tick": 7,  "phase": "live", "gates": 6, "food": 7, "washroom": 6, "parking": 88, "metro": 4},
    {"tick": 8,  "phase": "live", "gates": 4, "food": 8, "washroom": 7, "parking": 90, "metro": 3},
    {"tick": 9,  "phase": "live", "gates": 2, "food": 9, "washroom": 8, "parking": 92, "metro": 3},
    {"tick": 10, "phase": "live", "gates": 1, "food": 10,"washroom": 9, "parking": 93, "metro": 2},
    {"tick": 11, "phase": "live", "gates": 1, "food": 10,"washroom": 10,"parking": 94, "metro": 2},
    {"tick": 12, "phase": "live", "gates": 1, "food": 9, "washroom": 9, "parking": 94, "metro": 2},
    {"tick": 13, "phase": "live", "gates": 1, "food": 8, "washroom": 8, "parking": 93, "metro": 2},
    {"tick": 14, "phase": "live", "gates": 1, "food": 7, "washroom": 7, "parking": 92, "metro": 3},
    {"tick": 15, "phase": "live", "gates": 1, "food": 6, "washroom": 6, "parking": 91, "metro": 4},
    {"tick": 16, "phase": "live", "gates": 2, "food": 5, "washroom": 5, "parking": 90, "metro": 6},
    {"tick": 17, "phase": "live", "gates": 3, "food": 4, "washroom": 5, "parking": 89, "metro": 8},
    # --- POST ---
    {"tick": 18, "phase": "post", "gates": 2, "food": 3, "washroom": 12,"parking": 95, "metro": 14},
    {"tick": 19, "phase": "post", "gates": 2, "food": 2, "washroom": 9, "parking": 80, "metro": 12},
    {"tick": 20, "phase": "post", "gates": 1, "food": 2, "washroom": 6, "parking": 60, "metro": 8},
    {"tick": 21, "phase": "post", "gates": 1, "food": 1, "washroom": 4, "parking": 40, "metro": 5},
    {"tick": 22, "phase": "post", "gates": 1, "food": 1, "washroom": 2, "parking": 20, "metro": 3},
    {"tick": 23, "phase": "post", "gates": 1, "food": 1, "washroom": 1, "parking": 10, "metro": 2},
]


def get_tick_data(tick: int) -> dict:
    return KPI_CURVES[tick % 24]


def get_phase_for_tick(tick: int) -> str:
    return get_tick_data(tick)["phase"]
