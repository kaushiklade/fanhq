from fastapi import APIRouter, HTTPException
from app.services import firestore

router = APIRouter()


@router.get("/{venue_id}")
async def get_kpis(venue_id: str):
    db = firestore.get_db()
    doc = db.collection("venues").document(venue_id)\
            .collection("kpis").document("current").get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="KPIs not found")
    data = doc.to_dict()
    # Serialize datetime
    if data.get("updated_at"):
        data["updated_at"] = data["updated_at"].isoformat()
    return data


@router.get("/{venue_id}/phase")
async def get_phase(venue_id: str):
    db = firestore.get_db()
    doc = db.collection("venues").document(venue_id)\
            .collection("meta").document("phase").get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Phase not found")
    data = doc.to_dict()
    if data.get("updated_at"):
        data["updated_at"] = data["updated_at"].isoformat()
    return data
