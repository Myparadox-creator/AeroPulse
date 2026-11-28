import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Sliders, 
  Clock, 
  ArrowRight, 
  Leaf, 
  Bookmark, 
  Download, 
  Check, 
  UserCheck, 
  Baby, 
  Activity, 
  Heart, 
  Train 
} from 'lucide-react';
import { DailyRoutine, HouseholdProfile, AirQualityData, RoutineSlot } from '../../types';
import { geminiService } from '../../services/geminiAiService';
import { supabaseService } from '../../services/supabaseService';

interface RoutinePlannerProps {
  airQuality: AirQualityData;
  householdProfile: HouseholdProfile;
  locationName: string;
  onUpdateProfile: (profile: HouseholdProfile) => void;
  onActionAdopted: (slot: RoutineSlot) => void;
}

export const RoutinePlanner: React.FC<RoutinePlannerProps> = ({
  airQuality,
  householdProfile,
  locationName,
  onUpdateProfile,
  onActionAdopted
}) => {
  const [currentRoutine, setCurrentRoutine] = useState<DailyRoutine | null>(() => {
    const saved = supabaseService.getSavedRoutines();
    return saved.length > 0 ? saved[0] : null;
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [adoptedSlots, setAdoptedSlots] = useState<Record<string, boolean>>({});
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSavedSuccess(false);
    try {
      const routine = await geminiService.generateSmartRoutine(airQuality, householdProfile, locationName);
      setCurrentRoutine(routine);
      await supabaseService.saveRoutine(routine);
    } catch (err) {
      console.error('Failed to generate routine:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAdoptSlot = (slot: RoutineSlot) => {
    setAdoptedSlots(prev => ({ ...prev, [slot.id]: true }));
    onActionAdopted(slot);
  };

  const handleSaveRoutine = async () => {
    if (!currentRoutine) return;
    await supabaseService.saveRoutine(currentRoutine);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const toggleVulnerability = (key: keyof HouseholdProfile) => {
    const updated = { ...householdProfile, [key]: !householdProfile[key] };
    onUpdateProfile(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Generation Trigger */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border-white/10 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-800">
                GEMINI AI POWERED
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ADAPTIVE TIMELINE
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Low-Emission Daily Routine Planner
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Synthesizes current atmospheric mixing height, winter temperature inversion, and your household sensitivity to create a zero-compromise schedule: minimizing lung particle intake while cutting transit emissions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsConfigOpen(!isConfigOpen)}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl glass-card-subtle hover:bg-white/10 text-xs sm:text-sm font-semibold text-slate-200 border border-white/10 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Household Profile</span>
            </button>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-glow-cyan transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Synthesizing Smog Schedule...' : 'Generate Smart Routine'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Household Configuration Panel */}
        {isConfigOpen && (
          <div className="mt-6 pt-6 border-t border-white/10 animate-fade-in">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-3">
              Household Vulnerability & Commute Parameters
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <button
                onClick={() => toggleVulnerability('hasAsthmaRespiratory')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  householdProfile.hasAsthmaRespiratory
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                    : 'bg-obsidian-900 border-white/10 text-slate-400'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Asthma / Respiratory</span>
                  {householdProfile.hasAsthmaRespiratory && <Check className="w-3.5 h-3.5 text-rose-400" />}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">High bronchial reactivity</div>
              </button>

              <button
                onClick={() => toggleVulnerability('hasInfants')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  householdProfile.hasInfants
                    ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-200'
                    : 'bg-obsidian-900 border-white/10 text-slate-400'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Infants / Children</span>
                  {householdProfile.hasInfants && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Underdeveloped alveolar sacs</div>
              </button>

              <button
                onClick={() => toggleVulnerability('hasElderly')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  householdProfile.hasElderly
                    ? 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                    : 'bg-obsidian-900 border-white/10 text-slate-400'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Elderly Members</span>
                  {householdProfile.hasElderly && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Cardiovascular vulnerability</div>
              </button>

              <button
                onClick={() => toggleVulnerability('hasPets')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  householdProfile.hasPets
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                    : 'bg-obsidian-900 border-white/10 text-slate-400'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Domestic Pets</span>
                  {householdProfile.hasPets && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Ground-level breathing zone</div>
              </button>
            </div>

            {/* Commute Mode Select */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="font-semibold text-slate-200">Commute Baseline:</span>
              {(['metro_electric_rail', 'carpool_ev', 'bus_transit', 'solo_ice_car'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => onUpdateProfile({ ...householdProfile, commuteMode: mode })}
                  className={`px-3 py-1.5 rounded-lg border text-xs capitalize cursor-pointer transition-all ${
                    householdProfile.commuteMode === mode
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-obsidian-900 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {mode.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Routine Display */}
      {currentRoutine ? (
        <div className="space-y-4">
          
          {/* Summary Banner */}
          <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider font-mono">
                  Atmospheric Strategy Summary
                </div>
                <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                  {currentRoutine.summary}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <button
                onClick={handleSaveRoutine}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-panel hover:bg-white/10 text-xs font-semibold text-slate-300 hover:text-white border border-white/10 cursor-pointer"
                title="Save this routine into Supabase PostgreSQL"
              >
                <Bookmark className={`w-3.5 h-3.5 ${savedSuccess ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{savedSuccess ? 'Saved to Supabase!' : 'Save Routine'}</span>
              </button>
            </div>
          </div>

          {/* Timeline Slots */}
          <div className="space-y-4">
            {currentRoutine.slots.map((slot, index) => {
              const isAdopted = adoptedSlots[slot.id];
              const riskColor = 
                slot.exposureRisk === 'extreme' ? 'text-rose-400 border-rose-500/40 bg-rose-950/50' :
                slot.exposureRisk === 'high' ? 'text-amber-400 border-amber-500/40 bg-amber-950/50' :
                'text-emerald-400 border-emerald-500/40 bg-emerald-950/50';

              return (
                <div
                  key={slot.id || index}
                  className="glass-panel rounded-2xl p-5 border-white/10 hover:border-cyan-500/30 transition-all relative overflow-hidden"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Time & Activity */}
                    <div className="lg:w-1/4">
                      <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-bold mb-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{slot.timeRange}</span>
                      </div>
                      <h4 className="text-base font-bold text-white">
                        {slot.activity}
                      </h4>
                      <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold border ${riskColor}`}>
                        {slot.exposureRisk} Exposure Risk
                      </span>
                    </div>

                    {/* Low Emission Alternative & Indoor Action */}
                    <div className="lg:w-1/2 space-y-2">
                      <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5">
                        <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 mb-0.5">
                          <Leaf className="w-3.5 h-3.5" />
                          Low-Emission Transition:
                        </span>
                        <p className="text-xs text-slate-300">
                          {slot.lowEmissionAlternative}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-obsidian-900 border border-white/5">
                        <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5 mb-0.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Indoor Air Hack:
                        </span>
                        <p className="text-xs text-slate-300">
                          {slot.indoorProtectionAction}
                        </p>
                      </div>
                    </div>

                    {/* Quantified Impact & Adopt Button */}
                    <div className="lg:w-1/4 flex flex-col items-start lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                      <div className="text-left lg:text-right">
                        <div className="text-[10px] font-mono text-slate-500 uppercase">
                          Quantified Impact
                        </div>
                        <div className="text-xs font-bold text-emerald-300 mt-0.5">
                          {slot.directImpactMetric}
                        </div>
                      </div>

                      <button
                        onClick={() => handleAdoptSlot(slot)}
                        disabled={isAdopted}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isAdopted
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-cyan-950 hover:bg-cyan-900 text-cyan-200 border border-cyan-800 hover:border-cyan-500'
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${isAdopted ? 'text-emerald-400' : 'text-cyan-400'}`} />
                        <span>{isAdopted ? 'Choice Adopted & Logged' : 'Adopt & Log Impact'}</span>
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-12 text-center border-dashed border-white/15">
          <Sparkles className="w-10 h-10 text-cyan-400 mx-auto mb-3 animate-pulse" />
          <h3 className="text-lg font-bold text-white">
            No Routine Generated For Today
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-5">
            Click the button above to generate a customized, zero-smog timeline optimized for your family and local atmospheric conditions.
          </p>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs cursor-pointer"
          >
            Generate Today's Routine
          </button>
        </div>
      )}

    </div>
  );
};
