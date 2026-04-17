"""
Full venue seed data for all 3 venues.
Run seed.py to push this to Firestore.
"""

VENUE_IDS = ["wankhede", "nm_stadium", "chinnaswamy"]

VENUES = {
    "wankhede": {
        "id": "wankhede",
        "name": "Wankhede Stadium",
        "city": "Mumbai",
        "state": "Maharashtra",
        "capacity": 33108,
        "area_sqm": 18000,
        "coordinates": {"lat": 18.9388, "lng": 72.8258},
        "address": "D Rd, Churchgate, Mumbai, Maharashtra 400020",
        "established": 1974,
        "surface": "Grass",
        "floodlit": True,
        "accessible": True,
        "blocks": ["A", "B", "C", "D", "E", "F"],
        "entry_gates": [
            {"id": "G1", "name": "Gate 1 — North", "block_access": ["A", "B"], "accessible": True, "lat": 18.9395, "lng": 72.8251},
            {"id": "G2", "name": "Gate 2 — East", "block_access": ["C", "D"], "accessible": True, "lat": 18.9390, "lng": 72.8265},
            {"id": "G3", "name": "Gate 3 — South", "block_access": ["E", "F"], "accessible": False, "lat": 18.9381, "lng": 72.8258},
            {"id": "G4", "name": "Gate 4 — VIP", "block_access": ["A", "F"], "accessible": True, "lat": 18.9388, "lng": 72.8245},
        ],
        "parking": {
            "total_slots": 800,
            "zones": [
                {"zone": "A", "capacity": 200, "accessible_slots": 10, "level": "Ground"},
                {"zone": "B", "capacity": 250, "accessible_slots": 12, "level": "Ground"},
                {"zone": "C", "capacity": 200, "accessible_slots": 8,  "level": "Level 1"},
                {"zone": "D", "capacity": 150, "accessible_slots": 6,  "level": "Level 1"},
            ]
        },
        "toilets": [
            {"id": "T1", "location": "Block A — Level 1", "accessible": True, "baby_change": True, "family_room": True},
            {"id": "T2", "location": "Block C — Ground", "accessible": True, "baby_change": False, "family_room": False},
            {"id": "T3", "location": "Block E — Level 2", "accessible": False, "baby_change": True, "family_room": False},
            {"id": "T4", "location": "North Concourse",   "accessible": True, "baby_change": True, "family_room": True},
        ],
        "accessibility_features": {
            "ramps": ["Gate 1", "Gate 2", "Gate 4", "North Concourse"],
            "lifts": ["Block A", "Block D"],
            "companion_desks": ["Gate 1 Help Desk", "Block A Info Counter"],
            "quiet_rooms": ["Block B — Level 1 Room 12"],
            "sensory_kits_available": True,
            "induction_loops": ["Block A", "Block C"],
            "accessible_viewing": ["Block A Row 1", "Block D Row 1"],
        },
        "emergency_posts": [
            {"id": "EP1", "name": "First Aid",        "location": "Gate 1 — Ground Level", "accessible": True},
            {"id": "EP2", "name": "Security Control", "location": "Gate 2 — Command Room",  "accessible": True},
            {"id": "EP3", "name": "Lost & Found",     "location": "North Concourse Desk",   "accessible": True},
        ],
        "transport": [
            {"type": "metro",   "name": "Churchgate Metro",    "walk_min": 8,  "frequency_min": 5,  "accessible": True,  "lat": 18.9354, "lng": 72.8258},
            {"type": "train",   "name": "Churchgate Station",  "walk_min": 10, "frequency_min": 8,  "accessible": True,  "lat": 18.9354, "lng": 72.8258},
            {"type": "cab",     "name": "Cab Zone East",       "walk_min": 3,  "surge": 1.4,        "accessible": False, "lat": 18.9392, "lng": 72.8270},
            {"type": "auto",    "name": "Auto Stand Gate 1",   "walk_min": 2,  "fare": "meter",     "accessible": False, "lat": 18.9396, "lng": 72.8248},
            {"type": "bus",     "name": "BEST Bus Stop",       "walk_min": 5,  "routes": ["123","83B"], "accessible": True, "lat": 18.9380, "lng": 72.8240},
            {"type": "shuttle", "name": "Stadium Shuttle",     "walk_min": 1,  "frequency_min": 15, "destination": "Bandra", "accessible": True, "lat": 18.9386, "lng": 72.8260},
        ],
    },

    "nm_stadium": {
        "id": "nm_stadium",
        "name": "Narendra Modi Stadium",
        "city": "Ahmedabad",
        "state": "Gujarat",
        "capacity": 132000,
        "area_sqm": 63000,
        "coordinates": {"lat": 23.0902, "lng": 72.0601},
        "address": "Sardar Patel Sports Enclave, Motera, Ahmedabad, Gujarat 380005",
        "established": 2020,
        "surface": "Grass",
        "floodlit": True,
        "accessible": True,
        "blocks": ["A", "B", "C", "D", "E", "F"],
        "entry_gates": [
            {"id": "G1", "name": "Gate 1 — Main Entry",  "block_access": ["A", "B"], "accessible": True,  "lat": 23.0910, "lng": 72.0590},
            {"id": "G2", "name": "Gate 2 — East Wing",   "block_access": ["C", "D"], "accessible": True,  "lat": 23.0902, "lng": 72.0615},
            {"id": "G3", "name": "Gate 3 — West Wing",   "block_access": ["E", "F"], "accessible": True,  "lat": 23.0902, "lng": 72.0585},
            {"id": "G4", "name": "Gate 4 — South VIP",   "block_access": ["A", "F"], "accessible": True,  "lat": 23.0890, "lng": 72.0601},
        ],
        "parking": {
            "total_slots": 3000,
            "zones": [
                {"zone": "A", "capacity": 800,  "accessible_slots": 30, "level": "Ground"},
                {"zone": "B", "capacity": 900,  "accessible_slots": 35, "level": "Ground"},
                {"zone": "C", "capacity": 700,  "accessible_slots": 25, "level": "Ground"},
                {"zone": "D", "capacity": 600,  "accessible_slots": 20, "level": "Ground"},
            ]
        },
        "toilets": [
            {"id": "T1", "location": "Block A — Ground", "accessible": True,  "baby_change": True,  "family_room": True},
            {"id": "T2", "location": "Block C — Level 1","accessible": True,  "baby_change": True,  "family_room": False},
            {"id": "T3", "location": "Block E — Level 2","accessible": True,  "baby_change": False, "family_room": False},
            {"id": "T4", "location": "South Concourse",  "accessible": True,  "baby_change": True,  "family_room": True},
        ],
        "accessibility_features": {
            "ramps": ["Gate 1", "Gate 2", "Gate 3", "Gate 4"],
            "lifts": ["Block A", "Block B", "Block C", "Block D"],
            "companion_desks": ["Gate 1 Help Desk", "Gate 4 VIP Desk"],
            "quiet_rooms": ["Block A — Level 2 Room 8"],
            "sensory_kits_available": True,
            "induction_loops": ["Block A", "Block B", "Block C"],
            "accessible_viewing": ["Block A Row 1", "Block B Row 1", "Block C Row 1"],
        },
        "emergency_posts": [
            {"id": "EP1", "name": "First Aid",        "location": "Gate 1 — Ground Level", "accessible": True},
            {"id": "EP2", "name": "Security Control", "location": "Central Command Room",  "accessible": True},
            {"id": "EP3", "name": "Lost & Found",     "location": "South Concourse Desk",  "accessible": True},
        ],
        "transport": [
            {"type": "metro",   "name": "Motera Metro",       "walk_min": 5,  "frequency_min": 6,  "accessible": True,  "lat": 23.0920, "lng": 72.0580},
            {"type": "cab",     "name": "Cab Zone North",     "walk_min": 4,  "surge": 1.6,        "accessible": False, "lat": 23.0915, "lng": 72.0610},
            {"type": "auto",    "name": "Auto Stand Gate 2",  "walk_min": 3,  "fare": "negotiated","accessible": False, "lat": 23.0905, "lng": 72.0620},
            {"type": "bus",     "name": "AMTS Bus Stop",      "walk_min": 7,  "routes": ["101","205"], "accessible": True, "lat": 23.0885, "lng": 72.0595},
            {"type": "shuttle", "name": "Stadium Shuttle",    "walk_min": 2,  "frequency_min": 10, "destination": "Ahmedabad Central", "accessible": True, "lat": 23.0895, "lng": 72.0601},
        ],
    },

    "chinnaswamy": {
        "id": "chinnaswamy",
        "name": "M. Chinnaswamy Stadium",
        "city": "Bengaluru",
        "state": "Karnataka",
        "capacity": 40000,
        "area_sqm": 22000,
        "coordinates": {"lat": 12.9788, "lng": 77.5996},
        "address": "MG Road, Cubbon Park, Bengaluru, Karnataka 560001",
        "established": 1969,
        "surface": "Grass",
        "floodlit": True,
        "accessible": True,
        "blocks": ["A", "B", "C", "D", "E", "F"],
        "entry_gates": [
            {"id": "G1", "name": "Gate 1 — Main",    "block_access": ["A", "B"], "accessible": True,  "lat": 12.9795, "lng": 77.5990},
            {"id": "G2", "name": "Gate 2 — East",    "block_access": ["C", "D"], "accessible": False, "lat": 12.9788, "lng": 77.6005},
            {"id": "G3", "name": "Gate 3 — South",   "block_access": ["E", "F"], "accessible": True,  "lat": 12.9780, "lng": 77.5996},
            {"id": "G4", "name": "Gate 4 — Press",   "block_access": ["A"],      "accessible": True,  "lat": 12.9792, "lng": 77.5985},
        ],
        "parking": {
            "total_slots": 600,
            "zones": [
                {"zone": "A", "capacity": 150, "accessible_slots": 8,  "level": "Ground"},
                {"zone": "B", "capacity": 180, "accessible_slots": 10, "level": "Ground"},
                {"zone": "C", "capacity": 150, "accessible_slots": 6,  "level": "Basement"},
                {"zone": "D", "capacity": 120, "accessible_slots": 5,  "level": "Basement"},
            ]
        },
        "toilets": [
            {"id": "T1", "location": "Block A — Ground", "accessible": True,  "baby_change": True,  "family_room": True},
            {"id": "T2", "location": "Block D — Level 1","accessible": True,  "baby_change": False, "family_room": False},
            {"id": "T3", "location": "Block F — Ground", "accessible": False, "baby_change": False, "family_room": False},
            {"id": "T4", "location": "East Concourse",   "accessible": True,  "baby_change": True,  "family_room": False},
        ],
        "accessibility_features": {
            "ramps": ["Gate 1", "Gate 3", "Gate 4"],
            "lifts": ["Block A", "Block C"],
            "companion_desks": ["Gate 1 Info Desk"],
            "quiet_rooms": ["Block B — Level 1 Room 5"],
            "sensory_kits_available": True,
            "induction_loops": ["Block A", "Block B"],
            "accessible_viewing": ["Block A Row 1", "Block C Row 1"],
        },
        "emergency_posts": [
            {"id": "EP1", "name": "First Aid",        "location": "Gate 1 — Ground Level", "accessible": True},
            {"id": "EP2", "name": "Security Control", "location": "Gate 3 — Control Room", "accessible": True},
            {"id": "EP3", "name": "Lost & Found",     "location": "Main Concourse Desk",   "accessible": True},
        ],
        "transport": [
            {"type": "metro",   "name": "MG Road Metro",       "walk_min": 6,  "frequency_min": 4,  "accessible": True,  "lat": 12.9752, "lng": 77.6069},
            {"type": "cab",     "name": "Cab Zone West",       "walk_min": 3,  "surge": 1.5,        "accessible": False, "lat": 12.9790, "lng": 77.5982},
            {"type": "auto",    "name": "Auto Stand Gate 3",   "walk_min": 2,  "fare": "meter",     "accessible": False, "lat": 12.9778, "lng": 77.5996},
            {"type": "bus",     "name": "BMTC Bus Stop",       "walk_min": 4,  "routes": ["500C","335E"], "accessible": True, "lat": 12.9800, "lng": 77.5985},
            {"type": "shuttle", "name": "Stadium Shuttle",     "walk_min": 1,  "frequency_min": 12, "destination": "Majestic", "accessible": True, "lat": 12.9788, "lng": 77.5990},
        ],
    },
}

# Vendors per venue
VENDORS = {
    "wankhede": [
        {"id": "W-V1", "venue_id": "wankhede", "name": "Mumbai Bites",      "location": "Block A — Level 1", "dietary_tags": ["veg", "jain"],           "stall_type": "food",      "block_distance": {"A": 2, "B": 3, "C": 5, "D": 6, "E": 8, "F": 7}},
        {"id": "W-V2", "venue_id": "wankhede", "name": "Street Eats",       "location": "Block C — Ground",  "dietary_tags": ["veg", "non-veg", "egg"],  "stall_type": "food",      "block_distance": {"A": 4, "B": 3, "C": 1, "D": 2, "E": 4, "F": 5}},
        {"id": "W-V3", "venue_id": "wankhede", "name": "Spice Garden",      "location": "Block E — Level 2", "dietary_tags": ["non-veg", "healthy"],     "stall_type": "food",      "block_distance": {"A": 7, "B": 6, "C": 4, "D": 3, "E": 1, "F": 2}},
        {"id": "W-V4", "venue_id": "wankhede", "name": "Bar & Spirits",     "location": "Block B — Level 1", "dietary_tags": ["alcoholic"],              "stall_type": "beverage",  "block_distance": {"A": 2, "B": 1, "C": 3, "D": 4, "E": 6, "F": 5}, "age_gated": True},
        {"id": "W-V5", "venue_id": "wankhede", "name": "Refreshment Corner","location": "Block D — Ground",  "dietary_tags": ["non-alcoholic"],          "stall_type": "beverage",  "block_distance": {"A": 5, "B": 4, "C": 2, "D": 1, "E": 3, "F": 4}},
    ],
    "nm_stadium": [
        {"id": "NM-V1", "venue_id": "nm_stadium", "name": "Gujarat Flavours",  "location": "Block A — Ground",  "dietary_tags": ["veg", "jain"],           "stall_type": "food",      "block_distance": {"A": 1, "B": 2, "C": 4, "D": 5, "E": 7, "F": 6}},
        {"id": "NM-V2", "venue_id": "nm_stadium", "name": "Dhaba Express",     "location": "Block C — Level 1", "dietary_tags": ["veg", "non-veg"],        "stall_type": "food",      "block_distance": {"A": 4, "B": 3, "C": 1, "D": 2, "E": 4, "F": 5}},
        {"id": "NM-V3", "venue_id": "nm_stadium", "name": "Healthy Eats",      "location": "Block E — Level 2", "dietary_tags": ["vegan", "healthy"],      "stall_type": "food",      "block_distance": {"A": 7, "B": 6, "C": 4, "D": 3, "E": 1, "F": 2}},
        {"id": "NM-V4", "venue_id": "nm_stadium", "name": "Spirits Zone",      "location": "Block B — Level 1", "dietary_tags": ["alcoholic"],             "stall_type": "beverage",  "block_distance": {"A": 2, "B": 1, "C": 3, "D": 4, "E": 6, "F": 5}, "age_gated": True},
        {"id": "NM-V5", "venue_id": "nm_stadium", "name": "Cool Drinks Corner","location": "Block D — Ground",  "dietary_tags": ["non-alcoholic"],         "stall_type": "beverage",  "block_distance": {"A": 5, "B": 4, "C": 2, "D": 1, "E": 3, "F": 4}},
    ],
    "chinnaswamy": [
        {"id": "CS-V1", "venue_id": "chinnaswamy", "name": "South Spice",       "location": "Block A — Ground",  "dietary_tags": ["veg", "non-veg"],        "stall_type": "food",      "block_distance": {"A": 1, "B": 2, "C": 4, "D": 5, "E": 7, "F": 6}},
        {"id": "CS-V2", "venue_id": "chinnaswamy", "name": "Tiffin Centre",     "location": "Block C — Level 1", "dietary_tags": ["veg", "jain", "vegan"],  "stall_type": "food",      "block_distance": {"A": 4, "B": 3, "C": 1, "D": 2, "E": 4, "F": 5}},
        {"id": "CS-V3", "venue_id": "chinnaswamy", "name": "Chettinad Corner",  "location": "Block E — Ground",  "dietary_tags": ["non-veg", "egg"],        "stall_type": "food",      "block_distance": {"A": 7, "B": 6, "C": 4, "D": 3, "E": 1, "F": 2}},
        {"id": "CS-V4", "venue_id": "chinnaswamy", "name": "Brew Bar",          "location": "Block B — Level 1", "dietary_tags": ["alcoholic"],             "stall_type": "beverage",  "block_distance": {"A": 2, "B": 1, "C": 3, "D": 4, "E": 6, "F": 5}, "age_gated": True},
        {"id": "CS-V5", "venue_id": "chinnaswamy", "name": "Filter Coffee Hub", "location": "Block D — Ground",  "dietary_tags": ["non-alcoholic"],         "stall_type": "beverage",  "block_distance": {"A": 5, "B": 4, "C": 2, "D": 1, "E": 3, "F": 4}},
    ],
}

# Menu items per venue
MENU_ITEMS = {
    "wankhede": [
        # Food — Mumbai Bites (W-V1)
        {"id": "W-M1",  "vendor_id": "W-V1", "venue_id": "wankhede", "name": "Vada Pav",           "description": "Mumbai's iconic street burger — spiced potato fritter in a bun",     "price": 60,  "dietary_tags": ["veg"],           "category": "food"},
        {"id": "W-M2",  "vendor_id": "W-V1", "venue_id": "wankhede", "name": "Pav Bhaji",          "description": "Spiced mixed vegetable curry with buttered buns",                    "price": 120, "dietary_tags": ["veg"],           "category": "food"},
        {"id": "W-M3",  "vendor_id": "W-V1", "venue_id": "wankhede", "name": "Jain Pav Bhaji",     "description": "No onion no garlic version of the classic",                          "price": 130, "dietary_tags": ["veg", "jain"],   "category": "food"},
        {"id": "W-M4",  "vendor_id": "W-V1", "venue_id": "wankhede", "name": "Upma",               "description": "Semolina breakfast snack, lightly spiced",                           "price": 80,  "dietary_tags": ["veg", "healthy"],"category": "food"},
        # Food — Street Eats (W-V2)
        {"id": "W-M5",  "vendor_id": "W-V2", "venue_id": "wankhede", "name": "Chicken Frankie",    "description": "Spicy chicken wrap — Mumbai street style",                           "price": 150, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "W-M6",  "vendor_id": "W-V2", "venue_id": "wankhede", "name": "Egg Frankie",        "description": "Egg and spice wrap, quick and filling",                              "price": 100, "dietary_tags": ["egg"],           "category": "food"},
        {"id": "W-M7",  "vendor_id": "W-V2", "venue_id": "wankhede", "name": "Paneer Frankie",     "description": "Cottage cheese and pepper wrap",                                     "price": 120, "dietary_tags": ["veg"],           "category": "food"},
        # Food — Spice Garden (W-V3)
        {"id": "W-M8",  "vendor_id": "W-V3", "venue_id": "wankhede", "name": "Keema Pav",          "description": "Spiced minced mutton with soft buns",                                "price": 180, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "W-M9",  "vendor_id": "W-V3", "venue_id": "wankhede", "name": "Grilled Chicken",    "description": "Tandoor-grilled chicken, served with mint chutney",                  "price": 220, "dietary_tags": ["non-veg","healthy"],"category": "food"},
        {"id": "W-M10", "vendor_id": "W-V3", "venue_id": "wankhede", "name": "Fruit Bowl",         "description": "Seasonal fresh fruit with chaat masala",                             "price": 90,  "dietary_tags": ["veg","vegan","healthy","jain"], "category": "food"},
        # Beverages — Bar & Spirits (W-V4)
        {"id": "W-M11", "vendor_id": "W-V4", "venue_id": "wankhede", "name": "Kingfisher Beer",    "description": "330ml chilled lager",                                                "price": 200, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        {"id": "W-M12", "vendor_id": "W-V4", "venue_id": "wankhede", "name": "Tuborg Beer",        "description": "330ml premium lager",                                                "price": 220, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        {"id": "W-M13", "vendor_id": "W-V4", "venue_id": "wankhede", "name": "Whisky Peg",         "description": "30ml blended whisky with soda",                                      "price": 350, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        # Beverages — Refreshment Corner (W-V5)
        {"id": "W-M14", "vendor_id": "W-V5", "venue_id": "wankhede", "name": "Sugarcane Juice",    "description": "Fresh pressed sugarcane with ginger and lemon",                      "price": 60,  "dietary_tags": ["non-alcoholic","vegan"], "category": "beverage"},
        {"id": "W-M15", "vendor_id": "W-V5", "venue_id": "wankhede", "name": "Limca",              "description": "Chilled lemon-lime soda",                                            "price": 50,  "dietary_tags": ["non-alcoholic"], "category": "beverage"},
        {"id": "W-M16", "vendor_id": "W-V5", "venue_id": "wankhede", "name": "Masala Chaas",       "description": "Spiced buttermilk — cooling and refreshing",                         "price": 50,  "dietary_tags": ["non-alcoholic","healthy"], "category": "beverage"},
        {"id": "W-M17", "vendor_id": "W-V5", "venue_id": "wankhede", "name": "Cold Coffee",        "description": "Chilled coffee with milk and ice",                                   "price": 80,  "dietary_tags": ["non-alcoholic"], "category": "beverage"},
    ],
    "nm_stadium": [
        # Food — Gujarat Flavours (NM-V1)
        {"id": "NM-M1",  "vendor_id": "NM-V1", "venue_id": "nm_stadium", "name": "Dhokla",           "description": "Steamed fermented chickpea cake — light and tangy",                 "price": 70,  "dietary_tags": ["veg","jain"],    "category": "food"},
        {"id": "NM-M2",  "vendor_id": "NM-V1", "venue_id": "nm_stadium", "name": "Fafda-Jalebi",     "description": "Crispy chickpea strips with sweet jalebi — Gujarati classic",      "price": 90,  "dietary_tags": ["veg"],           "category": "food"},
        {"id": "NM-M3",  "vendor_id": "NM-V1", "venue_id": "nm_stadium", "name": "Thepla",           "description": "Spiced flatbread with methi — ideal stadium snack",                "price": 60,  "dietary_tags": ["veg","jain"],    "category": "food"},
        {"id": "NM-M4",  "vendor_id": "NM-V1", "venue_id": "nm_stadium", "name": "Khandvi",          "description": "Rolled gram flour snack with coconut and coriander",               "price": 80,  "dietary_tags": ["veg","jain","healthy"], "category": "food"},
        # Food — Dhaba Express (NM-V2)
        {"id": "NM-M5",  "vendor_id": "NM-V2", "venue_id": "nm_stadium", "name": "Dal Baati",        "description": "Baked wheat balls with spiced lentil gravy",                       "price": 150, "dietary_tags": ["veg"],           "category": "food"},
        {"id": "NM-M6",  "vendor_id": "NM-V2", "venue_id": "nm_stadium", "name": "Mutton Seekh",     "description": "Minced mutton skewers with coriander chutney",                     "price": 220, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "NM-M7",  "vendor_id": "NM-V2", "venue_id": "nm_stadium", "name": "Egg Bhurji Pav",  "description": "Scrambled spiced eggs with soft buns",                             "price": 110, "dietary_tags": ["egg"],           "category": "food"},
        # Food — Healthy Eats (NM-V3)
        {"id": "NM-M8",  "vendor_id": "NM-V3", "venue_id": "nm_stadium", "name": "Sprouts Chaat",    "description": "Mixed sprouted legumes with lemon and spices",                     "price": 80,  "dietary_tags": ["vegan","healthy","jain"], "category": "food"},
        {"id": "NM-M9",  "vendor_id": "NM-V3", "venue_id": "nm_stadium", "name": "Quinoa Bowl",      "description": "Quinoa with roasted veggies and tahini",                           "price": 180, "dietary_tags": ["vegan","healthy"],"category": "food"},
        {"id": "NM-M10", "vendor_id": "NM-V3", "venue_id": "nm_stadium", "name": "Undhiyu",          "description": "Mixed winter vegetable dish — Gujarati specialty",                  "price": 160, "dietary_tags": ["veg","jain","healthy"], "category": "food"},
        # Beverages — Spirits Zone (NM-V4)
        {"id": "NM-M11", "vendor_id": "NM-V4", "venue_id": "nm_stadium", "name": "Tuborg Beer",      "description": "330ml chilled premium lager",                                      "price": 220, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        {"id": "NM-M12", "vendor_id": "NM-V4", "venue_id": "nm_stadium", "name": "Rum & Cola",       "description": "30ml dark rum with chilled cola",                                  "price": 320, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        # Beverages — Cool Drinks Corner (NM-V5)
        {"id": "NM-M13", "vendor_id": "NM-V5", "venue_id": "nm_stadium", "name": "Aam Panna",        "description": "Raw mango cooler with cumin — perfect summer drink",               "price": 60,  "dietary_tags": ["non-alcoholic","vegan","healthy"], "category": "beverage"},
        {"id": "NM-M14", "vendor_id": "NM-V5", "venue_id": "nm_stadium", "name": "Chaas",            "description": "Chilled salted buttermilk with coriander",                         "price": 40,  "dietary_tags": ["non-alcoholic","healthy"], "category": "beverage"},
        {"id": "NM-M15", "vendor_id": "NM-V5", "venue_id": "nm_stadium", "name": "Jaljeera",         "description": "Tangy spiced cumin water — digestive and refreshing",              "price": 40,  "dietary_tags": ["non-alcoholic","vegan","healthy"], "category": "beverage"},
        {"id": "NM-M16", "vendor_id": "NM-V5", "venue_id": "nm_stadium", "name": "Frooti",           "description": "Chilled mango fruit drink",                                        "price": 30,  "dietary_tags": ["non-alcoholic"],  "category": "beverage"},
    ],
    "chinnaswamy": [
        # Food — South Spice (CS-V1)
        {"id": "CS-M1",  "vendor_id": "CS-V1", "venue_id": "chinnaswamy", "name": "Masala Dosa",      "description": "Crispy rice crepe with spiced potato filling and chutneys",         "price": 90,  "dietary_tags": ["veg"],           "category": "food"},
        {"id": "CS-M2",  "vendor_id": "CS-V1", "venue_id": "chinnaswamy", "name": "Chicken Biryani",  "description": "Fragrant Ambur-style biryani with raita",                          "price": 220, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "CS-M3",  "vendor_id": "CS-V1", "venue_id": "chinnaswamy", "name": "Egg Rice",         "description": "Spiced egg fried rice — quick and filling",                        "price": 130, "dietary_tags": ["egg"],           "category": "food"},
        # Food — Tiffin Centre (CS-V2)
        {"id": "CS-M4",  "vendor_id": "CS-V2", "venue_id": "chinnaswamy", "name": "Idli Sambar",      "description": "Soft steamed rice cakes with lentil stew",                         "price": 70,  "dietary_tags": ["veg","vegan"],   "category": "food"},
        {"id": "CS-M5",  "vendor_id": "CS-V2", "venue_id": "chinnaswamy", "name": "Medu Vada",        "description": "Crispy lentil donuts with chutney",                                "price": 60,  "dietary_tags": ["veg","vegan"],   "category": "food"},
        {"id": "CS-M6",  "vendor_id": "CS-V2", "venue_id": "chinnaswamy", "name": "Jain Upma",        "description": "No onion no garlic semolina snack",                                "price": 80,  "dietary_tags": ["veg","jain"],    "category": "food"},
        {"id": "CS-M7",  "vendor_id": "CS-V2", "venue_id": "chinnaswamy", "name": "Pongal",           "description": "Rice and lentil comfort dish with pepper and ghee",                "price": 80,  "dietary_tags": ["veg","healthy"], "category": "food"},
        # Food — Chettinad Corner (CS-V3)
        {"id": "CS-M8",  "vendor_id": "CS-V3", "venue_id": "chinnaswamy", "name": "Chettinad Chicken","description": "Bold spiced chicken curry with rice — South India's finest",         "price": 250, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "CS-M9",  "vendor_id": "CS-V3", "venue_id": "chinnaswamy", "name": "Prawn Fry",        "description": "Pepper-marinated shallow-fried prawns",                            "price": 280, "dietary_tags": ["non-veg"],       "category": "food"},
        {"id": "CS-M10", "vendor_id": "CS-V3", "venue_id": "chinnaswamy", "name": "Egg Kothu",        "description": "Shredded parotta with spiced egg stir-fry",                        "price": 150, "dietary_tags": ["egg"],           "category": "food"},
        # Beverages — Brew Bar (CS-V4)
        {"id": "CS-M11", "vendor_id": "CS-V4", "venue_id": "chinnaswamy", "name": "Kingfisher Ultra", "description": "330ml premium strong lager",                                       "price": 210, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        {"id": "CS-M12", "vendor_id": "CS-V4", "venue_id": "chinnaswamy", "name": "Bira White",       "description": "330ml wheat ale — light and citrusy",                              "price": 230, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        {"id": "CS-M13", "vendor_id": "CS-V4", "venue_id": "chinnaswamy", "name": "Whisky Soda",      "description": "30ml blended whisky with sparkling water",                         "price": 340, "dietary_tags": ["alcoholic"],     "category": "beverage"},
        # Beverages — Filter Coffee Hub (CS-V5)
        {"id": "CS-M14", "vendor_id": "CS-V5", "venue_id": "chinnaswamy", "name": "Filter Coffee",    "description": "South Indian decoction coffee with frothy milk",                   "price": 50,  "dietary_tags": ["non-alcoholic"], "category": "beverage"},
        {"id": "CS-M15", "vendor_id": "CS-V5", "venue_id": "chinnaswamy", "name": "Tender Coconut",   "description": "Fresh tender coconut water — natural and cooling",                 "price": 70,  "dietary_tags": ["non-alcoholic","vegan","healthy"], "category": "beverage"},
        {"id": "CS-M16", "vendor_id": "CS-V5", "venue_id": "chinnaswamy", "name": "Nannari Sherbet",  "description": "Indian sarsaparilla syrup with chilled water — rare and refreshing","price": 60,  "dietary_tags": ["non-alcoholic","healthy"], "category": "beverage"},
        {"id": "CS-M17", "vendor_id": "CS-V5", "venue_id": "chinnaswamy", "name": "Buttermilk",       "description": "Chilled spiced chaas with curry leaves",                           "price": 40,  "dietary_tags": ["non-alcoholic","healthy"], "category": "beverage"},
    ],
}
