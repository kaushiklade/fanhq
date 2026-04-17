# FanHQ Backend

FastAPI backend for the FanHQ cricket venue companion app.

## Stack
- **FastAPI** — REST API
- **Firestore** — live KPIs, sessions, SOS pings
- **Gemini 1.5 Flash** — chatbot assistant
- **Cloud Run** — deployment target

---

## Project Structure

```
app/
  main.py              # FastAPI app + lifespan
  routers/
    venues.py          # GET venue, vendors, menu
    kpis.py            # GET live KPIs, phase
    sos.py             # POST SOS ping, GET status
    chat.py            # POST Gemini chat
    sessions.py        # POST create/log, GET events
    simulation.py      # GET status, POST reset/jump
  simulator/
    engine.py          # Background task — 10s ticks
    curves.py          # 24-tick KPI curve table
  services/
    firestore.py       # Firebase init + get_db()
  data/
    seed.py            # All venue/vendor/menu data
    seed_runner.py     # One-time Firestore seeder
tests/
  test_backend.py      # Unit + integration tests
Dockerfile
deploy.sh
```

---

## Local Setup

### 1. Prerequisites
```bash
python 3.12+
pip install -r requirements.txt
```

### 2. Firebase credentials
```bash
# Option A — service account key file
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json

# Option B — Application Default Credentials (ADC)
gcloud auth application-default login
```

### 3. Gemini API key
```bash
export GEMINI_API_KEY=your_gemini_api_key
```

### 4. Seed Firestore (run once)
```bash
python -m app.data.seed_runner
```

### 5. Run locally
```bash
uvicorn app.main:app --reload --port 8080
```

API docs: http://localhost:8080/docs

---

## Simulation

The 4-minute loop starts automatically on server start.

| Phase | Ticks | Duration |
|---|---|---|
| PRE  | 0–5   | 1 min |
| LIVE | 6–17  | 2 min |
| POST | 18–23 | 1 min |

Control endpoints:
```
GET  /api/v1/simulation/status     # Current tick, phase, KPIs
POST /api/v1/simulation/reset      # Jump to tick 0
POST /api/v1/simulation/jump/{n}   # Jump to specific tick 0–23
```

---

## Key API Endpoints

```
GET  /api/v1/venues/                          # List all venues
GET  /api/v1/venues/{venue_id}                # Full venue data
GET  /api/v1/venues/{venue_id}/vendors        # Vendors (filter: stall_type, dietary_tag)
GET  /api/v1/venues/{venue_id}/menu           # Menu (filter: category, dietary_tags CSV)

GET  /api/v1/kpis/{venue_id}                  # Live KPIs
GET  /api/v1/kpis/{venue_id}/phase            # Current phase

POST /api/v1/sos/ping                         # Trigger SOS ping
GET  /api/v1/sos/ping/{venue_id}/{ping_id}    # Poll acknowledgement status

POST /api/v1/chat/                            # Gemini chat

POST /api/v1/sessions/create                  # Create anonymous session
POST /api/v1/sessions/log                     # Log a user event
GET  /api/v1/sessions/{venue_id}/{session_id}/events   # Fetch session log
GET  /api/v1/sessions/{venue_id}/sessions     # All sessions for venue
```

---

## Tests

```bash
pytest tests/ -v
```

Tests cover: KPI curves, phase gating, SOS blocking, menu filtering, seed completeness, simulator reset/jump.

---

## Deploy to GCP Cloud Run

### One-time setup
```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com containerregistry.googleapis.com
```

### Deploy
```bash
export GCP_PROJECT_ID=your-project-id
export GCP_REGION=asia-south1
export GEMINI_API_KEY=your-gemini-key
export SERVICE_ACCOUNT=fanhq-sa@your-project.iam.gserviceaccount.com

chmod +x deploy.sh
./deploy.sh
```

### Service Account permissions needed
```
roles/datastore.user         # Firestore read/write
roles/aiplatform.user        # (optional, if using Vertex Gemini)
```

### Environment variables on Cloud Run
| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Gemini API key |
| `GOOGLE_APPLICATION_CREDENTIALS` | No | Auto-set when using service account on Cloud Run |

---

## Firestore Schema

```
venues/{venueId}/
  (doc fields)           name, city, capacity, gates, parking, transport, toilets,
                         accessibility_features, emergency_posts, blocks, coordinates
  kpis/current           gates, food, washroom, parking, metro, tick, updated_at
  meta/phase             phase, tick, updated_at
  vendors/{vendorId}     name, location, dietary_tags, stall_type, block_distance
  menu_items/{itemId}    name, price, dietary_tags, category, vendor_id, description
  sos_pings/{pingId}     category, block, seat, status, created_at, acknowledged_at, eta_minutes
  sessions/{sessionId}/
    (doc fields)         block, seat, access_needs, created_at
    events/{eventId}     type, data, timestamp
```

---

## Data Management (Admin Endpoints)

All admin routes: `/api/v1/admin/...`

### Seed / Reset / Wipe

| Method | Endpoint | What it does |
|---|---|---|
| `POST` | `/admin/seed` | Seed venues/vendors/menus — skips if already exists |
| `POST` | `/admin/seed?force=true` | Force re-seed — overwrites existing data |
| `POST` | `/admin/reset` | Wipe runtime data only (KPIs, phase, sessions, SOS pings). Keeps venue/menu data |
| `POST` | `/admin/wipe` | ⚠️ Wipe **everything**. Use `/admin/seed` after to restore |

### View Data

| Method | Endpoint | What it shows |
|---|---|---|
| `GET` | `/admin/data` | Summary of all 3 venues — doc counts, current phase, KPIs |
| `GET` | `/admin/data/{venue_id}` | Full dump — venue meta, vendors, menu items, live KPIs |
| `GET` | `/admin/sessions` | All sessions + events across all venues |
| `GET` | `/admin/sos` | All SOS pings across all venues |

### Typical workflows

**First run:**
```bash
# Auto-seeded on startup — nothing needed
uvicorn app.main:app --reload
```

**Reset for a fresh demo:**
```bash
curl -X POST http://localhost:8080/api/v1/admin/reset
curl -X POST http://localhost:8080/api/v1/simulation/reset
```

**View what's in Firestore right now:**
```bash
curl http://localhost:8080/api/v1/admin/data
```

**Force re-seed after data changes:**
```bash
curl -X POST "http://localhost:8080/api/v1/admin/seed?force=true"
```

**Wipe and start clean:**
```bash
curl -X POST http://localhost:8080/api/v1/admin/wipe
curl -X POST "http://localhost:8080/api/v1/admin/seed?force=true"
```

### Startup sequence (automatic)
1. `init_firestore()` — connects to Firestore
2. `_auto_seed_if_empty()` — seeds if `venues/wankhede` doesn't exist
3. `SimulatorEngine.run()` — starts 4-min KPI loop in background

### deploy.sh sequence (automatic)
1. Docker build + push
2. Cloud Run deploy
3. `GET /health` — verify service is up
4. `POST /admin/seed` — seed Firestore (skips if already done)
5. `GET /admin/data` — print data summary
6. `GET /simulation/status` — print current sim state
