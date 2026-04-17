# FanHQ — The Smart Stadium Experience

FanHQ is a real-time smart stadium companion app designed to eliminate the friction of live sporting events. Using a real-time digital twin approach, FanHQ provides fans with live wait times, smart venue navigation, and contextual AI assistance.

---

## 🏟️ Chosen Vertical: Fan Engagement & Smart Venue Management

FanHQ addresses the "last-mile" experience of a stadium visit. While most apps focus on betting or highlights, FanHQ focuses on the **physical experience**:
- Navigating to the best entry gate.
- Finding food with the shortest queue.
- Managing accessibility needs.
- Handling emergency (SOS) situations.
- Locating parked vehicles in massive lots.

---

## 🛠️ Approach and Logic

The solution is built on a **High-Sync Architecture** where the stadium state is simulated in real-time and pushed to all fans simultaneously.

### 1. The Digital Twin (Backend)
The backend (FastAPI) runs a **Simulator Engine** that manages the state of the stadium:
- **Phase Management**: Shifts the stadium between `PRE`, `LIVE`, and `POST` match phases.
- **KPI Simulation**: Generates dynamic wait times for gates, food stalls, washrooms, and transport based on the match phase (e.g., washroom queues spike during innings breaks).
- **Firestore Sync**: Every state change is pushed to a Google Cloud Firestore database.

### 2. Smart Recommendation Engine (Frontend)
The frontend doesn't just display data; it provides **proactive guidance**.
- **The "Total Time" Algorithm**: Instead of just showing the "nearest" facility, FanHQ calculates a "Best Now" score:
  `Score = Walk Time + (Wait Time * 1.4)`
- **Logic**: We weight wait time higher because walking is active, while queuing is frustrating. The app will often suggest a facility 2 minutes further away if the queue is 5 minutes shorter.

### 3. Visual Context (VenueMap)
We use an **Offline-First SVG Mapping System** that:
- Highlights the user's current block.
- Shows real-time transport stop status (Metro, Cabs, etc.).
- Provides gate-specific directions without requiring heavy map SDKs or GPS in high-density (low signal) environments.

---

## 🚀 How the Solution Works

1.  **Onboarding**: The user identifies their seat via a manual input or a **Smart Ticket Import** (parsing booking text).
2.  **Live Dashboard**: The app subscribes to Firestore `onSnapshot` listeners. As the simulator "ticks" every few seconds, the UI updates instantly with new wait times and scores.
3.  **Contextual Assistant**: A Gemini-powered AI Assistant has full context of the user's location, accessibility needs, and the current stadium state to answer questions like *"Where is the nearest veg food with no queue?"*
4.  **SOS Flow**: A dedicated emergency channel allows fans to ping security or medical staff, with real-time acknowledgement and ETA tracking.

---

## 📋 Assumptions Made

- **Block-Level Accuracy**: We assume stadium navigation is best served by "Block" (e.g., Block A, Block B) rather than precise GPS, which is notoriously unreliable inside concrete stadium bowls.
- **Simulated Patterning**: The simulation logic assumes linear wait-time growth during peak periods (entry/exit/breaks) to provide a realistic demonstration of the "Smart Scoring" benefits.
- **Stable Digital Identity**: Uses Firebase Anonymous Auth to provide a unique session without forcing a high-friction login process during the event.

---

## ⚙️ Tech Stack

- **Frontend**: React 18 (Vite), Zustand, Tailwind CSS, Firestore.
- **Backend**: Python (FastAPI), Firebase Admin SDK.
- **AI**: Gemini 1.5 Flash.

---

## 🛠️ Unified Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
# Set GOOGLE_APPLICATION_CREDENTIALS in .env
python -m uvicorn app.main:app --port 9001
```

### Frontend
```bash
cd frontend
npm install
# Set VITE_FIREBASE_* and VITE_API_URL in .env
npm run dev -- --port 9000
```
