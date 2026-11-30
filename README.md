# SQL Query Quest – The Lost Temple

An immersive, frontend-only SQL treasure-hunt adventure game built with **React + Vite + SQL.js (WebAssembly) + Framer Motion + Lucide React** for a 6-team (12-participant) college competition.

---

## Features & Game Flow

The application follows a continuous cinematic adventure flow:

`LOGIN` → `TEMPLE INTRODUCTION` → `COMPLETE ZIGZAG TREASURE MAP` → `GATE 1` → `SQL CHALLENGE` → `DOOR OPENS & EXPLORER JOURNEYS ALONG GOLDEN ROAD` → `GATE 2` → ... → `GATE 10` → `FINAL TREASURE CHAMBER REVEAL`

- **Name-Based Team Login**: Accepts only the 12 registered participants across 6 teams (case-insensitive, ignores extra leading/trailing/internal spaces). No registration, email, or passwords.
- **In-Browser SQL.js Engine**: Runs genuine SQLite queries directly in the browser using `sql.js`. The `sql-wasm.wasm` binary is bundled locally via Vite (`sql.js/dist/sql-wasm.wasm?url`) with **zero runtime dependency on external CDNs**.
- **Interactive Zigzag Treasure Map**: Displays all 10 ancient temple doors alternating left and right along a winding golden cubic-Bezier path, without revealing SQL questions on the map. Locked gates cannot be entered until previous gates are conquered.
- **Animated Explorer Traversal**: After solving a challenge, the door parts open with golden light and the Explorer character travels smoothly along the exact winding SVG golden road (`SVGPathElement.getPointAtLength`) with camera auto-tracking to unlock the next gate.
- **Read-Only SQL Restrictions**: Only single `SELECT` statements are permitted; destructive keywords (`DELETE`, `UPDATE`, `DROP`, `ALTER`, `INSERT`, `CREATE`, `PRAGMA`, `ATTACH`, etc.) and multi-statement queries are rejected.
- **Persistent Team Progress**: Team progress, unlocked gate, completed doors, and score are stored in `localStorage` per team (shared by both members on the same device). Points are awarded only once per challenge (maximum 2,500 points).
- **Optional Event Timer Architecture**: Built in (`src/utils/timerConfig.js` & `src/components/EventTimer.jsx`) and **disabled by default**.

---

## Registered Teams (6 Teams / 12 Participants)

| Team | Registered Members |
| :--- | :--- |
| **Team 1** | `DARSHAN`, `NANDAN S G` |
| **Team 2** | `Pallavi Nagaraj B Patil`, `Monisha S` |
| **Team 3** | `Vinanthi T S`, `Tejashree M N` |
| **Team 4** | `Meghana k m`, `Thanushree K P` |
| **Team 5** | `Vasudha Bhat`, `Himani B L` |
| **Team 6** | `J J Nishanth`, `Adarsh j s` |

---

## Local Development & Build

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

---

## Deployment (Netlify / Vercel)

Both `netlify.toml` and `vercel.json` are pre-configured with proper `application/wasm` MIME headers and SPA routing.

- **Netlify**: Connect the repository or drag-and-drop the `dist/` folder after running `npm run build` (Build command: `npm run build`, Publish directory: `dist`).
- **Vercel**: Import the project as a Vite app (`npm run build`, Output directory: `dist`).

---

## Activating the Event Timer Later

The timer is inactive by default (`enabled: false`). To enable a competition countdown, edit `src/utils/timerConfig.js`:

```js
export const EVENT_TIMER_CONFIG = {
  enabled: true,
  eventStartISO: '2026-12-10T10:00:00+05:30', // Set exact event start time
  durationMinutes: 60,                        // Set competition duration
};
```

---

## Security & Fair-Play Notice (Frontend-Only Architecture)

Because this application runs **100% in the browser** without a backend server:
- **Frontend SQL restrictions are not tamper-proof.** While `queryValidator.js` blocks destructive SQL statements and multi-statement queries in the UI, all database execution happens inside an ephemeral in-memory SQLite instance in the user's browser.
- **Challenge data and expected answers live in the frontend bundle** (`src/data/challenges.js`) and can be inspected by technically knowledgeable participants via browser DevTools.
- For an invigilated college competition, organizers should treat this as an interactive competition client under standard lab/event supervision (one browser/device per team, DevTools closed).
