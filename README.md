<div align="center">

<!-- Header Hero -->
<img src="docs/banner.png" alt="AeroPulse AI — Urban Winter Smog & Community Clean Air Resilience Platform" width="100%" />

<p align="center">
  <strong>Real-Time Boundary Layer Telemetry • Adaptive GenAI Routines • Corsi-Rosenthal IAQ Engineering • Sybil-Hardened Community Watch</strong>
</p>

<p align="center">
  <a href="https://aero-pulse-mee6x9o4k-myparadox-creators-projects.vercel.app/">
    <img src="https://img.shields.io/badge/LIVE_DEPLOYMENT-VERCEL-06b6d4?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Vercel Deployment" />
  </a>
  <img src="https://img.shields.io/badge/React-18.3-0f172a?style=for-the-badge&logo=react&logoColor=38bdf8" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-0f172a?style=for-the-badge&logo=typescript&logoColor=3178c6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6.0-0f172a?style=for-the-badge&logo=vite&logoColor=a855f7" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=22d3ee" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-Postgres_RLS-0f172a?style=for-the-badge&logo=supabase&logoColor=10b981" alt="Supabase RLS" />
  <img src="https://img.shields.io/badge/Gemini-1.5_Flash-0f172a?style=for-the-badge&logo=googlegemini&logoColor=38bdf8" alt="Gemini 1.5 Flash" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge&logo=opensourceinitiative&logoColor=10b981" alt="MIT License" />
  </a>
</p>

<p align="center">
  <a href="#system-architecture--data-flow">Architecture</a> •
  <a href="#user-journey--module-workflows">Workflows</a> •
  <a href="#core-modules">Core Modules</a> •
  <a href="#database-schema--security-hardening">Security & Schema</a> •
  <a href="#quick-start--deployment">Quick Start</a> •
  <a href="#security--license">License</a>
</p>

</div>

---

## Why AeroPulse AI?

During winter months, clear-sky radiative ground cooling triggers **thermal inversions**: a warm air cap traps vehicle exhaust, biomass smoke, and secondary particulates inside a shallow atmospheric boundary layer (often `< 250 m` compared to `2,000+ m` in summer), multiplying pedestrian-level particulate concentrations by up to **800%** at identical traffic volumes.

**AeroPulse AI** pairs live micro-meteorology with actionable engineering and personal emission tracking so households can protect lung health **and** reduce combustion emissions simultaneously — with zero external tracking, a strict zero-emoji Lucide SVG interface, and out-of-the-box Guest/Demo capability alongside full Supabase PostgreSQL persistence.

> **Live Preview:** [https://aero-pulse-mee6x9o4k-myparadox-creators-projects.vercel.app/](https://aero-pulse-mee6x9o4k-myparadox-creators-projects.vercel.app/)

---

## System Architecture & Data Flow

AeroPulse AI connects live atmospheric reanalysis, deterministic indoor air physics, generative scheduling, and a hardened multi-tenant PostgreSQL backend with resilient offline fallbacks at every layer.

```mermaid
flowchart LR
    subgraph Client["Frontend SPA (React 18 + TypeScript + Vite)"]
        UI["Landing / Auth / 5 Dashboard Modules"]
        COPILOT["Aether AI Copilot Drawer"]
        SEC["Client Security (XSS Sanitizer + 3/hr Rate Limiter)"]
        LOCAL["Local Demo Store (localStorage)"]
    end

    subgraph Telemetry["Atmospheric & Geocoding APIs"]
        OM_AQ["Open-Meteo Air Quality API"]
        OM_WX["Open-Meteo Weather & BLH API"]
        OM_GEO["Open-Meteo Geocoding API"]
    end

    subgraph Intelligence["AI & Physics Engines"]
        EPA["US EPA PM2.5 Breakpoints & WHO Ratio Engine"]
        CADR["5-ACH CADR & Corsi-Rosenthal Calculator"]
        GEMINI["Google Gemini 1.5 Flash JSON Engine"]
        HEUR["Built-in Environmental Heuristic Fallback"]
    end

    subgraph Backend["Supabase PostgreSQL (RLS Hardened)"]
        AUTH["PKCE OAuth / Email / Magic Link"]
        DB["Profiles, Routines, IAQ, Impact Logs & Reports"]
        TRIG["Rate-Limit & Atomic Vote Triggers"]
    end

    UI -->|"Coordinates (Lat / Lon)"| OM_AQ
    UI -->|"Coordinates (Lat / Lon)"| OM_WX
    UI -->|"City Query"| OM_GEO
    OM_AQ --> EPA
    OM_WX --> EPA
    EPA -->|"Live AQI + Inversion Status"| UI
    UI --> CADR
    UI -->|"Context + Household JSON"| GEMINI
    COPILOT -->|"Telemetry + Question"| GEMINI
    GEMINI -.->|"No API Key / Timeout"| HEUR
    UI --> SEC
    SEC -->|"Authenticated Session"| AUTH
    AUTH --> DB
    DB --> TRIG
    SEC -.->|"Guest / Offline Mode"| LOCAL
```

---

## User Journey & Module Workflows

Every feature lives within three seamless view states (`landing`, `auth`, `app`), keeping live city telemetry and the **Aether AI** copilot accessible across all five operational tabs.

```mermaid
flowchart TD
    START(["Visit AeroPulse AI"]) --> LAND["Landing Page (viewMode: 'landing')"]
    LAND -->|"Drag Diurnal Slider (00:00-23:00)"| SIM["Live Inversion Simulator (385 AQI @ 07:00 vs 142 AQI @ 15:00)"]
    LAND -->|"Adjust Household Sliders"| CALC["Annual Clean Air Dividend Calculator"]
    LAND -->|"Sign In / Family Access"| AUTH["Auth Page (viewMode: 'auth')"]
    LAND -->|"Launch Command Center"| APP["Main Application (viewMode: 'app')"]

    AUTH -->|"Google PKCE OAuth / Email / Magic Link"| APP
    AUTH -->|"Skip to Demo / Guest Mode"| APP

    APP --> HDR["Persistent Header (City Search, GPS, Live AQI Pill, Aether AI, Family Hub, Settings)"]
    HDR --> T1["Tab 1: Command Center"]
    HDR --> T2["Tab 2: AI Daily Routine"]
    HDR --> T3["Tab 3: Indoor Air Lab"]
    HDR --> T4["Tab 4: Impact & Choices"]
    HDR --> T5["Tab 5: Community Watch"]

    T1 -->|"Click Pollutant Card"| DOSSIER["Clinical Rationale & Mitigation Dossier"]
    T2 -->|"Configure Profile + Generate"| SLOTS["4-Slot Schedule & Adopt Action"]
    SLOTS -->|"Syncs CO2 & PM2.5 Savings"| T4
    T3 -->|"Room Area & Ceiling Sliders"| CRBOX["5-ACH CADR + 4-Step Corsi-Rosenthal Blueprint"]
    T5 -->|"Upvote / Report Hotspot"| AUDIT["Sybil-Audited Votes & Clean Air Oases"]
```

---

## Core Modules

| Module | Component(s) | Capabilities & Engineering Highlights |
| :--- | :--- | :--- |
| **Landing & Physics Simulator** | `LandingPage.tsx` | Interactive 24h diurnal inversion simulator (`190 m` morning cap vs `780 m` midday dispersion), thermal inversion science cards, and an interactive household Clean Air Dividend calculator. |
| **Command Center** | `AqiGauge.tsx`<br>`InversionAlert.tsx`<br>`HourlyForecastChart.tsx`<br>`PollutantGrid.tsx` | Parallel Open-Meteo reanalysis fetching 6 speciated pollutants (`PM2.5`, `PM10`, `NO₂`, `O₃`, `SO₂`, `CO`), US EPA AQI breakpoint conversion, Thermal Inversion Radar, Golden Flash Ventilation detection (`13:00–15:00`), and clickable clinical dossiers. |
| **AI Daily Routine Planner** | `RoutinePlanner.tsx`<br>`geminiAiService.ts` | Synthesizes live AQI, boundary layer height, and household sensitivities (asthma, infants, elderly, pets, commute mode) into a 4-slot schedule with one-click **Adopt & Log Impact** synchronization. |
| **Indoor Air Lab (IAQ)** | `IaqLab.tsx`<br>`geminiAiService.ts` | Computes target Clean Air Delivery Rate (`CADR = round((Area × Height × 5) / 60)`) in CFM and `m³/h` for 5 Air Changes per Hour (`ACH`), paired with a `~$45` 4-step **Corsi-Rosenthal Box** guide (including the `+40% CADR` 14-inch shroud hack) and indoor bio-hacks. |
| **Impact & Choices Engine** | `ImpactDashboard.tsx` | Tracks cumulative `kg CO₂e` mitigated, `µg PM2.5` lung deposition avoided, and sanctuary clean-air hours; features a 3-column Lifestyle Trade-Off Matrix and custom action logger synced to `impact_logs`. |
| **Community Air Watch** | `CommunityWatch.tsx` | Crowdsourced neighborhood hotspot reporting (stubble burning, garbage burning, diesel idling, construction dust), verified **Clean Air Oases** directory, and 1-vote-per-citizen peer verification. |
| **Aether AI Copilot & Modals** | `AetherAiDrawer.tsx`<br>`AuthPage.tsx`, `AuthModal.tsx`<br>`SettingsModal.tsx` | Persistent slide-over copilot grounded in live city AQI & family profile, PKCE/Magic-Link authentication, and runtime configuration for bring-your-own Supabase & Gemini API keys. |

---

## Live Telemetry & Golden Window Decision Pipeline

When a user searches any global city, uses Browser GPS, or selects one of the 8 preconfigured winter smog hotspots (`Delhi-NCR`, `Lahore`, `Beijing`, `Salt Lake City`, `London`, `New York`, `Bangkok`, `Ulaanbaatar`), `fetchLiveAirQuality()` runs the following pipeline:

```mermaid
flowchart TD
    LOC["Location Selected (Lat / Lon)"] --> FETCH["Parallel Fetch: Open-Meteo Air Quality + Weather Forecast"]
    FETCH -->|"Network Error / Offline"| FALLBACK["Deterministic Regional Baseline (South Asia / Global Diurnal Curve)"]
    FETCH -->|"Success"| PARSE["Parse PM2.5, PM10, NO2, O3, SO2, CO, Temp, Wind & Boundary Height"]

    PARSE --> EPA["Compute US EPA AQI from PM2.5 Breakpoints (0-800)"]
    PARSE --> WHO["Evaluate Ratio vs WHO 24h Guidelines (PM2.5: 15, PM10: 45, NO2: 25 ug/m3)"]
    PARSE --> INV{"BLH under 450m, Wind under 4.0 m/s, and RH over 65% or Temp under 18C?"}

    INV -->|"BLH under 280m"| SEV["Severity: SEVERE (Trap Alert)"]
    INV -->|"280m to 449m"| MOD["Severity: MODERATE (Watch)"]
    INV -->|"Condition False"| NORM["Severity: NONE (Dispersion Normal)"]

    PARSE --> SCAN["Scan 12:00-16:00 Hourly PM2.5 for Minimum Concentration"]
    SCAN --> GOLD["Tag Optimal 2-Hour Window as Golden Flash Ventilation"]
```

### WHO 24-Hour Speciation Benchmarks (`airQualityService.ts`)

| Pollutant | Safe WHO Baseline | Unit | Primary Source & Clinical Mechanism |
| :--- | :---: | :---: | :--- |
| **PM2.5** (Fine Particulates) | `15` | `µg/m³` | Combustion soot `< 2.5 µm`; crosses alveolar-capillary barrier into systemic bloodstream |
| **PM10** (Coarse Dust) | `45` | `µg/m³` | Road dust, tire wear, demolition ash; irritates upper respiratory mucosa |
| **NO₂** (Nitrogen Dioxide) | `25` | `µg/m³` | Diesel exhaust & unvented gas cooking; triggers severe airway hyperreactivity |
| **O₃** (Surface Ozone) | `100` | `µg/m³` | Secondary photochemical oxidant causing bronchospasm & oxidative lung stress |
| **SO₂** (Sulfur Dioxide) | `40` | `µg/m³` | Sulfur-bearing coal & brick kiln combustion; inflames mucous membranes |
| **CO** (Carbon Monoxide) | `4.0` | `mg/m³` | Incomplete combustion & idling engines; impairs oxygen transport via carboxyhemoglobin |

---

## Database Schema & Security Hardening

`supabase/schema.sql` enforces defense-in-depth across both the client perimeter (`src/utils/security.ts`) and PostgreSQL Row-Level Security (RLS) policies and triggers:

```mermaid
sequenceDiagram
    actor Citizen
    participant Client as React Security Layer
    participant Auth as Supabase Auth (PKCE)
    participant RLS as Postgres RLS and Triggers
    participant DB as Postgres Tables

    Citizen->>Client: Submit Pollution Report or Upvote
    Client->>Client: sanitizeInput() strips XSS and script tags
    Client->>Client: ClientRateLimiter checks max 3 reports per hour
    Client->>Auth: Send JWT and auth.uid()
    Auth->>RLS: Evaluate Row-Level Security Policies

    alt New Pollution Report
        RLS->>RLS: trg_rate_limit_reports checks count in past 1 hour under 3
        RLS->>RLS: Anti-tamper WITH CHECK blocks citizen setting verified = TRUE
        RLS->>DB: INSERT into public.community_reports
    else Peer Verification Upvote
        RLS->>DB: INSERT (report_id, user_id) into community_report_votes (PK prevents duplicates)
        DB->>RLS: Trigger on_vote_added atomically increments upvotes + 1
    end
```

### Relational Data Model

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "triggers handle_new_user"
    PROFILES ||--o{ DAILY_ROUTINES : "owns via RLS"
    PROFILES ||--o{ IAQ_ASSESSMENTS : "owns via RLS"
    PROFILES ||--o{ IMPACT_LOGS : "owns via RLS"
    PROFILES ||--o{ COMMUNITY_REPORTS : "submits max 3 per hour"
    COMMUNITY_REPORTS ||--o{ COMMUNITY_REPORT_VOTES : "receives 1 vote per user"
    AUTH_USERS ||--o{ COMMUNITY_REPORT_VOTES : "enforces unique vote"
```

- **Strict Tenant Isolation:** `profiles`, `daily_routines`, `iaq_assessments`, and `impact_logs` restrict `SELECT`, `INSERT`, and `UPDATE` strictly to `auth.uid() = user_id`.
- **Encrypted Health Helper:** Includes `pgcrypto` (`encrypt_household_vulnerabilities`) using `aes256` symmetric encryption.
- **Anti-Tampering Verification:** Regular citizens cannot self-verify community reports (`verified = FALSE OR auth.jwt()->>'role' = 'service_role'`).

---

## Project Structure

```text
aeropulse-ai/
├── src/
│   ├── components/
│   │   ├── AetherAiDrawer/     # Slide-over AI Clean Air Copilot
│   │   ├── AuthPage/           # Full-screen Sign In, Sign Up, Magic Link & PKCE OAuth
│   │   ├── CommandCenter/      # AqiGauge, InversionAlert, HourlyForecastChart, PollutantGrid
│   │   ├── CommunityWatch/     # Citizen reports, upvote audit & Clean Air Oases
│   │   ├── IaqLab/             # Room CADR calculator & 4-step Corsi-Rosenthal guide
│   │   ├── ImpactDashboard/    # CO2e / PM2.5 KPIs, lifestyle matrix & custom action logger
│   │   ├── LandingPage/        # Hero simulator, inversion science, 4 pillars & dividend calculator
│   │   ├── Modals/             # AuthModal (Family Hub) & SettingsModal (runtime credentials)
│   │   ├── Header.tsx          # Global city/GPS search, live AQI pill & modal triggers
│   │   └── NavigationTabs.tsx  # 5-module dashboard tab navigation
│   ├── services/
│   │   ├── airQualityService.ts # Open-Meteo AQ + Weather + Geocoding & EPA/WHO logic
│   │   ├── geminiAiService.ts   # Gemini 1.5 Flash JSON routines, CADR math & heuristics
│   │   ├── supabaseClient.ts    # Dynamic Supabase client manager + demo seed datasets
│   │   └── supabaseService.ts   # Auth, profile sync, impact logs & Sybil-safe voting
│   ├── types/index.ts          # Domain TypeScript interfaces
│   ├── utils/security.ts       # XSS input sanitizer & 3/hr sliding-window rate limiter
│   ├── test/setup.ts           # Vitest DOM setup & isolated environment stubs
│   ├── __tests__/              # Unit, service, security & UI integration tests (Vitest)
│   └── App.tsx                 # Root view switcher & stateful orchestration
├── supabase/schema.sql         # Full Postgres schema, RLS policies, triggers & pgcrypto
├── LICENSE                     # MIT License
├── SECURITY.md                 # Security controls & responsible vulnerability disclosure
├── vitest.config.ts            # Vitest & jsdom test configuration
├── vercel.json                 # Vite SPA rewrite rules for Vercel deployment
├── .env.example                # Environment variable template
└── package.json                # React 18, Lucide React, Supabase JS, Tailwind, Vite 6
```

---

## Quick Start & Deployment

### 1. Run Locally (Zero-Config Demo Mode Ready)

AeroPulse AI works out of the box in **Local Demo Mode** using live Open-Meteo APIs, built-in environmental heuristics, and `localStorage` persistence — no API keys required to explore.

```bash
# 1. Clone the repository and enter the project directory
git clone <your-repo-url>
cd aeropulse-ai

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open `http://localhost:5173` in your browser. Available npm scripts:
- `npm run dev` — Start local Vite dev server
- `npm run build` — Run TypeScript typecheck (`tsc`) and build production bundle (`dist/`)
- `npm run preview` — Preview the production build locally
- `npm test` — Run the Vitest unit and component test suite (`vitest run`)
- `npm run test:watch` — Run Vitest in interactive watch mode

### 2. Connect Live Supabase PostgreSQL & Google Gemini (Optional)

You can configure credentials either via `.env` (see `.env.example`) **or at runtime** inside the app's **Settings** modal (`Sliders` icon in the top-right header):

1. Create a Supabase project and run the full [supabase/schema.sql](supabase/schema.sql) script inside the **Supabase SQL Editor**.
2. Copy your **Project URL** and **Anon Public Key** from `Project Settings → API`.
3. Optionally generate a Gemini API key at Google AI Studio (`VITE_GEMINI_API_KEY`).
4. Paste into `.env` (for build-time config) or into the in-app **System & API Configuration** modal (saved to `localStorage`):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-api-key-here
VITE_GEMINI_API_KEY=your-gemini-api-key-here
```

### 3. Deploy on Vercel

`vercel.json` is preconfigured for Vite SPA builds (`npm run build` → `dist/` with SPA fallback rewrites). Connect the repository to Vercel, add your `VITE_*` environment variables if using a managed backend, and deploy.

---

## Security & License

- **Security Policy:** Review defense-in-depth controls, RLS policy details, and private vulnerability reporting instructions in [SECURITY.md](SECURITY.md).
- **License:** Distributed under the **MIT License** — see [LICENSE](LICENSE) for full terms.
