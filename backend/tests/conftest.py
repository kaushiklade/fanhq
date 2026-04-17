import pytest
import sys
from unittest.mock import MagicMock

# ── Mock Firebase before ANY other imports ────────────────────────────────────
mock_fb = MagicMock()
sys.modules.setdefault("firebase_admin", mock_fb)
sys.modules.setdefault("firebase_admin.credentials", mock_fb)
sys.modules.setdefault("firebase_admin.firestore", mock_fb)
sys.modules.setdefault("google.generativeai", MagicMock())

@pytest.fixture(autouse=True)
def mock_db(monkeypatch):
    """Globally mock get_db with a chainable mock in all routers."""
    db = MagicMock()
    
    # Chainability: collection() and document() return the db itself
    db.collection.return_value = db
    db.document.return_value = db
    
    # Default doc behavior
    mock_doc = MagicMock()
    mock_doc.exists = True
    mock_doc.to_dict.return_value = {
        "phase": "live", 
        "tick": 1, 
        "gates": 3, 
        "food": 2, 
        "washroom": 2, 
        "parking": 50, 
        "metro": 4
    }
    db.get.return_value = mock_doc
    
    # Patch in the firestore service
    monkeypatch.setattr("app.services.firestore.get_db", lambda: db)
    
    # Patch in all routers that use 'from app.services import firestore'
    routers = ["sos", "kpis", "chat", "venues", "sessions", "admin"]
    for r in routers:
        try:
            monkeypatch.setattr(f"app.routers.{r}.firestore.get_db", lambda: db)
        except (AttributeError, ImportError):
            pass
            
    return db

@pytest.fixture
async def client():
    from httpx import AsyncClient, ASGITransport
    from app.main import app
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
