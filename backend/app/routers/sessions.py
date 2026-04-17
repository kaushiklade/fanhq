import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import firestore

router = APIRouter()


class SessionCreateRequest(BaseModel):
    venue_id: str
    block: str | None = None
    seat: str | None = None
    access_needs: list[str] = []


class EventLogRequest(BaseModel):
    session_id: str
    venue_id: str
    event_type: str
    data: dict = {}


@router.post("/create")
async def create_session(req: SessionCreateRequest):
    db = firestore.get_db()
    session_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    session_data = {
        "id": session_id,
        "venue_id": req.venue_id,
        "block": req.block,
        "seat": req.seat,
        "access_needs": req.access_needs,
        "created_at": now,
    }

    db.collection("venues").document(req.venue_id)\
      .collection("sessions").document(session_id).set(session_data)

    # Log session start
    db.collection("venues").document(req.venue_id)\
      .collection("sessions").document(session_id)\
      .collection("events").add({
          "type": "session_start",
          "data": {"block": req.block, "access_needs": req.access_needs},
          "timestamp": now,
      })

    return {"session_id": session_id, "created_at": now.isoformat()}


@router.post("/log")
async def log_event(req: EventLogRequest):
    db = firestore.get_db()
    db.collection("venues").document(req.venue_id)\
      .collection("sessions").document(req.session_id)\
      .collection("events").add({
          "type": req.event_type,
          "data": req.data,
          "timestamp": datetime.now(timezone.utc),
      })
    return {"status": "logged"}


@router.get("/{venue_id}/{session_id}/events")
async def get_session_events(venue_id: str, session_id: str):
    db = firestore.get_db()
    ref = db.collection("venues").document(venue_id)\
            .collection("sessions").document(session_id)\
            .collection("events")
    docs = ref.order_by("timestamp").stream()
    events = []
    for doc in docs:
        data = doc.to_dict()
        if data.get("timestamp"):
            data["timestamp"] = data["timestamp"].isoformat()
        events.append(data)
    return events


@router.get("/{venue_id}/sessions")
async def list_venue_sessions(venue_id: str):
    db = firestore.get_db()
    docs = db.collection("venues").document(venue_id)\
             .collection("sessions").stream()
    sessions = []
    for doc in docs:
        data = doc.to_dict()
        for f in ["created_at"]:
            if data.get(f):
                data[f] = data[f].isoformat()
        sessions.append(data)
    return sessions
