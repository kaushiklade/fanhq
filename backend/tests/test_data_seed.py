import pytest
from app.data.seed import VENUE_IDS, VENUES, MENU_ITEMS, VENDORS

def test_venue_ids_completeness():
    assert "wankhede" in VENUE_IDS
    assert "nm_stadium" in VENUE_IDS
    assert "chinnaswamy" in VENUE_IDS

def test_all_venues_have_metadata():
    for vid in VENUE_IDS:
        assert vid in VENUES
        v = VENUES[vid]
        assert "name" in v
        assert "city" in v
        assert "entry_gates" in v
        assert len(v["entry_gates"]) >= 2
        assert "transport" in v
        assert len(v["transport"]) >= 3

def test_all_venues_have_menus():
    for vid in VENUE_IDS:
        assert vid in MENU_ITEMS
        assert len(MENU_ITEMS[vid]) >= 5
        # Check for dietary tags
        for item in MENU_ITEMS[vid]:
            assert "dietary_tags" in item
            assert isinstance(item["dietary_tags"], list)

def test_all_venues_have_vendors():
    for vid in VENUE_IDS:
        assert vid in VENDORS
        assert len(VENDORS[vid]) >= 3
        for vendor in VENDORS[vid]:
            assert "block_distance" in vendor
            assert len(vendor["block_distance"]) >= 1
