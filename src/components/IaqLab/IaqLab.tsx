import React, { useState } from 'react';
import { 
  Home, 
  Wind, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Clock, 
  Wrench, 
  ShieldCheck, 
  Calculator, 
  Sparkles,
  Info
} from 'lucide-react';
import { geminiService } from '../../services/geminiAiService';

export const IaqLab: React.FC = () => {
  const [roomArea, setRoomArea] = useState<number>(240);
  const [ceilingHeight, setCeilingHeight] = useState<number>(9);
  const [activeStep, setActiveStep] = useState<number>(0);

  const iaqCalc = geminiService.calculateIaqSpecs(roomArea, ceilingHeight);

  const assemblySteps = [
    {
      title: 'Filter Orientation Verification',
      desc: 'Take 4 identical MERV 13 (20x20x2 or 20x20x1 inch) pleated HVAC filters. Inspect the airflow arrows stamped on the cardboard frames. All 4 filter arrows MUST point inward toward the hollow center.',
      alert: 'Reversing filter arrows drastically lowers particulate capture efficiency and stresses the motor.'
    },
    {
      title: 'Airtight Perimeter Box Assembly',
      desc: 'Form a 4-sided square cube using duct tape or heavy-duty packaging tape along all four vertical seams. Cut a 20x20 inch cardboard square and seal it as the bottom base of the cube.',
      alert: 'Ensure no corner gaps exist; air must only enter through the MERV 13 media.'
    },
    {
      title: 'Fan Placement & Shroud Addition',
      desc: 'Place a 20-inch box fan on top of the cube with airflow blowing vertically UPWARD out of the box. Seal fan perimeter to filters with tape.',
      alert: 'The Secret Efficiency Hack: Cut a 14-inch circular hole in a piece of cardboard and tape it over the front grille of the box fan. This fan shroud prevents vortex back-flow at blade tips, increasing clean air output (CADR) by 40%!'
    },
    {
      title: 'Operational Placement & Clean Room Mode',
      desc: 'Position the Corsi-Rosenthal unit at least 2 feet away from walls in the center of the room. Run on speed 1 (low) for whisper-quiet continuous filtration or speed 2 during peak pollution hours.',
      alert: 'At $45 total material cost, this delivers 480 CFM CADR—equivalent to two $400 commercial HEPA units.'
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border-white/10 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800">
            INDOOR AIR QUALITY (IAQ) ENGINEERING
          </span>
          <span className="text-xs text-slate-400 font-mono">
            BIO-HACKS & PURIFICATION LAB
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Clean Air Engineering & Corsi-Rosenthal Blueprint
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
          When winter smog outside exceeds 300 AQI, passive home infiltration can push indoor PM2.5 past hazardous levels. Use these open-source clean air calculations and physical barrier hacks to engineer a safe indoor sanctuary.
        </p>
      </div>

      {/* Grid: Room CADR Calculator & Corsi-Rosenthal Schematic */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Module A: Interactive CADR / ACH Room Calculator */}
        <div className="glass-panel rounded-3xl p-6 border-white/10 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Room CADR & Air-Exchange Calculator
                  </h3>
                  <p className="text-xs text-slate-400">
                    Calculates flow rate needed for 5 Air Changes per Hour (ACH)
                  </p>
                </div>
              </div>
            </div>

            {/* Slider Inputs */}
            <div className="space-y-4 my-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                  <span className="font-semibold">Room Floor Area:</span>
                  <span className="font-mono text-cyan-400 font-bold">{roomArea} sq ft</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="1000"
                  step="10"
                  value={roomArea}
                  onChange={(e) => setRoomArea(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                  <span className="font-semibold">Ceiling Height:</span>
                  <span className="font-mono text-cyan-400 font-bold">{ceilingHeight} ft</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="14"
                  step="0.5"
                  value={ceilingHeight}
                  onChange={(e) => setCeilingHeight(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                />
              </div>
            </div>

            {/* Calculation Output Cards */}
            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3.5 rounded-2xl bg-obsidian-900 border border-white/10 text-center">
                <div className="text-[10px] font-mono text-slate-400 uppercase">
                  Target Clean Air Delivery (CADR)
                </div>
                <div className="text-2xl font-black font-mono text-cyan-300 mt-1">
                  {iaqCalc.cadrCfmRequired} <span className="text-xs font-normal text-slate-400">CFM</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                  ({iaqCalc.cadrM3hRequired} m³/h)
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-obsidian-900 border border-white/10 text-center">
                <div className="text-[10px] font-mono text-slate-400 uppercase">
                  Room Air Changes / Hour
                </div>
                <div className="text-2xl font-black font-mono text-emerald-400 mt-1">
                  5.0 <span className="text-xs font-normal text-slate-400">ACH</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Hazardous Smog Standard
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-800/40 text-xs text-slate-300 space-y-1">
              <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Prescribed Configuration:
              </div>
              <p className="text-[11px] text-slate-400">
                A single Corsi-Rosenthal 4-filter unit running on Medium speed easily delivers ~450 CFM CADR, fully protecting this {roomArea} sq ft space with {iaqCalc.targetAch} full room air scrubbings every hour.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>VOLUME: {iaqCalc.roomVolumeCuFt.toLocaleString()} CU FT</span>
            <span>STANDARD: ASHRAE 62.2 / CDC</span>
          </div>
        </div>

        {/* Module B: Corsi-Rosenthal Step-by-Step Blueprint */}
        <div className="glass-panel rounded-3xl p-6 border-white/10 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Corsi-Rosenthal Box Blueprint
                  </h3>
                  <p className="text-xs text-slate-400">
                    Open-source DIY air purifier outperforming expensive HEPA units
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                ~$45 TOTAL COST
              </span>
            </div>

            {/* Interactive Step Navigator */}
            <div className="flex gap-1.5 mb-4">
              {assemblySteps.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activeStep === idx
                      ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
                      : 'bg-obsidian-900 text-slate-500 hover:text-slate-300 border border-white/5'
                  }`}
                >
                  Step {idx + 1}
                </button>
              ))}
            </div>

            {/* Step Card */}
            <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">
                  {activeStep + 1}
                </span>
                {assemblySteps[activeStep].title}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {assemblySteps[activeStep].desc}
              </p>
              <div className="mt-2 p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{assemblySteps[activeStep].alert}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span className="text-slate-300 font-semibold">
              Filter Media: MERV 13 (Captures 90% PM2.5)
            </span>
            <button
              onClick={() => setActiveStep((prev) => (prev + 1) % assemblySteps.length)}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              Next Blueprint Step →
            </button>
          </div>
        </div>

      </div>

      {/* Row 2: Smog Defense Protocols Checklist & Flash Ventilation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Flash Ventilation Protocol */}
        <div className="glass-panel rounded-2xl p-5 border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Clock className="w-4 h-4" />
            <span>Flash Ventilation Protocol</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Never ventilate at night or early morning when cold ground inversions trap high concentrations of toxic exhaust.
          </p>
          <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-xs text-slate-400">
            <strong className="text-cyan-300 block mb-1">The 15-Minute Rule:</strong>
            Between 13:30 - 15:00, open opposite windows to flush stale CO2, then immediately close and run HEPA on max for 20 minutes.
          </div>
        </div>

        {/* Wet-Mop vs Brooming Protocol */}
        <div className="glass-panel rounded-2xl p-5 border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Wind className="w-4 h-4" />
            <span>Wet-Mopping vs Brooming</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dry broom sweeping re-suspends up to 90% of settled PM2.5 and PM10 particles into your indoor breathing zone for 4 hours.
          </p>
          <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-xs text-slate-400">
            <strong className="text-amber-300 block mb-1">Electrostatic Microfiber:</strong>
            Use damp microfiber flat mops with plain water. Traps ultra-fine particulate permanently on the cloth surface.
          </div>
        </div>

        {/* Negative Pressure Exhaust Warning */}
        <div className="glass-panel rounded-2xl p-5 border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Exhaust Negative Pressure</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Running kitchen chimney or bathroom exhaust without incoming filtered air creates a vacuum (negative pressure) in the home.
          </p>
          <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5 text-xs text-slate-400">
            <strong className="text-rose-300 block mb-1">Infiltration Hazard:</strong>
            The vacuum sucks toxic outdoor smog through window crevices and door gaps. Keep bedroom sealed while cooking.
          </div>
        </div>

      </div>

    </div>
  );
};
