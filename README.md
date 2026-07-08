# Phasor — Spatial Intelligence

**AI Decision Engine for Commercial Buildings.**

Phasor is an interactive 3D investor demo that visualizes how AI transforms commercial building management — turning raw sensor data into actionable decisions, real-time savings, and predictive intelligence.

## Demo (8 Acts · ~2:40 min)

| Act | Duration | What You See |
|-----|----------|-------------|
| 1 | 15s | Building wakes up — AI scan reveals live telemetry |
| 2 | 20s | AI detects a problem on Floor 11 (HVAC waste) |
| 3 | 25s | AI explains its reasoning chain with confidence |
| 4 | 15s | Time-flip: TODAY → TOMORROW prediction mode |
| 5 | 20s | Simulation — occupancy sliders + building heatmap |
| 6 | 20s | Portfolio zoom-out — Building 14 dramatic reveal |
| 7 | 30s | Magic moment: "Why is electricity high?" — AI answers |
| 8 | 15s | Vision ending: "10,000 Buildings, One Intelligence" |

Click **Play Investor Demo** in the bottom bar after the scan completes.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19** + **Three.js / R3F / Drei** — real-time 3D building model
- **Framer Motion** — cinematic UI animations
- **Zustand** — state management
- **Tailwind CSS 4** — styling
- **Custom GLSL shaders** — floor glow, volumetric effects

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The building loads automatically and the AI scan begins.

> **Note for WSL on Windows:** Run from the correctly-cased path — use `/mnt/c/Users/...` (capital `U`), not `/mnt/c/users/...`. A casing mismatch causes a Next.js prerender invariant.

## Build

```bash
npm run build
```

Output in `.next/` — ready for deployment (Vercel, Docker, or any Node host).
