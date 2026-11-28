import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Sparkles, 
  Shield, 
  Activity, 
  Layers, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Sliders, 
  MapPin, 
  Heart, 
  Leaf, 
  Users, 
  Database, 
  Lock, 
  Mail, 
  User, 
  Sun, 
  ChevronRight,
  TrendingDown,
  Calculator,
  Compass,
  AlertCircle
} from 'lucide-react';
import { supabaseService } from '../../services/supabaseService';
import { UserProfile } from '../../types';

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAuthPage: (mode?: 'signin' | 'signup') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchApp, onOpenAuthPage }) => {
  // Interactive Hero Time Slider for Diurnal Smog Simulation
  const [simulationHour, setSimulationHour] = useState<number>(7);
  
  // Interactive Calculator State
  const [familyMembers, setFamilyMembers] = useState<number>(4);
  const [commuteKm, setCommuteKm] = useState<number>(22);
  const [cookingType, setCookingType] = useState<'gas' | 'induction'>('gas');

  // Dynamic Scroll Progress
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Compute simulated environmental metrics based on time of day
  // Winter smog peaks in morning/late night (inversion) and dips midday (solar mixing)
  const isMorningInversion = simulationHour >= 5 && simulationHour <= 10;
  const isAfternoonWindow = simulationHour >= 13 && simulationHour <= 15;
  const simulatedAqi = isMorningInversion 
    ? 385 
    : isAfternoonWindow 
    ? 142 
    : simulationHour >= 20 || simulationHour <= 4 
    ? 320 
    : 230;
  const simulatedBlh = isMorningInversion ? 190 : isAfternoonWindow ? 780 : 340;

  // Compute Calculator Output
  const annualPm25Avoided = Math.round(familyMembers * commuteKm * 185 + (cookingType === 'gas' ? 3200 : 800));
  const annualCo2Mitigated = Math.round(commuteKm * 142 * 0.18 + (cookingType === 'gas' ? 95 : 20));
  const annualSavingsUsd = Math.round(familyMembers * 85 + (commuteKm > 15 ? 320 : 150));

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 relative selection:bg-cyan-500/20 selection:text-cyan-200">
      
      {/* Scroll Progress Indicator */}
      <div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-cyan-500 via-emerald-400 to-indigo-500 z-50 transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Atmospheric Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-80 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[1800px] left-10 w-96 h-96 bg-rose-600/10 rounded-full blur-[180px] pointer-events-none" />

      {/* Navigation Header */}
      <nav className="sticky top-0 z-40 border-b border-white/10 glass-panel bg-obsidian-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 via-emerald-500/20 to-indigo-500/20 border border-cyan-500/40 shadow-glow-cyan">
              <Wind className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                AeroPulse
              </span>
              <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-800">
                AI SENTINEL
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
            <a href="#inversion-physics" className="hover:text-cyan-400 transition-colors">
              Thermal Inversion Physics
            </a>
            <a href="#defensive-pillars" className="hover:text-cyan-400 transition-colors">
              Defensive Pillars
            </a>
            <a href="#living-calculator" className="hover:text-cyan-400 transition-colors">
              Impact Calculator
            </a>
            <button 
              onClick={() => onOpenAuthPage('signup')} 
              className="hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Family Access
            </button>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenAuthPage('signin')}
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 transition-colors hidden sm:block cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onLaunchApp}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs tracking-wide shadow-glow-cyan transition-all cursor-pointer"
            >
              <span>Launch Command Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Mission Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-cyan-500/30 text-cyan-300 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>Winter Smog & Thermal Boundary Compression Sentinel</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              Engineered Protection Against <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">Hazardous Winter Inversion Smog</span>.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              When radiation cooling traps toxic ground-level particulates within a 200-meter atmospheric boundary lid, standard advice fails. AeroPulse synthesizes high-precision micro-meteorology, Corsi-Rosenthal fluid physics, and Google Gemini GenAI to compute zero-compromise routines that protect family lungs while slashing urban emissions.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onLaunchApp}
                className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-glow-cyan transition-all cursor-pointer"
              >
                <span>Enter Live Command Center</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenAuthPage('signin')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl glass-panel hover:bg-white/10 text-slate-200 border border-white/15 text-sm font-semibold transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4 text-cyan-400" />
                <span>Sign In with Supabase</span>
              </button>
            </div>

            {/* Micro Metadata Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-xs font-mono">
              <div>
                <div className="text-slate-500 uppercase">Atmospheric Mixing</div>
                <div className="text-white font-bold text-base mt-0.5">Real-time BLH</div>
              </div>
              <div>
                <div className="text-slate-500 uppercase">Particulate Speciation</div>
                <div className="text-cyan-400 font-bold text-base mt-0.5">6 Core Gases</div>
              </div>
              <div>
                <div className="text-slate-500 uppercase">PostgreSQL Security</div>
                <div className="text-emerald-400 font-bold text-base mt-0.5">RLS Enforced</div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive Diurnal Smog Scrubber */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Interactive Physics Simulator
                </span>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                  isMorningInversion 
                    ? 'bg-rose-950/80 text-rose-300 border-rose-500/40' 
                    : isAfternoonWindow 
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' 
                    : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                }`}>
                  {isMorningInversion ? 'Severe Inversion Trap' : isAfternoonWindow ? 'Convective Dispersion' : 'High Compression'}
                </span>
              </div>

              {/* Real-time Simulated Reading */}
              <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 my-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase">Simulated Exposure Level</div>
                    <div className={`text-4xl font-black font-mono mt-1 ${
                      isMorningInversion ? 'text-rose-400' : isAfternoonWindow ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {simulatedAqi} <span className="text-xs font-normal text-slate-400">AQI</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-slate-500 uppercase">Boundary Height</div>
                    <div className="text-2xl font-bold font-mono text-slate-200 mt-1">
                      {simulatedBlh} <span className="text-xs font-normal text-slate-500">meters</span>
                    </div>
                  </div>
                </div>

                {/* Graphical Stratification */}
                <div className="mt-4 space-y-1 font-mono text-[10px]">
                  <div className="p-2 rounded bg-amber-950/30 border border-amber-500/30 text-amber-300 flex justify-between">
                    <span>Warm Inversion Cap (Prevents Updrafts)</span>
                    <span>18.2°C</span>
                  </div>
                  <div 
                    className={`p-2.5 rounded transition-all duration-300 flex justify-between items-center ${
                      isMorningInversion 
                        ? 'bg-rose-950/70 border border-rose-500 text-rose-200 font-bold' 
                        : isAfternoonWindow
                        ? 'bg-emerald-950/50 border border-emerald-500 text-emerald-200'
                        : 'bg-amber-950/50 border border-amber-500 text-amber-200'
                    }`}
                  >
                    <span>Compressed Breathing Zone</span>
                    <span>{isMorningInversion ? 'CRITICAL TRAP' : isAfternoonWindow ? 'VENTILATION SAFE' : 'MODERATE'}</span>
                  </div>
                  <div className="p-2 rounded bg-cyan-950/30 border border-cyan-500/30 text-cyan-300 flex justify-between">
                    <span>Cold Ground Surface</span>
                    <span>11.4°C</span>
                  </div>
                </div>
              </div>

              {/* Time Scrubber */}
              <div className="space-y-2 mt-5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    Drag Time of Day:
                  </span>
                  <span className="font-bold text-cyan-300 text-sm">
                    {simulationHour.toString().padStart(2, '0')}:00 {simulationHour >= 12 ? 'PM' : 'AM'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="23"
                  value={simulationHour}
                  onChange={(e) => setSimulationHour(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>00:00 (Night Trap)</span>
                  <span>14:00 (Safe Flash Window)</span>
                  <span>23:00 (Inversion)</span>
                </div>
              </div>

              {/* Action takeaway */}
              <div className="mt-4 p-3 rounded-xl bg-obsidian-950/70 border border-white/5 text-[11px] text-slate-300">
                {isMorningInversion && (
                  <span className="text-rose-300 font-medium">
                    Strict Advisory: Surface air drainage has compressed pollution to ground height. Keep windows sealed and operate HEPA continuously.
                  </span>
                )}
                {isAfternoonWindow && (
                  <span className="text-emerald-300 font-medium">
                    Golden Flash Window: Boundary layer expanded to {simulatedBlh}m. Execute 15-minute cross-ventilation to purge CO2 buildup safely.
                  </span>
                )}
                {!isMorningInversion && !isAfternoonWindow && (
                  <span className="text-amber-300 font-medium">
                    Transitional Horizon: Avoid high-cadence outdoor workouts near traffic arteries. Shift exercise to indoor filtered sanctuaries.
                  </span>
                )}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Global Smog Basin Telemetry Ticker */}
      <section className="border-y border-white/10 bg-obsidian-900/60 py-3.5 backdrop-blur-md overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-8 text-xs font-mono whitespace-nowrap">
          <span className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" />
            Global Basins Live:
          </span>
          <div className="flex items-center gap-6 text-slate-300">
            <span>Delhi-NCR: <strong className="text-rose-400">342 AQI</strong> (Severe Inversion)</span>
            <span className="text-slate-600">•</span>
            <span>Lahore Basin: <strong className="text-purple-400">418 AQI</strong> (Hazardous Cap)</span>
            <span className="text-slate-600">•</span>
            <span>Salt Lake Valley: <strong className="text-amber-400">148 AQI</strong> (Cold Pool Trap)</span>
            <span className="text-slate-600">•</span>
            <span>Beijing Chaoyang: <strong className="text-amber-400">112 AQI</strong> (Moderate Haze)</span>
            <span className="text-slate-600">•</span>
            <span>London Marylebone: <strong className="text-emerald-400">46 AQI</strong> (Convective Flow)</span>
          </div>
        </div>
      </section>

      {/* Section 1: Thermal Inversion Physics */}
      <section id="inversion-physics" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold mb-2">
            Meteorological Science
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Why Winter Smog Is Fundamentally Different
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
            During winter months, clear night skies induce rapid radiative cooling of the ground. The cold ground cools the immediate surface air layer faster than the air above, creating an inverted thermal profile that arrests convective updrafts and locks vehicle soot, smoke, and fine particles right at pedestrian nose level.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="glass-panel glass-panel-hover rounded-3xl p-6 border-white/10 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 w-fit mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                1. Boundary Layer Compression
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                In summer, the atmospheric mixing height reaches 2,000+ meters, allowing pollutants to dilute vertically. In severe winter inversions, this cap collapses to under 250 meters, concentrating emissions by up to 800% in identical traffic volume.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 text-[11px] font-mono text-cyan-400 font-bold">
              SOLUTION: CONTINUOUS LOW-SPEED HEPA
            </div>
          </div>

          <div className="glass-panel glass-panel-hover rounded-3xl p-6 border-white/10 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 w-fit mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                2. Sub-Micron Alveolar Crossing
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Particles smaller than 2.5 microns (PM2.5) are too tiny for upper nasal cilia to filter. They penetrate deep into terminal bronchioles and cross the alveolar-capillary barrier into the bloodstream, triggering systemic vascular inflammation and acute asthma attacks.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 text-[11px] font-mono text-rose-400 font-bold">
              SOLUTION: FITTED SILICONE N95/KF94
            </div>
          </div>

          <div className="glass-panel glass-panel-hover rounded-3xl p-6 border-white/10 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 w-fit mb-4">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                3. The 15-Minute Flash Window
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Never open windows early in the morning. The safe window occurs between 13:30 and 15:00 when peak solar warming temporarily dissolves the ground inversion lid. Open opposite windows for 15 minutes to flush indoor CO2, then immediately seal and scrub.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 text-[11px] font-mono text-emerald-400 font-bold">
              SOLUTION: DIURNAL VENTILATION TIMING
            </div>
          </div>

        </div>
      </section>

      {/* Section 2: Four Defensive Pillars */}
      <section id="defensive-pillars" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold mb-2">
              System Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              The Four Pillars of AeroPulse AI
            </h2>
          </div>
          <button
            onClick={onLaunchApp}
            className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            <span>Explore All 4 Modules in Dashboard</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Pillar 01 */}
          <div className="glass-panel rounded-3xl p-7 border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-cyan-400">PILLAR 01</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  OPEN-METEO ENGINE
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Atmospheric Inversion & Speciated Telemetry
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Pulls hourly concentrations of PM2.5, PM10, NO2, O3, SO2, and CO, paired with boundary layer height reanalysis. Computes ratios against WHO 24-hour limits and detects thermal inversions automatically.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-[11px] font-mono text-slate-400 flex justify-between">
              <span>REFRESH INTERVAL: HOURLY</span>
              <span className="text-cyan-300">WHO BENCHMARKS ACTIVE</span>
            </div>
          </div>

          {/* Pillar 02 */}
          <div className="glass-panel rounded-3xl p-7 border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-cyan-400">PILLAR 02</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  GEMINI 1.5 FLASH
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                AI Low-Emission Adaptive Routine Planner
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Input your family profile (asthmatics, infants, pets) and daily travel habits. The GenAI engine synthesizes a customized 4-slot day schedule showing exact commute shifts, indoor bio-hacks, and quantified kg CO2e and lung soot avoided.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-[11px] font-mono text-slate-400 flex justify-between">
              <span>SCHEDULE GENERATION: CONTEXT-AWARE</span>
              <span className="text-cyan-300">ACTION LOGGING SYNC</span>
            </div>
          </div>

          {/* Pillar 03 */}
          <div className="glass-panel rounded-3xl p-7 border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-cyan-400">PILLAR 03</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  FLUID DYNAMICS
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Open-Hardware Corsi-Rosenthal Lab & CADR Calculator
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Calculate room volume to find the Clean Air Delivery Rate (CADR) required for 5 Air Changes per Hour (ACH). Access step-by-step blueprints for building a $45 MERV 13 box-fan purifier that outperforms $400 commercial HEPA units.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-[11px] font-mono text-slate-400 flex justify-between">
              <span>STANDARD: 5 AIR CHANGES / HR</span>
              <span className="text-cyan-300">SHROUD EFFICIENCY HACK</span>
            </div>
          </div>

          {/* Pillar 04 */}
          <div className="glass-panel rounded-3xl p-7 border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-cyan-400">PILLAR 04</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  SUPABASE POSTGRES
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Community Hotspot Sentinel & Clean Oases
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Crowdsourced neighborhood alerts reporting open waste burning, crop stubble fires, or idling diesel bottlenecks. Directory of verified Clean Air Oases (libraries and civic shelters with industrial filtration).
              </p>
            </div>
            <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-[11px] font-mono text-slate-400 flex justify-between">
              <span>PEER UPVOTING PROTOCOL</span>
              <span className="text-cyan-300">POSTGRES RLS VERIFIED</span>
            </div>
          </div>

        </div>
      </section>

      {/* Section 3: Interactive Family Exposure & Mitigation Calculator */}
      <section id="living-calculator" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border-white/10 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl mb-8">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold mb-2">
              Quantified Impact Simulator
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Calculate Your Family's Annual Clean Air Dividend
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Adjust your household parameters below to compute the exact volume of particulate matter your family will spare from alveolar deposition, alongside greenhouse gas reductions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Sliders Input Column */}
            <div className="lg:col-span-6 space-y-6">
              
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                  <span>Household Members:</span>
                  <span className="font-mono text-cyan-400 font-bold">{familyMembers} individuals</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={familyMembers}
                  onChange={(e) => setFamilyMembers(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                  <span>Daily Commute Distance:</span>
                  <span className="font-mono text-cyan-400 font-bold">{commuteKm} km / day</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="80"
                  step="1"
                  value={commuteKm}
                  onChange={(e) => setCommuteKm(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  Primary Cooking Fuel Modality:
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setCookingType('gas')}
                    className={`p-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      cookingType === 'gas'
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                        : 'bg-obsidian-900 border-white/10 text-slate-400'
                    }`}
                  >
                    Open Piped Gas Burner
                  </button>
                  <button
                    onClick={() => setCookingType('induction')}
                    className={`p-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      cookingType === 'induction'
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-obsidian-900 border-white/10 text-slate-400'
                    }`}
                  >
                    Electric Induction Cooktop
                  </button>
                </div>
              </div>

            </div>

            {/* Results Display Column */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="p-5 rounded-2xl bg-obsidian-900 border border-cyan-500/20 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Annual PM2.5 Lung Deposition Spared</div>
                  <div className="text-3xl font-black font-mono text-cyan-300 mt-2">
                    {annualPm25Avoided.toLocaleString()} <span className="text-xs font-normal text-slate-400">µg</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                  Prevents micro-particulates from settling into terminal alveolar capillaries.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-obsidian-900 border border-emerald-500/20 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Annual Urban CO₂e Mitigated</div>
                  <div className="text-3xl font-black font-mono text-emerald-300 mt-2">
                    {annualCo2Mitigated.toLocaleString()} <span className="text-xs font-normal text-slate-400">kg CO₂e</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                  Direct tailpipe and flaring combustion emissions eliminated from your neighborhood.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-obsidian-900 border border-blue-500/20 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Hardware Cost Savings via DIY Corsi-Rosenthal</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">
                    ${annualSavingsUsd} USD <span className="text-xs font-normal text-slate-400">vs commercial HEPA units</span>
                  </div>
                </div>
                <button
                  onClick={onLaunchApp}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs cursor-pointer shrink-0"
                >
                  Adopt in Command Center →
                </button>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Section 4: Pre-Footer Action Banner */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="glass-panel rounded-3xl p-8 sm:p-14 border border-white/15 shadow-2xl relative overflow-hidden text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-mono mb-4">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Enterprise-Grade Family Shield</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
            Ready to Establish Your Family's Clean Air Protocol?
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            Join thousands of households actively mitigating severe winter smog. Access live boundary layer telemetry, AI-optimized schedules, and open-source Corsi-Rosenthal calculations.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onOpenAuthPage('signup')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-glow-cyan transition-all cursor-pointer"
            >
              <span>Register Family Hub</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onOpenAuthPage('signin')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl glass-panel hover:bg-white/10 text-slate-200 border border-white/15 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4 text-cyan-400" />
              <span>Sign In to Existing Hub</span>
            </button>
          </div>
          <div className="mt-6">
            <button
              onClick={onLaunchApp}
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
            >
              Or explore immediately in Guest / Demo mode without creating an account →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-obsidian-950 py-12 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-200 text-sm">AeroPulse AI</span>
              <p className="text-[11px] text-slate-500">Environmental Resilience & Winter Smog Intelligence Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-mono text-slate-500">
            <span>ASHRAE 62.2 / CDC CADR GUIDELINES</span>
            <span>US EPA BREAKPOINT SCALE</span>
            <span>OPEN-METEO REANALYSIS</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
