# AeroPulse AI — Winter Smog & Community Clean Air Sentinel

> **GenAI-powered clean air & winter smog resilience platform delivering adaptive low-emission routines, DIY IAQ hacks, and quantified health impact analytics.**


AeroPulse AI is an environmental resilience platform engineered for families and communities facing severe winter smog, thermal particulate inversions, and chronic urban air crises.

---

## Key Features

1. **Environmental Command Center**:
   - **Real-Time AQI & Speciated Matrix**: Live $\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{O}_3$, $\text{SO}_2$, and $\text{CO}$ concentrations evaluated against World Health Organization (WHO) 24-hour limits via the Open-Meteo Air Quality API.
   - **Winter Thermal Inversion Radar**: Real-time atmospheric boundary layer monitoring. Detects shallow thermal inversion lids ($<350\text{m}$) that trap vehicle exhaust and soot near pedestrian breathing levels.
   - **24-Hour Predictive Smog Simulation**: Highlights the afternoon **"Golden Ventilation Window"** (13:00 - 15:00) when solar warming expands the boundary layer to flush indoor $\text{CO}_2$.

2. **GenAI Daily Low-Emission Routine Planner**:
   - Tailored to household vulnerabilities (asthmatics, infants, elderly, pets).
   - Generates hour-by-hour schedules recommending low-emission commutes (electric metro rail vs solo idling cars), safe outdoor exercise alternatives, and indoor positive-pressure clean rooms.
   - Quantified impact metrics: exact $\text{kg CO}_2\text{e}$ prevented and $\mu\text{g PM}_{2.5}$ spared from lung alveolar deposition.

3. **Indoor Air Quality (IAQ) Bio-Hacks & Engineering Lab**:
   - **Room Volume & CADR Calculator**: Computes exact Clean Air Delivery Rate (CFM and $\text{m}^3/\text{h}$) needed for 5 Air Changes per Hour (ACH).
   - **Corsi-Rosenthal Box Blueprint**: Step-by-step interactive schematic for an open-source 4-filter MERV 13 box-fan purifier ($45 cost delivering 480 CFM CADR, outperforming $400 commercial HEPA units).
   - **Smog Protocols**: Wet-mopping vs brooming, flash-ventilation timing, and negative-pressure exhaust warnings.

4. **Quantified Impact & Lifestyle Trade-Off Engine**:
   - Direct mathematical comparison of everyday transit, cooking energy, and workout modalities.
   - Personal action logger synced directly to Supabase PostgreSQL (`impact_logs` table).

5. **Community Air Watch & Clean Oases**:
   - Citizen reporting for open trash burning, crop burning, and diesel idling hotspots.
   - Directory of verified public **Clean Air Oases** (libraries, civic centers, metro transit concourses) with industrial filtration for free public shelter.

6. **Aether AI Conversational Copilot**:
   - Context-aware emergency assistant with direct telemetry and profile injection.
   - 100% SVG Lucide iconography — **zero emojis used**.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v3
- **Iconography**: Lucide React (Strict zero-emoji design system)
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS)
- **Real-Time Air Quality**: Open-Meteo Global Air Quality & Weather API
- **GenAI**: Google Gemini 1.5 Flash / Built-in High-Precision Environmental Heuristics

---

## Supabase PostgreSQL Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Open `supabase/schema.sql` from this repository and run the entire script.
4. Copy your **Project URL** and **Anon Public Key** from `Project Settings > API`.
5. In AeroPulse AI, click the **Settings** gear icon in the top right, paste your credentials, and click **Save Credentials**.
6. The app automatically connects to your live Supabase backend while supporting offline demo mode out-of-the-box!

---

## Running the Application Locally

```bash
# Navigate to the project
cd C:\Users\ASUS\.gemini\antigravity\scratch\aeropulse-ai

# Install dependencies (already completed)
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

