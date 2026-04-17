import pytest
from app.simulator.curves import get_tick_data, KPI_CURVES

def test_curves_tick_count():
    assert len(KPI_CURVES) == 24

def test_curves_phases():
    # 0-5 pre
    # 6-17 live
    # 18-23 post
    assert all(c["phase"] == "pre" for c in KPI_CURVES[0:6])
    assert all(c["phase"] == "live" for c in KPI_CURVES[6:18])
    assert all(c["phase"] == "post" for c in KPI_CURVES[18:24])

def test_get_tick_data_wrap():
    # Tick 24 should wrap to tick 0
    d0 = get_tick_data(0)
    d24 = get_tick_data(24)
    assert d24["tick"] == d0["tick"]
    assert d24["phase"] == d0["phase"]

def test_curve_values_range():
    for c in KPI_CURVES:
        assert 0 <= c["parking"] <= 100
        assert c["gates"] >= 0
        assert c["food"] >= 0
        assert c["metro"] >= 0
