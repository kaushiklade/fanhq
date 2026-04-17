# FanHQ Frontend — Overview

React + Vite + Tailwind. Mobile-first PWA. Real-time via Firestore `onSnapshot`. Gemini-powered chat.

---

## Stack

| Layer | Tech |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS + CSS variables |
| State | Zustand (persisted to localStorage) |
| Real-time | Firebase Firestore `onSnapshot` |
| Auth | Firebase Anonymous Auth |
| API | Axios → FastAPI backend |
| Chat | Gemini 1.5 Flash (via backend) |
| Maps | Google Maps deep links (native app) |

---

## Project Structure

```
src/
  App.jsx                 # Shell: routing, Firestore listeners, auth
  main.jsx                # Entry point
  index.css               # Global styles, animations, tokens
  utils.js                # Design tokens, color helpers, constants
  store/
    index.js              # Zustand: useUserStore + useMatchStore
  services/
    firebase.js           # Firebase init, auth, onSnapshot helpers
    api.js                # Axios — all backend endpoints
  components/
    UI.jsx                # WaitBadge, DietTag, Card, SOSStrip, AccessBanner, etc.
    AppHeader.jsx         # Header: venue/block, phase pill, ♿, 🔔
    BottomNav.jsx         # 6-tab nav
    AccessPanel.jsx       # Accessibility settings overlay
  pages/
    Onboarding.jsx        # 4-step flow: Welcome → Venue → Seat → Accessibility
    Home.jsx              # Dashboard: score, KPI strip, gates, food
    SOS.jsx               # Emergency ping flow
    Transport.jsx         # Transport cards + Google Maps deep links
    Food.jsx              # Stall list + menu view + dietary filters
    Parking.jsx           # Token card + directions + zone map + parking chat
    Assistant.jsx         # Full Gemini chat with quick prompts
```

---

## Onboarding Flow

4 steps, shown once. Saved to `localStorage` via Zustand `persist`.

```
Welcome → Venue Selection → Seat (ticket import or manual) → Accessibility
```

**Ticket import:** User pastes Gmail booking text or Google Wallet ticket text. App parses `Block: A`, `Seat: 14` and auto-fills. Smart — zero manual entry if they have a ticket.

**Venue selection:** 3 venues — Wankhede, NM Stadium, Chinnaswamy. Tappable cards.

**Block:** A–F grid. **Seat:** optional number input.

**Accessibility:** 6 multi-select options. Unlocks personalised banners, ♿ markers, accessible facilities throughout app.

**Reset button** always visible in App shell — single tap + confirm → clears localStorage → onboarding restarts.

---

## App Shell (App.jsx)

Persistent chrome on every screen:

```
Status bar (9:41 · 5G · 🔋)
Header: venue · block · seat | PRE/LIVE/POST pill | ♿ | 🔔
SOS Strip (red — hidden on SOS page)
[Page content scrolls]
Bottom Nav: 🏟️ 🚨 🚇 🍽️ 🅿️ 💬
```

**Phase pill:** PRE / LIVE / POST — tappable for demo. In production, driven by Firestore `onSnapshot`.

**♿ button:** Opens AccessPanel overlay. Highlighted blue if any needs active.

**🔔 bell:** Navigates directly to SOS page from anywhere.

**Firestore listeners:** On mount (after onboarding), subscribes to:
- `venues/{venueId}/kpis/current` → updates `useMatchStore.kpis`
- `venues/{venueId}/meta/phase` → updates `useMatchStore.phase`

Both use `onSnapshot` — instant push updates, no polling.

---

## Pages

### 🏟️ Home
- **Live Score card** — only in LIVE phase. Team scores, CRR, RRR, target, status text. Dark blue gradient.
- **Accessibility banner** — shown if any needs set.
- **POST phase banner** — redirects to Transport.
- **KPI strip** — horizontally scrollable chips: Gates · Food · Washroom · Parking · Metro. Color-coded by wait/occupancy. Live from Firestore.
- **Entry Gates** — 3 nearest to block. Walk time + live wait badge.
- **Nearest Food** — 3 nearest stalls. Taps to Food page.
- **Exit Transport** — shown in POST phase only. Quick summary → taps to Transport.

### 🚨 SOS
Phase-gated: pings disabled in PRE phase (warning shown).

**Ping flow:**
1. 6-category grid: Medical · Security · Lost Person · Lost Item · Food Issue · Other
2. PING button activates on category selection (pulses red)
3. POST to `/api/v1/sos/ping` → Firestore write
4. Firestore `onSnapshot` on ping doc watches for acknowledgement
5. Acknowledged: ✓ green card, ETA shown, option to send another

**Emergency Posts:** First Aid · Security Control · Lost & Found. Always visible.

### 🚇 Transport
- Horizontal filter bar: All · Metro · Cab · Auto · Bus · Shuttle · Train
- **Each card taps → opens native Google Maps** with walking directions to stop coordinates
- Live ETA badge (Metro uses live `kpis.metro`)
- Surge multiplier shown in orange for cabs
- Accessible options highlighted when wheelchair need active
- POST phase: banner warns of heavy congestion, Metro recommended

### 🍽️ Food & Beverages
- **Two tabs:** Food · Beverages (separate stall types)
- **Dietary filters:** Veg · Non-Veg · Vegan · Jain · Healthy · Egg (food) / Alcoholic · Non-Alc (bev)
- Multi-select AND logic — stall must match all selected tags
- Stalls sorted by `block_distance[block]` — nearest first
- 18+ badge + age-gate warning for Bar & Spirits
- **Tap stall → full menu view**: items filtered to match active dietary filters
- Back button returns to stall list with filters preserved
- ♿ counter info shown when wheelchair need active

### 🅿️ Parking
**Token card** (dark blue gradient): token, zone, row, slot, level. Accessible bay note when wheelchair active.

**3 sub-tabs:**
- **Directions** — numbered step-by-step from block to parking slot
- **Zone Map** — occupancy bar per zone A–D, color-coded, user's zone highlighted with "YOUR CAR" badge
- **Assistant** — contextual parking chatbot, knows token/zone/directions, quick prompt chips

### 💬 Assistant
Full Gemini-powered chat.

**Quick prompts** (horizontally scrollable): Veg food · Beer & drinks · Wheelchair · Score · Best exit · Car location

**Chat UX:**
- Bot: dark card, left-aligned, 🤖 avatar
- User: lime-tinted card, right-aligned
- Typing indicator: animated `···`
- Auto-scrolls to latest message

**Offline fallback:** keyword-matched local responses if API unavailable (score, gates, food, washroom, parking, transport, accessibility, SOS redirect)

**Context sent to Gemini:** venue, phase, live KPIs, block, seat, parking details, accessibility needs, last 8 messages

---

## State Management

### `useUserStore` (persisted)
```js
venueId, venueName, block, seat, accessNeeds,
sessionId, uid,
parkingToken, parkingZone, parkingRow, parkingSlot
```
All persisted to `localStorage` under key `fanhq-user`. Survives page refresh.

`reset()` clears all → triggers onboarding.

### `useMatchStore` (in-memory)
```js
phase, tick, kpis, score
```
Updated live from Firestore `onSnapshot`. Not persisted.

---

## Color System

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#08090B` | Page background |
| `surface` | `#0F1115` | Tab bars, inputs |
| `card` | `#14171D` | Card background |
| `border` | `#1E2530` | All borders |
| `text` | `#EDF0F4` | Primary text |
| `muted` | `#5A6478` | Secondary text |
| `dim` | `#8A96A8` | Tertiary/hints |
| `accent` | `#E8FF47` | Electric lime — brand |
| `red` | `#FF4444` | SOS / danger |
| `orange` | `#FF8C42` | Warning / high wait |
| `green` | `#2EE89A` | Good / low wait |
| `blue` | `#4DA8FF` | Accessibility / info |
| `purple` | `#A78BFA` | Lost person / secondary |

**Wait time → color:**
- `< 2 min` → green
- `2–5 min` → lime (accent)
- `5–10 min` → orange
- `10+ min` → red

**Parking occupancy → color:**
- `< 65%` → green
- `65–85%` → orange
- `> 85%` → red

---

## Animations

| Name | CSS class | Usage |
|---|---|---|
| Slide up | `.slide-up` | Page content, categories |
| Fade in | `.fade-in` | Overlays |
| Live pulse | `.live-dot` | Score card live badge |
| Typing dots | `.typing-dot` | Chat loading |
| SOS ping | `.sos-ping` | Ping button pulse |
| Spin | Tailwind `animate-spin` | Loading states |

---

## Google Services Used

| Service | How used |
|---|---|
| Firebase Auth | Anonymous session — `signInAnonymously()` on app load |
| Firestore | Real-time KPI + phase via `onSnapshot` |
| Google Maps | Transport cards → `maps/dir/?api=1&destination=...` deep links |
| Gmail / Google Wallet | Ticket import — user pastes text, app parses block/seat |

---

## Setup

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# Fill in Firebase config + API URL

# 3. Dev
npm run dev   # → http://localhost:3000

# 4. Build
npm run build
```

### `.env` variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | FastAPI backend URL |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase config |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase config |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Firebase config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase config |
| `VITE_FIREBASE_APP_ID` | Yes | Firebase config |

---

## Key Design Decisions

**Ticket import over manual entry.** User shouldn't type their block and seat if they have a booking confirmation. Paste from Gmail or Google Wallet → auto-parsed.

**Firestore `onSnapshot` not polling.** KPI updates arrive within ~1s of simulator tick. No polling, no stale data.

**Offline fallback in Assistant.** If backend unreachable, keyword matching returns sensible local answers. App remains useful.

**Google Maps deep links, not embedded maps.** Simpler, no Maps SDK billing, opens native app which users prefer for navigation.

**Reset button always visible.** Demo-friendly. One tap to reset → re-run onboarding for a different venue/block.

**Accessibility is additive.** Never hides content. Only adds banners, ♿ markers, accessible facility info. Zero disruption to non-accessibility users.
