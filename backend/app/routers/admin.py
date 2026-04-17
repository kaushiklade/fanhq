"""
Admin router — data management endpoints.
All routes prefixed: /api/v1/admin

Endpoints:
  POST /seed          — seed all venues/vendors/menus (skips if exists)
  POST /seed/force    — force re-seed (overwrites existing data)
  POST /reset         — wipe all runtime data (KPIs, phase, sessions, SOS pings)
  POST /wipe          — wipe EVERYTHING including venue/vendor/menu data
  GET  /data          — view all seeded data summary
  GET  /data/{venue_id} — view full data for one venue
  GET  /sessions      — view all sessions across all venues
  GET  /sos           — view all SOS pings across all venues
"""

from datetime import datetime, timezone
from fastapi import APIRouter
from app.services import firestore
from app.data.seed import VENUES, VENDORS, MENU_ITEMS, VENUE_IDS

router = APIRouter()


# ── Seed ──────────────────────────────────────────────────────────────────────

@router.post("/seed")
async def seed_data(force: bool = False):
    """
    Seed Firestore with venue/vendor/menu data.
    Pass ?force=true to overwrite existing data.
    """
    from app.data.seed_runner import seed
    db = firestore.get_db()
    doc = db.collection("venues").document("wankhede").get()

    if doc.exists and not force:
        return {"status": "skipped", "reason": "Data already exists. Use ?force=true to overwrite."}

    seed()
    return {"status": "seeded", "venues": VENUE_IDS}


# ── Reset ─────────────────────────────────────────────────────────────────────

@router.post("/reset")
async def reset_runtime_data():
    """
    Wipe all runtime data: KPIs, phase, sessions, SOS pings.
    Keeps venue/vendor/menu data intact.
    """
    db = firestore.get_db()
    cleared = {"kpis": 0, "phases": 0, "sessions": 0, "sos_pings": 0}

    for venue_id in VENUE_IDS:
        venue_ref = db.collection("venues").document(venue_id)

        # Reset KPIs to tick-0 values
        venue_ref.collection("kpis").document("current").set({
            "gates": 1, "food": 1, "washroom": 1, "parking": 20, "metro": 2,
            "tick": 0, "updated_at": datetime.now(timezone.utc),
        })
        cleared["kpis"] += 1

        # Reset phase to pre
        venue_ref.collection("meta").document("phase").set({
            "phase": "pre", "tick": 0, "updated_at": datetime.now(timezone.utc),
        })
        cleared["phases"] += 1

        # Delete all SOS pings
        pings = venue_ref.collection("sos_pings").stream()
        for p in pings:
            p.reference.delete()
            cleared["sos_pings"] += 1

        # Delete all sessions + their events
        sessions = venue_ref.collection("sessions").stream()
        for s in sessions:
            events = s.reference.collection("events").stream()
            for e in events:
                e.reference.delete()
            s.reference.delete()
            cleared["sessions"] += 1

    return {"status": "reset", "cleared": cleared}


# ── Wipe ──────────────────────────────────────────────────────────────────────

@router.post("/wipe")
async def wipe_all_data():
    """
    ⚠️  Wipe EVERYTHING — venue meta, vendors, menus, KPIs, sessions, SOS pings.
    Use /seed after this to restore.
    """
    db = firestore.get_db()
    cleared = {}

    for venue_id in VENUE_IDS:
        venue_ref = db.collection("venues").document(venue_id)
        count = 0

        for sub in ["kpis", "meta", "vendors", "menu_items", "sos_pings"]:
            docs = venue_ref.collection(sub).stream()
            for d in docs:
                d.reference.delete()
                count += 1

        sessions = venue_ref.collection("sessions").stream()
        for s in sessions:
            events = s.reference.collection("events").stream()
            for e in events:
                e.reference.delete()
                count += 1
            s.reference.delete()
            count += 1

        venue_ref.delete()
        cleared[venue_id] = count

    return {"status": "wiped", "deleted_docs": cleared}


# ── View Data ─────────────────────────────────────────────────────────────────

@router.get("/data")
async def view_data_summary():
    """Summary of all seeded data across venues."""
    db = firestore.get_db()
    summary = {}

    for venue_id in VENUE_IDS:
        venue_ref = db.collection("venues").document(venue_id)
        venue_doc = venue_ref.get()

        vendors = list(venue_ref.collection("vendors").stream())
        menu_items = list(venue_ref.collection("menu_items").stream())
        sessions = list(venue_ref.collection("sessions").stream())
        sos_pings = list(venue_ref.collection("sos_pings").stream())
        kpi_doc = venue_ref.collection("kpis").document("current").get()
        phase_doc = venue_ref.collection("meta").document("phase").get()

        summary[venue_id] = {
            "exists": venue_doc.exists,
            "vendors": len(vendors),
            "menu_items": len(menu_items),
            "sessions": len(sessions),
            "sos_pings": len(sos_pings),
            "current_phase": phase_doc.to_dict().get("phase") if phase_doc.exists else None,
            "current_tick": phase_doc.to_dict().get("tick") if phase_doc.exists else None,
            "kpis": kpi_doc.to_dict() if kpi_doc.exists else None,
        }

        # Serialize datetimes
        if summary[venue_id]["kpis"] and summary[venue_id]["kpis"].get("updated_at"):
            summary[venue_id]["kpis"]["updated_at"] = summary[venue_id]["kpis"]["updated_at"].isoformat()

    return summary


@router.get("/data/{venue_id}")
async def view_venue_data(venue_id: str):
    """Full data dump for one venue."""
    db = firestore.get_db()
    venue_ref = db.collection("venues").document(venue_id)

    venue_doc = venue_ref.get()
    vendors = [d.to_dict() for d in venue_ref.collection("vendors").stream()]
    menu_items = [d.to_dict() for d in venue_ref.collection("menu_items").stream()]
    kpi_doc = venue_ref.collection("kpis").document("current").get()
    phase_doc = venue_ref.collection("meta").document("phase").get()

    kpis = kpi_doc.to_dict() if kpi_doc.exists else None
    if kpis and kpis.get("updated_at"):
        kpis["updated_at"] = kpis["updated_at"].isoformat()

    phase = phase_doc.to_dict() if phase_doc.exists else None
    if phase and phase.get("updated_at"):
        phase["updated_at"] = phase["updated_at"].isoformat()

    return {
        "venue": venue_doc.to_dict() if venue_doc.exists else None,
        "vendors": vendors,
        "menu_items": menu_items,
        "kpis": kpis,
        "phase": phase,
    }


# ── View Sessions ─────────────────────────────────────────────────────────────

@router.get("/sessions")
async def view_all_sessions():
    """All sessions across all venues with event counts."""
    db = firestore.get_db()
    result = {}

    for venue_id in VENUE_IDS:
        venue_sessions = []
        sessions = db.collection("venues").document(venue_id)\
                     .collection("sessions").stream()

        for s in sessions:
            data = s.to_dict()
            events = list(s.reference.collection("events").stream())
            if data.get("created_at"):
                data["created_at"] = data["created_at"].isoformat()
            data["event_count"] = len(events)
            data["events"] = [
                {**e.to_dict(), "timestamp": e.to_dict()["timestamp"].isoformat()}
                for e in events
            ]
            venue_sessions.append(data)

        result[venue_id] = venue_sessions

    return result


# ── View SOS Pings ────────────────────────────────────────────────────────────

@router.get("/sos")
async def view_all_sos_pings():
    """All SOS pings across all venues."""
    db = firestore.get_db()
    result = {}

    for venue_id in VENUE_IDS:
        pings = []
        docs = db.collection("venues").document(venue_id)\
                 .collection("sos_pings").stream()

        for d in docs:
            data = d.to_dict()
            for f in ["created_at", "acknowledged_at"]:
                if data.get(f):
                    data[f] = data[f].isoformat()
            pings.append(data)

        result[venue_id] = pings

    return result
