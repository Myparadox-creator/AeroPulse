import React, { useState } from 'react';
import { 
  Leaf, 
  TrendingUp, 
  ShieldCheck, 
  PlusCircle, 
  Award, 
  Activity, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  Train,
  Car,
  Flame,
  Zap,
  Heart
} from 'lucide-react';
import { ImpactLog } from '../../types';
import { supabaseService } from '../../services/supabaseService';

interface ImpactDashboardProps {
  impactLogs: ImpactLog[];
  onLogNewAction: (action: Omit<ImpactLog, 'id' | 'timestamp'>) => void;
}

export const ImpactDashboard: React.FC<ImpactDashboardProps> = ({ impactLogs, onLogNewAction }) => {
  const [selectedTransit, setSelectedTransit] = useState<'metro' | 'carpool' | 'solo_car'>('metro');
  const [selectedCooking, setSelectedCooking] = useState<'induction' | 'gas_vented' | 'gas_unvented'>('induction');
  const [selectedCardio, setSelectedCardio] = useState<'indoor_hepa' | 'outdoor_smog'>('indoor_hepa');
  
  const [customActionTitle, setCustomActionTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<ImpactLog['category']>('transit');
  const [isLogging, setIsLogging] = useState(false);

  // Calculate totals
  const totalCo2 = impactLogs.reduce((acc, log) => acc + log.co2SavedKg, 0);
  const totalPm25 = impactLogs.reduce((acc, log) => acc + log.pm25AvoidedUg, 0);
  const totalCleanHours = impactLogs.length * 4;

  const handleQuickLog = (title: string, category: ImpactLog['category'], co2: number, pm25: number) => {
    onLogNewAction({
      actionType: category,
      title,
      category,
      co2SavedKg: co2,
      pm25AvoidedUg: pm25
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customActionTitle.trim()) return;

    const co2 = customCategory === 'transit' ? 3.5 : customCategory === 'energy' ? 1.8 : 0.8;
    const pm25 = customCategory === 'indoor_air' ? 2400 : 1200;

    onLogNewAction({
      actionType: customCategory,
      title: customActionTitle.trim(),
      category: customCategory,
      co2SavedKg: co2,
      pm25AvoidedUg: pm25
    });

    setCustomActionTitle('');
    setIsLogging(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border-white/10 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800">
            DIRECT IMPACT & QUANTIFIED TELEMETRY
          </span>
          <span className="text-xs text-slate-400 font-mono">
            SUPABASE POSTGRES LOGS
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Sustainable Choices & Lung Exposure Reductions
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
          Every sustainable switch you make carries dual benefits: directly eliminating urban combustion emissions that poison your community's air, while physically sparing your family's lungs from toxic alveolar particulate deposition.
        </p>
      </div>

      {/* Cumulative Telemetry Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="glass-panel rounded-2xl p-5 border-emerald-500/20 relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase font-semibold">Total CO₂e Mitigated</span>
            <Leaf className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black font-mono text-emerald-300">
            {totalCo2.toFixed(1)} <span className="text-sm font-normal text-slate-400">kg CO₂e</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Equivalent to {Math.round(totalCo2 * 2.4)} km of car travel prevented</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-cyan-500/20 relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase font-semibold">PM2.5 Lung Deposition Avoided</span>
            <Heart className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black font-mono text-cyan-300">
            {totalPm25.toLocaleString()} <span className="text-sm font-normal text-slate-400">µg</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Direct alveolar bloodstream penetration avoided</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border-blue-500/20 relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase font-semibold">Sanctuary Clean Air Hours</span>
            <Award className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-black font-mono text-blue-300">
            {totalCleanHours} <span className="text-sm font-normal text-slate-400">hours</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Sub-15 µg/m³ indoor breathing environment</span>
          </div>
        </div>

      </div>

      {/* Interactive Lifestyle Trade-off Simulator */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border-white/10 shadow-xl space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            Interactive Lifestyle Trade-Off & Consequence Matrix
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Compare everyday choices to understand their direct mathematical impact on both community emissions and personal exposure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Choice 1: Transit */}
          <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                1. Daily Urban Transit
              </span>
              <div className="space-y-1.5 mb-3">
                <button
                  onClick={() => setSelectedTransit('metro')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedTransit === 'metro'
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Train className="w-4 h-4 text-emerald-400" />
                    Metro Rail Transit
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400">ZERO SMOG</span>
                </button>

                <button
                  onClick={() => setSelectedTransit('carpool')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedTransit === 'carpool'
                      ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-amber-400" />
                    3-Person Carpool
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-400">-66% EMISSIONS</span>
                </button>

                <button
                  onClick={() => setSelectedTransit('solo_car')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedTransit === 'solo_car'
                      ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-rose-400" />
                    Solo Gas Car (Idling)
                  </span>
                  <span className="text-[10px] font-mono font-bold text-rose-400">HIGH HAZARD</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 text-xs text-slate-300">
              {selectedTransit === 'metro' && (
                <div className="text-emerald-300 font-medium">
                  Prevents 4.8 kg CO₂ emissions and avoids 1,450 µg in-cabin toxic soot inhalation.
                </div>
              )}
              {selectedTransit === 'carpool' && (
                <div className="text-amber-300 font-medium">
                  Cuts 3.2 kg CO₂ compared to solo driving; reduces intersection congestion.
                </div>
              )}
              {selectedTransit === 'solo_car' && (
                <div className="text-rose-300 font-medium">
                  Generates 5.4 kg CO₂ + releases 45g PM2.5 directly into pedestrian sidewalk air.
                </div>
              )}
              <button
                onClick={() => handleQuickLog('Took Metro Rail instead of Solo Car', 'transit', 4.8, 1450)}
                className="mt-3 w-full py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[11px] cursor-pointer transition-all"
              >
                Log Metro Trip (+4.8 kg CO₂)
              </button>
            </div>
          </div>

          {/* Choice 2: Cooking Fuel */}
          <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                2. Cooking Energy Source
              </span>
              <div className="space-y-1.5 mb-3">
                <button
                  onClick={() => setSelectedCooking('induction')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedCooking === 'induction'
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    Electric Induction Cooker
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400">NO NO₂</span>
                </button>

                <button
                  onClick={() => setSelectedCooking('gas_vented')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedCooking === 'gas_vented'
                      ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400" />
                    Piped Gas + Range Hood
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-400">MODERATE</span>
                </button>

                <button
                  onClick={() => setSelectedCooking('gas_unvented')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedCooking === 'gas_unvented'
                      ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-rose-400" />
                    Unvented Gas Burner
                  </span>
                  <span className="text-[10px] font-mono font-bold text-rose-400">HIGH NO₂</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 text-xs text-slate-300">
              {selectedCooking === 'induction' && (
                <div className="text-emerald-300 font-medium">
                  Zero flame byproducts. Prevents indoor NO₂ from spiking over 400 µg/m³ in the kitchen.
                </div>
              )}
              {selectedCooking === 'gas_vented' && (
                <div className="text-amber-300 font-medium">
                  Range hood expels combustion gases outside, but contributes to local ambient smog.
                </div>
              )}
              {selectedCooking === 'gas_unvented' && (
                <div className="text-rose-300 font-medium">
                  Indoor NO₂ and formaldehyde exceed WHO thresholds by 300%; triggers child asthma.
                </div>
              )}
              <button
                onClick={() => handleQuickLog('Prepared Meals on Electric Induction Cooktop', 'energy', 1.2, 950)}
                className="mt-3 w-full py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[11px] cursor-pointer transition-all"
              >
                Log Induction Cooking (+1.2 kg CO₂)
              </button>
            </div>
          </div>

          {/* Choice 3: Workout Safety */}
          <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                3. Physical Exercise Modality
              </span>
              <div className="space-y-1.5 mb-3">
                <button
                  onClick={() => setSelectedCardio('indoor_hepa')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedCardio === 'indoor_hepa'
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-emerald-400" />
                    Indoor Filtered Cardio Room
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400">SAFE AIR</span>
                </button>

                <button
                  onClick={() => setSelectedCardio('outdoor_smog')}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                    selectedCardio === 'outdoor_smog'
                      ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                      : 'bg-obsidian-950 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-400" />
                    Outdoor Morning Run in Smog
                  </span>
                  <span className="text-[10px] font-mono font-bold text-rose-400">10x INTAKE</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 text-xs text-slate-300">
              {selectedCardio === 'indoor_hepa' ? (
                <div className="text-emerald-300 font-medium">
                  Vigorous exercise increases lung minute volume 6-fold. Indoor HEPA ensures clean oxygenation.
                </div>
              ) : (
                <div className="text-rose-300 font-medium">
                  Heavy breathing at 250 AQI deposits 4,200 µg of toxic black carbon deep into capillaries.
                </div>
              )}
              <button
                onClick={() => handleQuickLog('Shifted Workout to Indoor HEPA Sanctuary', 'indoor_air', 0.6, 3800)}
                className="mt-3 w-full py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[11px] cursor-pointer transition-all"
              >
                Log Indoor Cardio (+3,800 µg avoided)
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Action Log History */}
      <div className="glass-panel rounded-3xl p-6 border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">
              Personal Sustainable Action History
            </h3>
            <p className="text-xs text-slate-400">
              Synced directly with Supabase Postgres <code className="text-cyan-400 font-mono">impact_logs</code> table
            </p>
          </div>
          <button
            onClick={() => setIsLogging(!isLogging)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-300 hover:bg-cyan-900 text-xs font-semibold cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Custom Action Log</span>
          </button>
        </div>

        {/* Custom Log Drawer */}
        {isLogging && (
          <form onSubmit={handleCustomSubmit} className="mb-4 p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3 animate-fade-in">
            <div className="text-xs font-bold text-slate-200">
              Record a Sustainable Choice
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="What action did you take? (e.g. Wore N95, Carpooled)"
                value={customActionTitle}
                onChange={(e) => setCustomActionTitle(e.target.value)}
                required
                className="sm:col-span-2 bg-obsidian-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ImpactLog['category'])}
                className="bg-obsidian-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="transit">Transit & Mobility</option>
                <option value="indoor_air">Indoor Air Filtration</option>
                <option value="energy">Clean Energy & Cooking</option>
                <option value="advocacy">Community Action</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsLogging(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                Commit to Supabase
              </button>
            </div>
          </form>
        )}

        {/* Log Entries */}
        <div className="space-y-2.5">
          {impactLogs.map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded-xl bg-obsidian-900/80 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-slate-200">
                    {log.title}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {log.timestamp} • Category: {log.category.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <span className="font-mono text-emerald-400 font-bold">
                  +{log.co2SavedKg} kg CO₂
                </span>
                <span className="font-mono text-cyan-400 font-bold">
                  +{log.pm25AvoidedUg.toLocaleString()} µg spared
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
