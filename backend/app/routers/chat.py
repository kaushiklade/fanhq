import os
import json
from datetime import datetime, timezone

import google.generativeai as genai
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import firestore
from app.data.seed import VENUES, VENDORS, MENU_ITEMS

router = APIRouter()


def _get_gemini():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not set")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel("gemini-1.5-flash")


class ChatRequest(BaseModel):
    venue_id: str
    session_id: str
    message: str
    block: str | None = None
    seat: str | None = None
    parking_token: str | None = None
    parking_zone: str | None = None
    access_needs: list[str] = []
    history: list[dict] = []  # [{role: user|model, parts: [text]}]


@router.post("/")
async def chat(req: ChatRequest):
    db = firestore.get_db()

    # Get live KPIs and phase
    kpi_doc = db.collection("venues").document(req.venue_id)\
                .collection("kpis").document("current").get()
    phase_doc = db.collection("venues").document(req.venue_id)\
                  .collection("meta").document("phase").get()

    kpis = kpi_doc.to_dict() if kpi_doc.exists else {}
    phase_data = phase_doc.to_dict() if phase_doc.exists else {}

    venue = VENUES.get(req.venue_id, {})
    vendors = VENDORS.get(req.venue_id, [])
    menu = MENU_ITEMS.get(req.venue_id, [])

    # Build context
    context = _build_context(req, venue, vendors, menu, kpis, phase_data)

    model = _get_gemini()

    # Build conversation history
    history = []
    for msg in req.history[-10:]:  # Last 10 turns
        history.append({"role": msg["role"], "parts": [msg["parts"]]})

    chat_session = model.start_chat(history=history)
    full_prompt = f"{context}\n\nUser: {req.message}"
    response = chat_session.send_message(full_prompt)
    reply = response.text

    # Log event
    _log_event(db, req.venue_id, req.session_id, "chat", {
        "message": req.message,
        "reply": reply[:200],  # truncate for log
    })

    return {"reply": reply, "venue_id": req.venue_id}


def _build_context(req: ChatRequest, venue: dict, vendors: list, menu: list, kpis: dict, phase_data: dict) -> str:
    menu_summary = json.dumps([
        {"name": m["name"], "price": m["price"], "tags": m["dietary_tags"], "vendor": m["vendor_id"]}
        for m in menu
    ], indent=2)

    vendor_summary = json.dumps([
        {"id": v["id"], "name": v["name"], "location": v["location"],
         "tags": v["dietary_tags"], "type": v["stall_type"],
         "distance_from_block": v["block_distance"].get(req.block, "?")}
        for v in vendors
    ], indent=2)

    transport_summary = json.dumps(venue.get("transport", []), indent=2)

    return f"""You are FanHQ Assistant — a helpful, concise match-day companion for cricket fans at {venue.get('name', 'the stadium')}.

CURRENT STATE:
- Phase: {phase_data.get('phase', 'unknown')}
- Live KPIs: Gates wait={kpis.get('gates')}min, Food wait={kpis.get('food')}min, Washroom wait={kpis.get('washroom')}min, Parking={kpis.get('parking')}%, Metro wait={kpis.get('metro')}min

USER CONTEXT:
- Block: {req.block or 'not set'}
- Seat: {req.seat or 'not set'}
- Parking: Token={req.parking_token or 'unknown'}, Zone={req.parking_zone or 'unknown'}
- Accessibility needs: {', '.join(req.access_needs) if req.access_needs else 'none'}

VENUE:
- Name: {venue.get('name')}
- City: {venue.get('city')}
- Gates: {json.dumps(venue.get('entry_gates', []))}
- Emergency posts: {json.dumps(venue.get('emergency_posts', []))}
- Accessibility: {json.dumps(venue.get('accessibility_features', {}))}

FOOD & BEVERAGE:
Vendors: {vendor_summary}
Menu: {menu_summary}

TRANSPORT:
{transport_summary}

RULES:
- Be concise. 2-4 sentences max unless listing items.
- For SOS/emergency, always say: "Please use the SOS tab immediately."
- For dietary filters, only recommend items matching the user's needs.
- For parking directions, use the zone and token to give specific steps.
- Never invent information not in the context above.
"""


def _log_event(db, venue_id: str, session_id: str, event_type: str, data: dict):
    db.collection("venues").document(venue_id)\
      .collection("sessions").document(session_id)\
      .collection("events").add({
          "type": event_type,
          "data": data,
          "timestamp": datetime.now(timezone.utc),
      })
