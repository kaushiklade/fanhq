import pytest
from unittest.mock import MagicMock

@pytest.mark.asyncio
async def test_sos_ping_blocked_in_pre(client, mock_db):
    # Mock doc for phase check
    mock_doc = MagicMock()
    mock_doc.exists = True
    mock_doc.to_dict.return_value = {"phase": "pre"}
    
    # In RecursiveMock, db.collection().document().get() returns db.get()
    mock_db.get.return_value = mock_doc

    response = await client.post("/api/v1/sos/ping", json={
        "venue_id": "wankhede",
        "session_id": "test-session",
        "category": "medical",
        "block": "A"
    })
    assert response.status_code == 403
    assert "disabled in pre-match phase" in response.json()["detail"]

@pytest.mark.asyncio
async def test_sos_ping_success_in_live(client, mock_db):
    # Mock doc for phase check
    mock_doc = MagicMock()
    mock_doc.exists = True
    mock_doc.to_dict.return_value = {"phase": "live"}
    
    mock_db.get.return_value = mock_doc

    response = await client.post("/api/v1/sos/ping", json={
        "venue_id": "wankhede",
        "session_id": "test-session",
        "category": "medical",
        "block": "A"
    })
    assert response.status_code == 200
    assert "ping_id" in response.json()

@pytest.mark.asyncio
async def test_sos_ping_invalid_category(client):
    response = await client.post("/api/v1/sos/ping", json={
        "venue_id": "wankhede",
        "session_id": "test-session",
        "category": "invalid_cat",
        "block": "A"
    })
    assert response.status_code == 400
