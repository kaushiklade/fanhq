import pytest
from unittest.mock import patch, MagicMock

@pytest.mark.asyncio
async def test_chat_assistant_success(client, mock_db):
    # Mock Gemini
    mock_response = MagicMock()
    mock_response.text = "Hello! I am your FanHQ assistant."
    
    with patch("app.routers.chat.genai.GenerativeModel") as mock_model:
        # Mock start_chat chain
        mock_chat = MagicMock()
        mock_chat.send_message.return_value = mock_response
        mock_model.return_value.start_chat.return_value = mock_chat
        
        with patch.dict("os.environ", {"GEMINI_API_KEY": "test-key"}):
            response = await client.post("/api/v1/chat/", json={
                "venue_id": "wankhede",
                "session_id": "test-session",
                "message": "Hi",
                "block": "A",
                "history": []
            })
            
    assert response.status_code == 200
    assert response.json()["reply"] == "Hello! I am your FanHQ assistant."

@pytest.mark.asyncio
async def test_chat_assistant_missing_key(client):
    with patch.dict("os.environ", {"GEMINI_API_KEY": ""}):
        # Mock patch.dict might not work if it's already set in the env
        # So we manually patch it in the test
        with patch("os.environ.get", return_value=None):
            response = await client.post("/api/v1/chat/", json={
                "venue_id": "wankhede",
                "session_id": "test-session",
                "message": "Hi"
            })
    assert response.status_code == 500
    assert "GEMINI_API_KEY not set" in response.json()["detail"]
