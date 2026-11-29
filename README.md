AgriTwin

Helping farmers make smarter mandi decisions by looking beyond the selling price.

AgriTwin is a spoilage-aware mandi decision-support platform built for Indian farmers. It compares potential selling destinations based on estimated net earnings, taking into account mandi prices, transportation costs, road distance, crop spoilage, and opportunities for shared transportation.

A mandi offering a higher price does not necessarily mean a farmer earns more. AgriTwin attempts to answer a more useful question:

After transportation expenses and estimated post-harvest losses, which mandi is actually worth selling at?

<p align="center">
<a href="https://team-rocket-codeverse.vercel.app/"><strong>Explore AgriTwin →</strong></a>
</p>

The Problem

Farmers often choose where to sell their produce by comparing mandi prices. However, the highest listed price doesn't always translate into the highest earnings.

A distant mandi might offer a better rate, but additional transportation costs and time spent on the road can reduce the actual return. For perishable crops, longer journeys and higher temperatures can also increase spoilage.

AgriTwin brings these factors together to provide a more realistic comparison of selling destinations.

What AgriTwin Does
Mandi Comparison: Compares mandi prices and ranks destinations using estimated net earnings rather than price alone.
Spoilage Estimation: Uses a temperature-sensitive Q10 model to estimate crop losses during transportation.
Route Analysis: Uses road-network routing to estimate travel distance and transit time.
Transport Cost Calculation: Estimates freight expenses using vehicle capacities, loading charges, and per-kilometre tariffs.
Transport Pooling: Simulates opportunities for nearby farmers to share transportation costs.
Crop Advisor: Helps with pre-harvest crop decisions using crop economics and available mandi information.
Cold Storage Discovery: Provides access to a directory of 954 NHB-assisted cold storage units across 24 states.
What-if Analysis: Allows users to explore how changes in temperature affect expected spoilage and mandi rankings.
How It Works

AgriTwin combines market information, geographical data, weather information, and crop-specific assumptions to estimate what a farmer might actually earn.

1. Enter Your Requirements

Provide the relevant details, including:

Your location.
Crop selection.
Quantity of produce.
Dispatch information and temperature assumptions.
2. Compare Mandi Destinations

The application retrieves available mandi prices and evaluates potential selling destinations.

3. Estimate Transportation Losses

For each destination, AgriTwin considers:

Estimated road distance.
Expected transit duration.
Ambient temperature.
Crop-specific spoilage parameters.
Estimated transportation charges.
4. Calculate Net Earnings

Each mandi receives an estimated net earnings value. Results can then be compared to identify the most economically attractive destination.

5. Explore Transport Pooling

Where suitable sample farmer and vehicle data are available, AgriTwin simulates shared transportation opportunities to explore potential cost savings.

The Calculation Behind AgriTwin

The central idea is simple: the selling price is only one part of the farmer's actual return.

Net Earnings
Net Earnings
=
Gross Value
−
Spoilage Loss
−
Transport Cost

Where:

Gross Value = Quantity (quintals) × Mandi modal price (₹/quintal)
Spoilage Loss = Gross Value × Estimated total loss fraction
Transport Cost = Loading charges + Distance-based freight cost

The transportation calculation considers the most suitable available vehicle combination for the required load.

Temperature-Dependent Spoilage

AgriTwin uses a Q10-based biological decay model to estimate additional spoilage during transit.

𝐿
journey
=
1
−
exp
⁡
(
−
𝑘
⋅
𝑡
⋅
𝑄
10
𝑇
−
𝑇
ref
10
)

The combined estimated loss is:

𝐿
total
=
min
⁡
(
0.95
,
  
𝐿
baseline
+
(
1
−
𝐿
baseline
)
𝐿
journey
)

Here:

Parameter	Meaning

𝐿
baseline
	Estimated post-harvest baseline loss

𝑘
	Crop-specific decay rate

𝑄
10
	Temperature coefficient

𝑡
	Estimated journey duration in hours

𝑇
	Ambient route temperature

𝑇
ref
	Reference temperature

The model uses crop-specific parameters defined in lib/config.ts.

This makes the spoilage estimate sensitive to both the crop being transported and the expected journey conditions.

Note: The Q10 decay parameters and transport tariffs are model assumptions, not experimentally validated predictions or live freight quotations.

Data Sources

AgriTwin combines external datasets with explicitly identified simulation inputs.

Source	Usage
Agmarknet / data.gov.in	Daily mandi modal prices
Open-Meteo	Weather and ambient temperature
OSRM / OpenStreetMap	Road distance and route duration
NABCONS 2022	Post-harvest loss baselines
NHB cold storage lists	Assisted cold storage directory
Local simulation datasets	Farmer pooling and transport calculations

Where live services are unavailable, the application uses available cached data or documented fallback assumptions.

The distinction between real data and simulated values is intentional: estimated results should not be mistaken for guaranteed market outcomes.

Tech Stack
Technology	Purpose
Next.js 15	Application framework
React 19	User interface
TypeScript	Application logic and type safety
Tailwind CSS 4	Styling
Leaflet & React Leaflet	Interactive maps
Recharts	Data visualisation
Framer Motion	UI animations
Vitest	Unit testing
Open-Meteo	Weather information
OSRM	Road routing
data.gov.in	Mandi market data
Getting Started

Follow these steps to run AgriTwin locally.

Prerequisites
Node.js compatible with the installed Next.js version
npm
Git
1. Clone the Repository
bash
git clone https://github.com/Udaychaturvedi06/Team-Rocket-Codeverse.git

cd Team-Rocket-Codeverse

2. Install Dependencies
bash
npm install

3. Configure Environment Variables

Create a local environment file:

bash
cp .env.example .env.local


Add your data.gov.in API key if you want to access live Agmarknet market data.

env
DATA_GOV_API_KEY=your_api_key_here


You can obtain an API key from data.gov.in.

Keep API keys private. Never commit .env.local or expose server-side credentials through client-side environment variables.

4. Start the Development Server
bash
npm run dev


Open http://localhost:3000 in your browser.

5. Run Tests
bash
npm test


To run tests in watch mode:

bash
npm run test:watch

6. Create a Production Build
bash
npm run build


To run the production application:

bash
npm start

Project Structure
text
Team-Rocket-Codeverse/
│
├── app/
│   ├── api/
│   │   ├── compare/       # Mandi ranking and earnings comparison
│   │   ├── prices/        # Mandi price data
│   │   ├── recommend/     # Crop recommendation API
│   │   └── weather/       # Weather information API
│   │
│   ├── crop-advisor/      # CropAdvisor interface
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root application layout
│   └── page.tsx           # Main application
│
├── components/
│   ├── ui/                # Shared UI components
│   ├── ColdStorageCard.tsx
│   ├── CropAdvisorPanel.tsx
│   ├── FarmerForm.tsx
│   ├── MandiCard.tsx
│   ├── MandiMap.tsx
│   ├── PoolingPanel.tsx
│   ├── SpoilageCurveChart.tsx
│   ├── WhatIfSlider.tsx
│   └── WinnerCard.tsx
│
├── data/
│   ├── cold-storages.json
│   ├── cropRegistry.json
│   ├── farmers.json
│   ├── mandis.json
│   └── snapshots/
│
├── lib/                   # Core business logic and domain models
│
├── tests/                 # Unit and domain tests
│
├── .env.example
├── next.config.ts
├── package.json
└── vitest.config.ts

Current Limitations

AgriTwin is designed as a decision-support tool. Its estimates should be interpreted with the following limitations in mind:

Mandi prices: Agmarknet data is published periodically, not as a live exchange feed. Cached snapshots may be used when live data is unavailable.
Spoilage estimates: The Q10 decay parameters are modelled assumptions built around crop-specific post-harvest loss baselines. Actual losses depend on handling, packaging, storage, and other conditions.
Transportation costs: Vehicle tariffs are illustrative regional assumptions, not real-time quotes from transport providers.
Transport pooling: The current pooling simulation uses sample Madhya Pradesh farmer data. Results outside the supported sample dataset do not represent confirmed pooling opportunities.
Routing and weather: External service failures can trigger documented fallback calculations.
Vehicle booking: AgriTwin does not dispatch vehicles, arrange transport, or execute transactions.

The goal is to provide a more informed comparison, not to guarantee a particular selling price or profit.

Team

Team Rocket — Codeverse Hackathon

Built with the aim of making agricultural decision-making more informed, transparent, and accessible.

Team Member
Parth Chouhan
Uday Deval Chaturvedi
Pragyan Sinha
Spandan Dhage
Harshit Mohta
Live Project

AgriTwin — Try the live application

Source Code — GitHub Repository

<p align="center">
Made by Team Rocket
</p>
