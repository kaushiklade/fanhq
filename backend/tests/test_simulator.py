import pytest
from app.simulator.engine import SimulatorEngine

def test_simulator_initial_state():
    sim = SimulatorEngine()
    assert sim.current_tick == 0
    assert sim.is_running is False

def test_simulator_reset():
    sim = SimulatorEngine()
    sim.current_tick = 10
    sim.reset()
    assert sim.current_tick == 0

def test_simulator_set_tick():
    sim = SimulatorEngine()
    sim.set_tick(5)
    assert sim.current_tick == 5
    sim.set_tick(999) # Should cap at TOTAL_TICKS - 1
    assert sim.current_tick == 23 
