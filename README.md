🌾 AgriTwin — Smarter Decisions for Indian Farmers

<p align="center">
<strong>Don't just compare mandi prices. Compare what you actually earn.</strong>
<br />
A spoilage-aware mandi decision platform that helps farmers identify better selling opportunities by considering market prices, transportation costs, journey time, and post-harvest losses.
<br /><br />
<a href="https://team-rocket-codeverse.vercel.app/">
<img src="https://img.shields.io/badge/Live%20Demo-Visit%20AgriTwin-16A34A?style=for-the-badge" alt="Live Demo" />
</a>
<a href="https://github.com/Udaychaturvedi06/Team-Rocket-Codeverse">
<img src="https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github" alt="GitHub Repository" />
</a>
</p>

🌱 Overview

Selling agricultural produce is not simply about finding the mandi with the highest price.

A mandi offering a better rate might be farther away. Transportation expenses can reduce the final return, and longer journeys can result in additional spoilage, especially for perishable crops.

AgriTwin addresses this problem by looking beyond the listed selling price.

It brings together mandi market data, road-network information, weather conditions, transportation estimates, and crop-specific spoilage parameters to help farmers compare selling destinations based on their estimated net earnings.

The objective is straightforward: help farmers make more informed decisions about where to sell their produce.

🎯 The Problem We're Solving

Farmers frequently face a difficult decision when choosing a mandi:

Which mandi offers the best selling price?
Is travelling farther actually profitable?
How much produce could be lost during transportation?
Will transportation expenses outweigh the higher market price?
Can sharing a vehicle with nearby farmers reduce costs?
Is there a suitable cold storage facility nearby?

These decisions involve several interconnected factors, but looking at mandi prices alone doesn't account for all of them.

AgriTwin combines these factors into one decision-support platform.

✨ Features

<table>
<tr>
<td width="50%">
<h3>📊 Mandi Intelligence</h3>
Compare multiple mandis using market prices and estimated net earnings rather than simply choosing the highest listed price.
</td>
<td width="50%">
<h3>🌡️ Spoilage Prediction</h3>
Estimate transportation-related crop losses using a temperature-sensitive Q10 decay model and crop-specific parameters.
</td>
</tr>
<tr>
<td width="50%">
<h3>🗺️ Route Analysis</h3>
Evaluate road distances and estimated journey durations using road-network routing.
</td>
<td width="50%">
<h3>🚚 Transportation Economics</h3>
Estimate freight expenses using vehicle capacities, loading charges, and distance-based transportation tariffs.
</td>
</tr>
<tr>
<td width="50%">
<h3>🤝 Farmer Transport Pooling</h3>
Explore shared transportation opportunities that can help reduce individual transportation expenses.
</td>
<td width="50%">
<h3>🌾 Crop Advisor</h3>
Support pre-harvest crop decisions using crop economics and available mandi information.
</td>
</tr>
<tr>
<td width="50%">
<h3>❄️ Cold Storage Discovery</h3>
Explore a directory of 954 NHB-assisted cold storage facilities across 24 states.
</td>
<td width="50%">
<h3>🎚️ What-if Analysis</h3>
Explore how changing temperature conditions can affect estimated spoilage and mandi rankings.
</td>
</tr>
</table>

⚙️ How AgriTwin Works

AgriTwin follows a data-driven approach to compare the economics of selling produce at different destinations.

mermaid
flowchart TD
    A["🌾 Farmer Input"] --> B["📊 Mandi Price Collection"]
    A --> C["🗺️ Route & Distance Analysis"]
    A --> D["🌡️ Weather & Temperature Data"]
    
    B --> E["🧮 Net Earnings Engine"]
    C --> E
    D --> F["🥬 Spoilage Estimation"]
    F --> E
    
    E --> G["🚚 Transportation Cost Calculation"]
    G --> H["🏆 Mandi Comparison"]
    H --> I["📈 Estimated Best Selling Option"]

Step 1 — Farmer Input

The farmer provides relevant information such as:

Location
Crop selection
Quantity of produce
Dispatch information and temperature assumptions
Step 2 — Mandi Price Collection

The platform retrieves available mandi market prices and identifies potential selling destinations.

Step 3 — Route & Weather Analysis

For each destination, the application evaluates:

Estimated road distance
Expected journey duration
Ambient temperature
Transportation requirements
Step 4 — Spoilage Estimation

Crop-specific parameters and estimated journey conditions are used to calculate potential post-harvest losses during transportation.

Step 5 — Net Earnings Comparison

Transportation expenses and estimated spoilage losses are incorporated into the earnings calculation.

The results are then used to compare potential selling destinations.

Step 6 — Decision Support

The farmer can explore mandi comparisons, estimated earnings, transport pooling possibilities, and temperature-based what-if scenarios.

🧮 The Mathematics Behind AgriTwin

The central idea behind AgriTwin is that the highest mandi price does not necessarily produce the highest net return.

1. Net Earnings Calculation

The platform uses the following general calculation:

Net Earnings
=
Gross Value
−
Spoilage Loss
−
Transport Cost

Where:

Component	Calculation
Gross Value	Quantity (quintals) × Mandi modal price (₹/quintal)
Spoilage Loss	Gross Value × Estimated total loss fraction
Transport Cost	Loading charges + Distance-based freight cost
2. Temperature-Dependent Spoilage Model

AgriTwin uses a Q10-based biological decay model to estimate additional spoilage during transportation.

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

Combined estimated loss:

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

Model parameters:

Parameter	Description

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

Crop-specific parameters are maintained in lib/config.ts.

The model allows the application to account for differences in crop characteristics and transportation conditions.

Note: Spoilage coefficients and transportation tariffs are model assumptions. They are not experimentally validated predictions or live freight quotations.
📡 Data Sources & Integrations

AgriTwin combines external data services with documented datasets and simulation inputs.

Data Source	Purpose
Agmarknet / data.gov.in	Mandi market prices and modal rates
Open-Meteo	Weather and temperature information
OSRM	Road routing and estimated journey duration
OpenStreetMap	Geographic and road-network data
NABCONS 2022	Post-harvest loss baseline information
NHB	Cold storage directory
Local datasets	Farmer pooling and transportation simulations

Where live services are unavailable, cached information or documented fallback assumptions may be used.

The application distinguishes between external data and simulated inputs wherever applicable.

🛠️ Technology Stack

AgriTwin is built using a modern web development stack.

Technology	Role
Next.js 15	Application framework
React 19	Component-based user interface
TypeScript	Application logic and type safety
Tailwind CSS 4	Styling and responsive layouts
Leaflet	Interactive maps
React Leaflet	React integration for maps
Recharts	Data visualisation
Framer Motion	UI animations
Vitest	Unit testing
Open-Meteo	Weather integration
OSRM	Road routing
data.gov.in	Mandi market data
📁 Project Structure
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
│   ├── crop-advisor/      # Crop advisor interface
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root application layout
│   └── page.tsx           # Main application page
│
├── components/
│   ├── ui/                # Reusable UI components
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
├── lib/                   # Core business logic and models
├── tests/                 # Unit and domain tests
│
├── .env.example
├── next.config.ts
├── package.json
└── vitest.config.ts

🚀 Getting Started

Want to run AgriTwin locally? Follow the steps below.

Prerequisites

Make sure you have the following installed:

Node.js compatible with the project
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

Create your local environment file:

bash
cp .env.example .env.local


Add the required API credentials where applicable:

env
DATA_GOV_API_KEY=your_api_key_here


Obtain your API key from data.gov.in.

Keep credentials private. Never commit .env.local or expose server-side API keys in client-side code.

4. Run the Development Server
bash
npm run dev


Open your browser and navigate to:

http://localhost:3000

5. Run Tests
bash
npm test


For watch mode:

bash
npm run test:watch

6. Build for Production
bash
npm run build


Start the production server:

bash
npm start

⚠️ Limitations & Assumptions

AgriTwin is a decision-support platform, not a guarantee of actual agricultural earnings.

A few important considerations:

Market data: Mandi prices are periodically published and may not reflect the latest transaction at the time of use.
Spoilage estimation: Q10 parameters are modelled assumptions. Actual spoilage depends on crop variety, packaging, handling, humidity, storage, and other factors.
Transportation costs: Freight tariffs are illustrative assumptions, not confirmed quotations from transport providers.
Transport pooling: The current pooling simulation uses sample Madhya Pradesh farmer data. Simulated matches are not confirmed transport bookings.
External services: Routing and weather services may occasionally be unavailable, in which case fallback calculations may be used.
Operational scope: AgriTwin does not execute crop sales, arrange vehicle dispatch, or guarantee cold storage availability.

The platform is intended to make the decision-making process more informed and transparent.

👥 Team Rocket

Built for Codeverse Hackathon

A collaborative effort focused on using technology, data, and practical modelling to address challenges in agricultural decision-making.

#	Team Member
01	Parth Chouhan
02	Uday Deval Chaturvedi
03	Pragyan Sinha
04	Spandan Dhage
05	Harshit Mohta
🔗 Project Links

<p align="center">
<a href="https://team-rocket-codeverse.vercel.app/">
<img src="https://img.shields.io/badge/🌐_Live_Project-Explore_AgriTwin-16A34A?style=for-the-badge" alt="Live Project" />
</a>
<br /><br />
<a href="https://github.com/Udaychaturvedi06/Team-Rocket-Codeverse">
<img src="https://img.shields.io/badge/💻_Source_Code-GitHub-181717?style=for-the-badge" alt="Source Code" />
</a>
</p>

<p align="center">
<strong>🌾 AgriTwin — Better Information. Smarter Decisions. Better Agricultural Outcomes.</strong>
<br />
<sub>Made with dedication by Team Rocket 🚀</sub>
</p>
