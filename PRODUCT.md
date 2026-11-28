# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience: Hackathon judges and agri-tech evaluators inspecting AgriTwin's spoilage-aware decision engine, alongside smallholder farmers in Madhya Pradesh (Bhopal, Sehore, Raisen) selling perishable crops (Tomato, Onion, Potato) who need clear, actionable mandi recommendations.

## Product Purpose

AgriTwin replaces guesswork in post-harvest mandi selection with real-time net-earnings intelligence. Instead of picking the nearest mandi or highest headline price, it ranks Madhya Pradesh mandis by actual net earnings after biological transit spoilage (Q10 temperature decay), OSRM road distance/duration, and vehicle transport costs—plus simulates multi-farmer transport pooling.

## Positioning

A seamless single-page experience combining an editorial, scroll-choreographed product narrative with the live interactive AgriTwin decision engine: real-time Agmarknet/cached prices, Open-Meteo transit temperatures, live `+5°C` heatwave stress re-ranking, OSRM/Haversine route mapping, earnings waterfall breakdowns, and transport pooling simulation.

## Operating Context

- Desktop & mobile web evaluation during hackathon judging and live demoing.
- Single seamless scrolling page: hero narrative & mechanism storytelling flowing directly into the interactive Harvest & Dispatch simulator, live Winner & What-If Heatwave slider, ranked Mandi cards with Recharts waterfalls, Leaflet route map, and Transport Pooling simulator.

## Capabilities and Constraints

- Preserve all existing backend APIs (`/api/compare`, `/api/prices`, `/api/weather`), domain logic (`lib/spoilage.ts`, `lib/ranking.ts`, `lib/pooling.ts`, `lib/transport.ts`, `lib/routing.ts`), and Zod schemas (`lib/types.ts`).
- Must keep full interactive functionality: crop/quantity/origin/dispatch form, `+5°C` heatwave toggle & slider, ranked mandi cards with waterfall charts, interactive Leaflet route map, transport pooling panel with matched/rejected farmers, modelled assumptions modal, and dark/light theme support.

## Brand Commitments

- Name: **AgriTwin** — *Spoilage-Aware Mandi Intelligence · Madhya Pradesh*.
- Data transparency: Agmarknet (data.gov.in), Open-Meteo / IMD, OSRM, and NABCONS 2022 baseline citations must remain accessible and accurately labelled.

## Evidence on Hand

- Live Next.js 15 app with `/api/compare`, `/api/prices`, `/api/weather`, `data/mandis.json`, `data/farmers.json`, `data/snapshots/mp-prices.json`, and Vitest unit tests (`tests/domain.test.ts`, `tests/calibration.test.ts`).

## Product Principles

1. **Net earnings over headline price**: Every visual hierarchy must emphasize what the farmer actually keeps after spoilage and transport.
2. **Live proof over static claims**: Interactive heatwave re-ranking and waterfall breakdowns prove the biological model in real time.
3. **Transparent assumptions**: Modelled parameters (Q10, NABCONS 2022, tariffs) stay inspectable without cluttering the primary flow.
