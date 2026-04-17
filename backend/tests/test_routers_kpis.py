import pytest

@pytest.mark.asyncio
async def test_get_venue_kpis(client, mock_db):
    response = await client.get("/api/v1/kpis/wankhede")
    assert response.status_code == 200
    data = response.json()
    assert "gates" in data
    assert "food" in data
    assert "parking" in data
    assert "tick" in data
