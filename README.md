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

## 🌟 App Features (for Screenshots)

Below is a detailed breakdown of FanHQ's core features. 


<table width="100%">
  <tr>
    <td width="70%" valign="top">
      <h3>1. Smart Onboarding & Ticket Import</h3>
      <p>The onboarding flow is designed to be frictionless. Fans can paste their booking confirmation directly from Gmail or Google Wallet, and the app automatically parses their block and seat information.</p>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/onboarding.png" width="250" />
    </td>
  </tr>
  <tr>
    <td width="70%" valign="top">
      <h3>2. Live Match Dashboard (Home)</h3>
      <p>The Home screen serves as the main dashboard during a match. It features a persistent status strip and a live scorecard during the "LIVE" phase.</p>
      <ul>
        <li><b>KPI Strip</b>: Shows real-time crowd levels for gates, food, washrooms, and parking, color-coded based on wait times.</li>
      </ul>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/home.png" width="250" />
    </td>
  </tr>
  <tr>
    <td width="70%" valign="top">
      <h3>3. Food & Beverages</h3>
      <p>Fans avoid long queues by seeing precisely which stalls are nearest to their seat and the current estimated wait times.</p>
      <ul>
        <li><b>Dietary Filters</b>: Multi-select filters for Veg, Vegan, Jain, etc. ensuring fans only see food they can eat.</li>
      </ul>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/food.png" width="250" />
    </td>
  </tr>
  <tr>
    <td width="70%" valign="top">
      <h3>4. Smart SOS & Emergencies</h3>
      <p>Phase-gated emergency pings allow fans to report issues directly to the stadium control room.</p>
      <ul>
        <li>Fans select a category (Medical, Security, etc.) and submit a ping.</li>
        <li>They receive real-time updates and an ETA when the request is acknowledged.</li>
      </ul>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/sos.png" width="250" />
    </td>
  </tr>
  <tr>
    <td width="70%" valign="top">
      <h3>5. Transport & Parking</h3>
      <p>Getting to and from the stadium is made easy with personalized directions and integration with Google Maps.</p>
      <ul>
        <li><b>Parking Occupancy</b>: Real-time zone maps show how full the parking lots are.</li>
        <li><b>Transport Deep Links</b>: One-tap navigation to the nearest Metro, Cab pick-up, or Bus stop using Google Maps.</li>
      </ul>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/transport-parking.png" width="250" />
    </td>
  </tr>
  <tr>
    <td width="70%" valign="top">
      <h3>6. AI-Powered Assistant</h3>
      <p>A built-in chatbot powered by Gemini provides contextual answers based on the user's seat, live KPIs, and the phase of the match.</p>
      <ul>
        <li>Includes quick-prompt chips (e.g., "Where is Veg food?").</li>
        <li>Capable of offline-fallback keyword matching if the network drops.</li>
      </ul>
    </td>
    <td width="30%" valign="top" align="center">
      <img src="images/assistant.png" width="250" />
    </td>
  </tr>
</table>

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
