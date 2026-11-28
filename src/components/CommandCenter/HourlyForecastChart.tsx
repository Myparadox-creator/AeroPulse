import React, { useState } from 'react';
import { HourlyForecastItem } from '../../types';
import { Clock, Sun, Droplets, Wind, Sparkles } from 'lucide-react';

interface HourlyForecastChartProps {
  forecast: HourlyForecastItem[];
}

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({ forecast }) => {
  const [activeHover, setActiveHover] = useState<HourlyForecastItem | null>(null);

  if (!forecast || forecast.length === 0) return null;

  const maxAqi = Math.max(...forecast.map(f => f.aqi), 150);
  const goldenWindow = forecast.find(f => f.isSafeVentilationWindow);

  return (
    <div className="glass-panel rounded-3xl p-6 border-white/10 shadow-2xl relative overflow-hidden">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            24-Hour Predictive Smog Simulation
          </div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Diurnal Inversion & Particulate Forecast
          </h3>
        </div>

        {goldenWindow && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs shadow-glow-cyan">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong className="text-white">Golden Safe-Air Window:</strong> 13:00 - 15:00
            </span>
          </div>
        )}
      </div>

      {/* SVG Diurnal Bar Graph */}
      <div className="relative pt-6 pb-2">
        <div className="h-44 flex items-end gap-1 sm:gap-2">
          {forecast.slice(0, 24).map((slot, idx) => {
            const heightPercent = Math.min(100, Math.max(12, (slot.aqi / maxAqi) * 100));
            const isGolden = slot.isSafeVentilationWindow;
            const barColor = slot.aqi > 300 
              ? 'bg-gradient-to-t from-purple-900 to-rose-600'
              : slot.aqi > 200
              ? 'bg-gradient-to-t from-rose-900 to-rose-500'
              : slot.aqi > 100
              ? 'bg-gradient-to-t from-amber-900 to-amber-500'
              : 'bg-gradient-to-t from-emerald-900 to-emerald-500';

            return (
              <div
                key={idx}
                onMouseEnter={() => setActiveHover(slot)}
                onMouseLeave={() => setActiveHover(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
              >
                {/* Bar */}
                <div
                  className={`w-full rounded-t-md transition-all duration-300 relative ${
                    isGolden 
                      ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-obsidian-950 bg-gradient-to-t from-cyan-900 to-cyan-400'
                      : barColor
                  } group-hover:brightness-125`}
                  style={{ height: `${heightPercent}%` }}
                >
                  {isGolden && (
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 p-0.5 rounded-full bg-cyan-400 text-obsidian-950">
                      <Sun className="w-3 h-3 animate-spin" />
                    </span>
                  )}
                </div>

                {/* Hour Label */}
                <span className="text-[10px] font-mono text-slate-500 group-hover:text-cyan-300 mt-2 block transition-colors">
                  {slot.hour % 3 === 0 ? `${slot.hour}h` : ''}
                </span>
              </div>
            );
          })}
        </div>

        {/* Hover Tooltip Overlay */}
        {activeHover && (
          <div className="absolute top-0 right-4 p-3 rounded-xl glass-panel border border-cyan-500/40 text-xs shadow-2xl z-20 pointer-events-none animate-fade-in">
            <div className="flex items-center justify-between gap-4 font-mono font-bold text-cyan-300 mb-1">
              <span>Time: {activeHover.time}</span>
              <span>AQI: {activeHover.aqi}</span>
            </div>
            <div className="space-y-0.5 text-slate-300 text-[11px]">
              <div>PM2.5: <strong className="text-white">{activeHover.pm25} ug/m3</strong></div>
              <div className="flex items-center gap-3 text-slate-400">
                <span>Temp: {activeHover.temperature}°C</span>
                <span>Humidity: {activeHover.humidity}%</span>
              </div>
              {activeHover.isSafeVentilationWindow && (
                <div className="text-cyan-400 font-semibold pt-1">
                  Optimal 15-minute flash-ventilation window
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legend & Advice */}
      <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400" />
            Golden Flash Ventilation
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" />
            Severe Inversion Compression
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-500">
          HOURLY REANALYSIS MODEL
        </span>
      </div>
    </div>
  );
};
