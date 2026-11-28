# Design System: AgriTwin

## Visual World: Thermal Field & Kinetic Horizon
- **Theme:** Deep obsidian-moss (`#080e0a`) default dark mode with elevated moss-slate (`#101a13`) surfaces, harvest-emerald (`#22c55e`) for net-earnings gains, thermal-amber (`#f59e0b`) for Q10 heatwave stress, and alabaster ink (`#f4f7f2`). Light mode counterpart uses `#f4f7f2` ground, `#ffffff` cards, and `#15803d` primary.

## Typography
- **Display:** `Syne` (700, 800) with tight tracking (`-0.04em`) and `0.94` line-height on hero headlines.
- **Body / UI:** `Inter` (400, 500, 600, 700).
- **Telemetry / Numerals:** `JetBrains Mono` (`font-mono-tabular`, `font-variant-numeric: tabular-nums`) on all `₹` amounts, distances, temperatures, and percentages to prevent layout jitter during live slider updates.

## Motion & Scroll Choreography
- **Hero Parallax:** `useScroll` + `useTransform` drives subtle vertical parallax on the thermal radial horizon and live telemetry proof card.
- **Pipeline Registration:** `ScrollStory` binds a continuous horizontal progress rule to scroll progress and reveals the 3 biological-to-financial stages sequentially.
- **Live Re-Ranking:** `MandiCard` containers use Framer Motion `layout` spring transitions when heatwave temperature offsets change rankings.

## Surfaces & Maps
- **Leaflet Map:** Dark mode adapts OpenStreetMap tiles via CSS hue-rotate inversion for glare-free contrast.
- **Charts:** Recharts waterfall breakdowns use muted axis ticks (`var(--muted-foreground)`), dashed horizontal gridlines (`var(--border)`), and semantic fills (emerald gross/net, amber spoilage, red transport).
