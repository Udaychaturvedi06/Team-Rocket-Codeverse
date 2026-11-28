# AgriTwin

**Spoilage-aware mandi decision-support for Indian farmers — rank mandis by net take-home earnings after Q10 heat spoilage, road freight, and simulated transport pooling.**

- **Live Demo:** [https://team-rocket-codeverse.vercel.app/](https://team-rocket-codeverse.vercel.app/)

---

## Screenshots

> _Placeholder: Add screenshots of the Landing Hero, Live Mandi Decision Simulator, Route Map, CropAdvisor, and Nearby NHB Cold Storages._

---

## Core Models & Formulas

### 1. Net Earnings Formula
$$\text{Net Earnings} = \text{Gross Value} - \text{Spoilage Loss} - \text{Transport Cost}$$

Where:
- $\text{Gross Value} = \text{Quantity (qtl)} \times \text{Modal Mandi Price (₹/qtl)}$
- $\text{Spoilage Loss} = \text{Gross Value} \times L_{\text{total}}$
- $\text{Transport Cost} = \text{Base Loading Charge} + (\text{Road Distance km} \times \text{Per-km Tariff})$ (via optimal vehicle combination for load)

### 2. Q10 Biological Spoilage Formula
$$L_{\text{journey}} = 1 - \exp\!\left(-k \cdot t \cdot Q_{10}^{\frac{T - T_{\text{ref}}}{10}}\right)$$
$$L_{\text{total}} = \min\!\left(0.95,\; L_{\text{baseline}} + (1 - L_{\text{baseline}}) \cdot L_{\text{journey}}\right)$$

- $L_{\text{baseline}}$: Post-harvest handling/packaging baseline from NABCONS 2022.
- $k, Q_{10}, T_{\text{ref}}$: Crop-specific biological decay parameters (`lib/config.ts`).
- $t$: Road transit hours (OSRM or circuity-adjusted Haversine fallback).
- $T$: Ambient route temperature (°C) + user heatwave offset ($\Delta T$).

---

## Data Sources & Classification

| Source | What It Provides | Classification |
|---|---|---|
| **Agmarknet via data.gov.in** | Daily mandi modal prices (with cached snapshot fallback) | **Real Data** (published daily; cached snapshot in `data/snapshots/`) |
| **Open-Meteo** | Ambient hourly/current temperature at mandi & origin coordinates | **Real Data** (with deterministic fallback temperature when offline) |
| **OSRM / OpenStreetMap** | Road distance & travel hours (with `1.32×` circuity Haversine fallback) | **Real Data** (road network routing) |
| **NABCONS 2022** | Crop post-harvest loss baselines (`baselineLossFraction`) | **Real Data + Labelled Assumption** ($k$, $Q_{10}$ biological decay rates) |
| **NHB Cold Storage Lists** | 954 assisted cold storage units across 24 states (`data/cold-storages.json`) | **Real Data** (static NHB / State Horticulture assisted unit directory) |
| **Transport Pooling & Tariffs** | Sample MP farmers (`data/farmers.json`), vehicle capacities, ₹/km rates | **Simulation / Labelled Assumption** |

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional for live data.gov.in key)
cp .env.example .env.local

# 3. Start development server
npm run dev

# 4. Run unit tests
npm test
```

---

## Folder Structure

```text
├── app/
│   ├── api/
│   │   ├── compare/route.ts      # Mandi ranking, spoilage, routing & pooling API
│   │   ├── prices/route.ts       # Agmarknet price snapshot endpoint
│   │   ├── recommend/route.ts    # Pre-harvest CropAdvisor ranking API
│   │   └── weather/route.ts      # Open-Meteo weather endpoint
│   ├── crop-advisor/page.tsx     # Pre-harvest CropAdvisor UI
│   ├── globals.css               # Theme tokens, glassmorphism & Leaflet styles
│   ├── layout.tsx                # Root layout, fonts & preloader
│   └── page.tsx                  # Main landing + Live Mandi Decision Simulator
├── components/
│   ├── ui/                       # SabziMandiCrowdHero, MagicCalendar, glow-widgets, footer
│   ├── ColdStorageCard.tsx       # Nearby NHB Verified Cold Storages card
│   ├── CropAdvisorPanel.tsx      # Pre-harvest crop recommender UI
│   ├── FarmerForm.tsx            # Search, crop, weight & dispatch form
│   ├── MandiCard.tsx             # Waterfall breakdown card
│   ├── MandiMap.tsx              # Interactive Leaflet route map
│   ├── PoolingPanel.tsx          # Shared truck pooling breakdown
│   ├── SpoilageCurveChart.tsx    # 0–8h Q10 spoilage curve
│   ├── WhatIfSlider.tsx          # Temperature stress test (-10°C to +15°C)
│   └── WinnerCard.tsx            # Top mandi summary & WhatsApp share
├── data/
│   ├── cold-storages.json        # 954 NHB-assisted units across 24 states
│   ├── cropRegistry.json         # Pre-harvest crop economics registry
│   ├── farmers.json              # Sample MP farmers for pooling simulation
│   ├── mandis.json               # Core MP mandi coordinates
│   └── snapshots/                # Cached Agmarknet & pan-India mandi snapshots
├── lib/                          # Domain models (spoilage, ranking, transport, pooling, geocoding, i18n)
└── tests/                        # Vitest suites (domain, calibration, cropAdvisor, geocoding)
```

---

## Honest Limitations

- **Daily Prices & Cached Demo Snapshot:** Agmarknet publishes prices daily (not tick-by-tick real-time), and offline/fallback mode uses the cached `2026-11-28` snapshot.
- **Modelled Spoilage & Tariffs:** Q10 decay constants ($k$, $Q_{10}$) and per-km freight tariffs are labelled decision-support approximations, not live carrier quotes.
- **Sample Pooling Farmers:** Transport pooling matches against sample farmers in Madhya Pradesh (`data/farmers.json`); non-MP city searches provide price comparison and nearby NHB cold storage lookup only.
- **No Vehicle Booking:** AgriTwin is a decision-support simulator and does not dispatch or book physical trucks.

---

## Team

**Team Rocket** — _Codeverse Hackathon_
- _[Member Name 1 — Role]_
- _[Member Name 2 — Role]_
- _[Member Name 3 — Role]_
