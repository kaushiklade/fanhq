import asyncio
import logging
from datetime import datetime, timezone

from app.services.firestore import get_db
from app.simulator.curves import get_tick_data, KPI_CURVES
from app.data.seed import VENUE_IDS

logger = logging.getLogger(__name__)

TICK_INTERVAL = 10  # seconds
TOTAL_TICKS = 24


class SimulatorEngine:
    def __init__(self):
        self.current_tick = 0
        self.is_running = False

    async def run(self):
        self.is_running = True
        while True:
            try:
                await self._tick()
                self.current_tick = (self.current_tick + 1) % TOTAL_TICKS
                await asyncio.sleep(TICK_INTERVAL)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Simulator error: {e}")
                await asyncio.sleep(TICK_INTERVAL)
        self.is_running = False

    async def _tick(self):
        data = get_tick_data(self.current_tick)
        db = get_db()
        now = datetime.now(timezone.utc)

        for venue_id in VENUE_IDS:
            venue_ref = db.collection("venues").document(venue_id)

            # Update KPIs
            venue_ref.collection("kpis").document("current").set({
                "gates": data["gates"],
                "food": data["food"],
                "washroom": data["washroom"],
                "parking": data["parking"],
                "metro": data["metro"],
                "tick": self.current_tick,
                "updated_at": now,
            })

            # Update phase
            venue_ref.collection("meta").document("phase").set({
                "phase": data["phase"],
                "tick": self.current_tick,
                "updated_at": now,
            })

        logger.info(f"Tick {self.current_tick} | phase={data['phase']} | gates={data['gates']}m food={data['food']}m parking={data['parking']}%")

    def reset(self):
        """Reset simulation to tick 0."""
        self.current_tick = 0

    def set_tick(self, tick: int):
        """Jump to specific tick (for testing)."""
        self.current_tick = max(0, min(tick, TOTAL_TICKS - 1))
