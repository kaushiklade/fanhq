import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

@pytest.mark.asyncio
async def test_venues_list(client, mock_db):
    # Mock result for collection().stream() or similar if needed
    # For now, let's just check it reaches the endpoint
    response = await client.get("/api/v1/venues/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
