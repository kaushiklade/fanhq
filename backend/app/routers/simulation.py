from fastapi import APIRouter
from app.simulator.curves import KPI_CURVES

router = APIRouter()

# Reference to simulator set at app startup
_simulator = None


def set_simulator(sim):
    global _simulator
    _simulator = sim


@router.get("/status")
async def sim_status():
    if not _simulator:
        return {"running": False}
    tick = _simulator.current_tick
    curve = KPI_CURVES[tick]
    return {
        "running": _simulator.is_running,
        "tick": tick,
        "phase": curve["phase"],
        "kpis": {k: curve[k] for k in ["gates", "food", "washroom", "parking", "metro"]},
    }


@router.post("/reset")
async def sim_reset():
    if _simulator:
        _simulator.reset()
    return {"status": "reset", "tick": 0}


@router.post("/jump/{tick}")
async def sim_jump(tick: int):
    if _simulator:
        _simulator.set_tick(tick)
    return {"status": "jumped", "tick": tick}
