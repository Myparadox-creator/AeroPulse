import React from 'react';
import { AirQualityData } from '../../types';
import { RefreshCw, AlertTriangle, ShieldCheck, Info } from 'lucide-react';

interface AqiGaugeProps {
  airQuality: AirQualityData;
  onRefresh: () => void;
  isLoading: boolean;
}

export const AqiGauge: React.FC<AqiGaugeProps> = ({ airQuality, onRefresh, isLoading }) => {
  const { aqi, category, colorHex, healthAdvisory, retrievedAt, dominantPollutant } = airQuality;

  // Arc calculation for 240 degree gauge
  const minAqi = 0;
  const maxAqi = 500;
  const clampedAqi = Math.min(maxAqi, Math.max(minAqi, aqi));
  const percentage = clampedAqi / maxAqi;
  
  // 240 degree sweep from 150 deg to 390 deg
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius * (240 / 360);
  const strokeDashoffset = circumference - (circumference * percentage);

  return (
    <div className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between border-white/10 shadow-2xl">
      {/* Background radial glow */}
      <div 
        className="absolute -top-24 -left-24 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: colorHex }}
      />

      {/* Top Header */}
      <div className="flex items-center justify-between z-10 mb-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Real-Time Ambient Exposure Index
          </span>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Air Quality Index (AQI)
          </h2>
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card-subtle hover:bg-white/10 text-xs text-slate-300 hover:text-white transition-all cursor-pointer border border-white/10"
          title="Refresh Real-Time Open-Meteo Telemetry"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Updating...' : 'Sync Feed'}</span>
        </button>
      </div>

      {/* Main Gauge Visual */}
      <div className="flex flex-col items-center justify-center my-3 relative z-10">
        <div className="relative w-56 h-48 flex items-center justify-center">
          <svg className="w-56 h-56 -rotate-90 transform" viewBox="0 0 200 200">
            {/* Background Track Arc */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="transparent"
              stroke="#1e293b"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={0}
              strokeLinecap="round"
              className="opacity-70"
            />
            {/* Active Colored Arc */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="transparent"
              stroke={colorHex}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                filter: `drop-shadow(0 0 8px ${colorHex}88)`
              }}
            />
          </svg>

          {/* Center Value */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-2">
            <span 
              className="text-5xl font-black font-mono tracking-tight transition-colors duration-500"
              style={{ color: colorHex }}
            >
              {aqi}
            </span>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">
              US EPA SCALE
            </span>
            <div 
              className="mt-2 px-3 py-0.5 rounded-full text-xs font-bold tracking-wide border transition-all duration-500"
              style={{ 
                backgroundColor: `${colorHex}18`, 
                color: colorHex,
                borderColor: `${colorHex}44`
              }}
            >
              {category}
            </div>
          </div>
        </div>

        {/* Dominant Pollutant Badge */}
        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
          <span className="font-mono text-slate-500">PRIMARY DRIVER:</span>
          <span className="font-semibold text-slate-200 bg-obsidian-900 px-2 py-0.5 rounded border border-white/10">
            {dominantPollutant} Combustion Particulates
          </span>
        </div>
      </div>

      {/* Health Advisory Banner */}
      <div className="mt-4 p-3.5 rounded-2xl bg-obsidian-900/90 border border-white/10 relative z-10">
        <div className="flex items-start gap-2.5">
          {aqi > 150 ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <div className="text-xs font-semibold text-slate-200 mb-0.5">
              Targeted Health Advisory
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {healthAdvisory}
            </p>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>SOURCE: OPEN-METEO GLOBAL REANALYSIS</span>
          <span>UPDATED: {retrievedAt}</span>
        </div>
      </div>
    </div>
  );
};
