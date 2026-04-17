import asyncio
import random
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import firestore

router = APIRouter()

VALID_CATEGORIES = ["medical", "security", "lost_person", "lost_item", "food_issue", "other"]


class SOSPingRequest(BaseModel):
    venue_id: str
    session_id: str
    category: str
    block: str
    seat: str | None = None
    note: str | None = None


@router.post("/ping")
async def sos_ping(req: SOSPingRequest):
    if req.category not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of {VALID_CATEGORIES}")

    db = firestore.get_db()

    # Check phase — block pings in pre phase
    phase_doc = db.collection("venues").document(req.venue_id)\
                  .collection("meta").document("phase").get()
    if phase_doc.exists:
        phase = phase_doc.to_dict().get("phase", "pre")
        if phase == "pre":
            raise HTTPException(status_code=403, detail="SOS pings are disabled in pre-match phase")

    ping_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    # Write ping to Firestore
    ping_data = {
        "id": ping_id,
        "venue_id": req.venue_id,
        "session_id": req.session_id,
        "category": req.category,
        "block": req.block,
        "seat": req.seat,
        "note": req.note,
        "status": "pinging",
        "created_at": now,
        "acknowledged_at": None,
        "eta_minutes": None,
    }
    db.collection("venues").document(req.venue_id)\
      .collection("sos_pings").document(ping_id).set(ping_data)

    # Log to session events
    _log_event(db, req.venue_id, req.session_id, "sos_ping", {
        "ping_id": ping_id,
        "category": req.category,
        "block": req.block,
    })

    # Simulate async acknowledgement
    asyncio.create_task(_acknowledge_ping(req.venue_id, ping_id))

    return {"ping_id": ping_id, "status": "pinging", "message": "Coordinator is being notified..."}


@router.get("/ping/{venue_id}/{ping_id}")
async def get_ping_status(venue_id: str, ping_id: str):
    db = firestore.get_db()
    doc = db.collection("venues").document(venue_id)\
            .collection("sos_pings").document(ping_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Ping not found")
    data = doc.to_dict()
    for field in ["created_at", "acknowledged_at"]:
        if data.get(field):
            data[field] = data[field].isoformat()
    return data


async def _acknowledge_ping(venue_id: str, ping_id: str):
    delay = random.uniform(3, 5)
    await asyncio.sleep(delay)
    db = firestore.get_db()
    now = datetime.now(timezone.utc)
    eta = random.randint(3, 8)
    db.collection("venues").document(venue_id)\
      .collection("sos_pings").document(ping_id).update({
          "status": "acknowledged",
          "acknowledged_at": now,
          "eta_minutes": eta,
      })


def _log_event(db, venue_id: str, session_id: str, event_type: str, data: dict):
    db.collection("venues").document(venue_id)\
      .collection("sessions").document(session_id)\
      .collection("events").add({
          "type": event_type,
          "data": data,
          "timestamp": datetime.now(timezone.utc),
      })
