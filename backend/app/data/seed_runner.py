"""
Run once to seed Firestore with venue, vendor, and menu data.
Usage: python -m app.data.seed_runner
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from app.services.firestore import init_firestore, get_db
from app.data.seed import VENUES, VENDORS, MENU_ITEMS


def seed():
    init_firestore()
    db = get_db()
    print("Seeding Firestore...")

    for venue_id, venue in VENUES.items():
        # Write venue meta
        db.collection("venues").document(venue_id).set(venue)
        print(f"  ✓ Venue: {venue['name']}")

        # Write vendors
        for vendor in VENDORS.get(venue_id, []):
            db.collection("venues").document(venue_id)\
              .collection("vendors").document(vendor["id"]).set(vendor)
        print(f"    ✓ {len(VENDORS.get(venue_id, []))} vendors")

        # Write menu items
        for item in MENU_ITEMS.get(venue_id, []):
            db.collection("venues").document(venue_id)\
              .collection("menu_items").document(item["id"]).set(item)
        print(f"    ✓ {len(MENU_ITEMS.get(venue_id, []))} menu items")

        # Initialize KPIs
        db.collection("venues").document(venue_id)\
          .collection("kpis").document("current").set({
              "gates": 1, "food": 1, "washroom": 1, "parking": 20, "metro": 2,
              "tick": 0, "updated_at": None,
          })

        # Initialize phase
        db.collection("venues").document(venue_id)\
          .collection("meta").document("phase").set({
              "phase": "pre", "tick": 0, "updated_at": None,
          })

    print("\nSeeding complete.")


if __name__ == "__main__":
    seed()
