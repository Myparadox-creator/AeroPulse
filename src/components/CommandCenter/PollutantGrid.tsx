import React, { useState } from 'react';
import { PollutantMap, PollutantDetail } from '../../types';
import { ShieldCheck, AlertTriangle, AlertCircle, Info, ChevronRight, X } from 'lucide-react';

interface PollutantGridProps {
  pollutants: PollutantMap;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ pollutants }) => {
  const [selectedPollutant, setSelectedPollutant] = useState<{
    key: string;
    name: string;
    detail: PollutantDetail;
  } | null>(null);

  const pollutantList: Array<{ key: string; name: string; chemical: string; detail: PollutantDetail }> = [
    { key: 'pm25', name: 'Fine Particles', chemical: 'PM2.5', detail: pollutants.pm25 },
    { key: 'pm10', name: 'Coarse Dust', chemical: 'PM10', detail: pollutants.pm10 },
    { key: 'no2', name: 'Nitrogen Dioxide', chemical: 'NO₂', detail: pollutants.no2 },
    { key: 'o3', name: 'Surface Ozone', chemical: 'O₃', detail: pollutants.o3 },
    { key: 'so2', name: 'Sulfur Dioxide', chemical: 'SO₂', detail: pollutants.so2 },
    { key: 'co', name: 'Carbon Monoxide', chemical: 'CO', detail: pollutants.co },
  ];

  const getStatusBadge = (status: PollutantDetail['status']) => {
    switch (status) {
      case 'safe':
        return { label: 'Within WHO Safe Limit', bg: 'bg-emerald-950 text-emerald-300 border-emerald-800', bar: 'bg-emerald-500' };
      case 'moderate':
        return { label: 'Elevated (Moderate)', bg: 'bg-amber-950 text-amber-300 border-amber-800', bar: 'bg-amber-500' };
      case 'unhealthy':
        return { label: 'Unhealthy Concentration', bg: 'bg-rose-950 text-rose-300 border-rose-800', bar: 'bg-rose-500' };
      case 'hazardous':
        return { label: 'Hazardous Breach', bg: 'bg-purple-950 text-purple-300 border-purple-800', bar: 'bg-purple-500' };
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-100">
            Speciated Atmospheric Pollutant Matrix
          </h3>
          <p className="text-xs text-slate-400">
            Real-time concentration ratios evaluated against World Health Organization (WHO) 24-hour guidelines
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 hidden sm:inline">
          CLICK CARD FOR CLINICAL RATIONALE
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {pollutantList.map(({ key, name, chemical, detail }) => {
          const badge = getStatusBadge(detail.status);
          const ratioPercent = Math.min(100, Math.round((detail.value / (detail.whoLimit * 3)) * 100));

          return (
            <div
              key={key}
              onClick={() => setSelectedPollutant({ key, name, detail })}
              className="glass-panel glass-panel-hover rounded-2xl p-4 cursor-pointer relative overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-300 group-hover:text-cyan-300 transition-colors">
                      {name}
                    </span>
                    <span className="ml-1.5 font-mono text-xs font-bold text-cyan-400">
                      {chemical}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badge.bg}`}>
                    {detail.ratioToWho}x WHO Limit
                  </span>
                </div>

                {/* Primary Metric */}
                <div className="flex items-baseline gap-1.5 my-2">
                  <span className="text-3xl font-black font-mono text-slate-100 group-hover:text-cyan-200 transition-colors">
                    {detail.value}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {detail.unit}
                  </span>
                </div>

                {/* Ratio Bar */}
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden my-2.5">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${badge.bar}`}
                    style={{ width: `${Math.max(8, ratioPercent)}%` }}
                  />
                </div>
              </div>

              {/* Bottom detail snippet */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                <span className="truncate pr-2">
                  WHO Safe: {detail.whoLimit} {detail.unit}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-over / Modal for detailed clinical explanation */}
      {selectedPollutant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/80 backdrop-blur-md animate-fade-in">
          <div className="glass-panel rounded-3xl p-6 max-w-lg w-full border-cyan-500/30 shadow-2xl relative">
            <button
              onClick={() => setSelectedPollutant(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono font-bold text-lg">
                {selectedPollutant.key.toUpperCase()}
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-100">
                  {selectedPollutant.name}
                </h4>
                <div className="text-xs text-cyan-400 font-mono">
                  Current Level: {selectedPollutant.detail.value} {selectedPollutant.detail.unit} ({selectedPollutant.detail.ratioToWho}x WHO Limit)
                </div>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-obsidian-900 border border-white/10">
                <div className="font-semibold text-slate-200 mb-1">
                  Physiological & Clinical Mechanism:
                </div>
                <p className="leading-relaxed text-slate-400">
                  {selectedPollutant.detail.riskDescription}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-800/40 text-cyan-200">
                <div className="font-semibold mb-1">Recommended Physical Mitigation:</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  <li>Use certified MERV 13 or H13 HEPA continuous filtration indoors.</li>
                  <li>Avoid open-flame gas burners; employ induction cookware to curb combustion emissions.</li>
                  <li>Ensure airtight window and door seals during nocturnal temperature inversions.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setSelectedPollutant(null)}
              className="w-full mt-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs tracking-wide transition-all cursor-pointer"
            >
              Close Technical Dossier
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
