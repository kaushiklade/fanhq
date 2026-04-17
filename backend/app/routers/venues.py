from fastapi import APIRouter, HTTPException
from app.services import firestore

router = APIRouter()


@router.get("/")
async def list_venues():
    db = firestore.get_db()
    docs = db.collection("venues").stream()
    venues = []
    for doc in docs:
        data = doc.to_dict()
        venues.append({
            "id": doc.id,
            "name": data.get("name"),
            "city": data.get("city"),
            "capacity": data.get("capacity"),
            "coordinates": data.get("coordinates"),
        })
    return venues


@router.get("/{venue_id}")
async def get_venue(venue_id: str):
    db = firestore.get_db()
    doc = db.collection("venues").document(venue_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Venue not found")
    return doc.to_dict()


@router.get("/{venue_id}/vendors")
async def get_vendors(venue_id: str, stall_type: str = None, dietary_tag: str = None):
    db = firestore.get_db()
    ref = db.collection("venues").document(venue_id).collection("vendors")
    docs = ref.stream()
    vendors = [d.to_dict() for d in docs]
    if stall_type:
        vendors = [v for v in vendors if v.get("stall_type") == stall_type]
    if dietary_tag:
        vendors = [v for v in vendors if dietary_tag in v.get("dietary_tags", [])]
    return vendors


@router.get("/{venue_id}/menu")
async def get_menu(venue_id: str, category: str = None, dietary_tags: str = None):
    """
    dietary_tags: comma-separated list e.g. veg,jain
    Returns items matching ALL specified tags (AND logic).
    """
    db = firestore.get_db()
    ref = db.collection("venues").document(venue_id).collection("menu_items")
    docs = ref.stream()
    items = [d.to_dict() for d in docs]

    if category:
        items = [i for i in items if i.get("category") == category]

    if dietary_tags:
        tags = [t.strip() for t in dietary_tags.split(",")]
        items = [i for i in items if all(t in i.get("dietary_tags", []) for t in tags)]

    return items
