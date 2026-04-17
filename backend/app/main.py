import asyncio
import logging
from dotenv import load_dotenv

load_dotenv()

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import venues, kpis, sos, chat, sessions, simulation
from app.simulator.engine import SimulatorEngine
from app.services.firestore import init_firestore, get_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

simulator: SimulatorEngine = None


def _auto_seed_if_empty():
    """Seed Firestore on first boot if venues collection is empty."""
    from app.data.seed_runner import seed
    db = get_db()
    doc = db.collection("venues").document("wankhede").get()
    if not doc.exists:
        logger.info("Firestore empty — running auto-seed...")
        seed()
        logger.info("Auto-seed complete.")
    else:
        logger.info("Firestore already seeded — skipping auto-seed.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    global simulator
    init_firestore()
    _auto_seed_if_empty()
    simulator = SimulatorEngine()
    simulation.set_simulator(simulator)
    task = asyncio.create_task(simulator.run())
    logger.info("Simulator started")
    yield
    task.cancel()
    logger.info("Simulator stopped")


app = FastAPI(
    title="FanHQ Backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(venues.router,     prefix="/api/v1/venues",     tags=["venues"])
app.include_router(kpis.router,       prefix="/api/v1/kpis",       tags=["kpis"])
app.include_router(sos.router,        prefix="/api/v1/sos",        tags=["sos"])
app.include_router(chat.router,       prefix="/api/v1/chat",       tags=["chat"])
app.include_router(sessions.router,   prefix="/api/v1/sessions",   tags=["sessions"])
app.include_router(simulation.router, prefix="/api/v1/simulation", tags=["simulation"])


@app.get("/health")
async def health():
    return {"status": "ok", "simulator": simulator.is_running if simulator else False}

# Admin routes — data management
from app.routers import admin
app.include_router(admin.router, prefix="/api/v1/admin", tags=["admin"])
