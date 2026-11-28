import React from 'react';
import { ThermalInversionStatus } from '../../types';
import { AlertOctagon, Layers, Wind, ShieldAlert, ArrowDown, HelpCircle } from 'lucide-react';

interface InversionAlertProps {
  inversion: ThermalInversionStatus;
}

export const InversionAlert: React.FC<InversionAlertProps> = ({ inversion }) => {
  const { isInversionActive, severity, boundaryLayerHeightMeters, groundTemperatureC, explanation, inversionStrength } = inversion;

  return (
    <div className={`rounded-3xl p-6 border transition-all relative overflow-hidden shadow-2xl ${
      severity === 'severe'
        ? 'bg-gradient-to-br from-rose-950/40 via-obsidian-900 to-obsidian-950 border-rose-500/40 glow-border-rose'
        : severity === 'moderate'
        ? 'bg-gradient-to-br from-amber-950/30 via-obsidian-900 to-obsidian-950 border-amber-500/40 glow-border-amber'
        : 'glass-panel border-white/10'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${
            isInversionActive ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
          }`}>
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Winter Meteorological Physics
            </div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Thermal Inversion Radar
            </h3>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold uppercase tracking-wider border ${
          isInversionActive
            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
        }`}>
          {isInversionActive ? `${severity.toUpperCase()} INVERSION ACTIVE` : 'DISPERSION NORMAL'}
        </span>
      </div>

      {/* Physics Visualization Diagram */}
      <div className="my-4 p-4 rounded-2xl bg-obsidian-950/80 border border-white/10">
        <div className="text-xs font-medium text-slate-300 mb-2 flex items-center justify-between">
          <span>Atmospheric Boundary Layer Profile</span>
          <span className="font-mono text-[11px] text-cyan-400">
            Cap Height: {boundaryLayerHeightMeters}m
          </span>
        </div>

        {/* Layer Representation */}
        <div className="space-y-1.5 font-mono text-[11px]">
          {/* Warm Air Lid */}
          <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/30 flex items-center justify-between text-amber-300">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Warm Inversion Lid Aloft (Prevents Updrafts)
            </span>
            <span>~18.5°C</span>
          </div>

          {/* Compressed Smog Trap Zone */}
          <div className="p-3 rounded-lg bg-gradient-to-r from-rose-950/80 via-purple-950/80 to-rose-950/80 border border-rose-500/40 flex items-center justify-between text-rose-200">
            <div className="flex items-center gap-2">
              <ArrowDown className="w-4 h-4 text-rose-400 animate-bounce" />
              <div>
                <div className="font-bold">Toxic Particulate Trap Zone (0 – {boundaryLayerHeightMeters}m)</div>
                <div className="text-[10px] text-slate-400 font-sans">
                  Vehicle exhaust, industrial emissions & dust locked near ground
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-rose-400">HIGH HAZARD</span>
          </div>

          {/* Cold Earth Surface */}
          <div className="p-2 rounded-lg bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between text-cyan-300">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Cold Earth Surface (Radiative Night Cooling)
            </span>
            <span>{groundTemperatureC}°C</span>
          </div>
        </div>
      </div>

      {/* Scientific Explanation & Protection */}
      <p className="text-xs text-slate-300 leading-relaxed">
        {explanation}
      </p>

      {/* Tactical Takeaway */}
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5 text-cyan-300 font-medium">
          <ShieldAlert className="w-3.5 h-3.5" />
          Rule: Never ventilate between 05:00 – 10:00 AM during winter inversion
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          Trapping: {inversionStrength}
        </span>
      </div>
    </div>
  );
};
