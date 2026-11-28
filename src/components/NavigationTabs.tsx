import React from 'react';
import { Activity, Sparkles, Home, Leaf, Users } from 'lucide-react';

export type ActiveTab = 'command_center' | 'ai_routines' | 'iaq_lab' | 'impact_engine' | 'community_watch';

interface NavigationTabsProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({ activeTab, onChangeTab }) => {
  const tabs = [
    {
      id: 'command_center' as ActiveTab,
      label: 'Command Center',
      sub: 'Live AQI & Inversion Radar',
      icon: Activity
    },
    {
      id: 'ai_routines' as ActiveTab,
      label: 'AI Daily Routine',
      sub: 'Low-Emission Day Schedule',
      icon: Sparkles
    },
    {
      id: 'iaq_lab' as ActiveTab,
      label: 'Indoor Air Lab',
      sub: 'Corsi-Rosenthal & Hacks',
      icon: Home
    },
    {
      id: 'impact_engine' as ActiveTab,
      label: 'Impact & Choices',
      sub: 'Quantified CO2 & Lung Savings',
      icon: Leaf
    },
    {
      id: 'community_watch' as ActiveTab,
      label: 'Community Watch',
      sub: 'Citizen Reports & Clean Oases',
      icon: Users
    }
  ];

  return (
    <nav className="border-b border-white/10 bg-obsidian-900/60 sticky top-18 z-30 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div className="text-left">
                  <div className="leading-tight font-semibold">{tab.label}</div>
                  <div className="text-[10px] text-slate-500 hidden md:block">{tab.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
