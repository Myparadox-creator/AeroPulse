import React, { useState, useEffect, useRef } from 'react';
import { 
  Wind, 
  Navigation, 
  Search, 
  MapPin, 
  Sparkles, 
  Sliders, 
  User, 
  Database, 
  CheckCircle2, 
  ChevronDown,
  Activity,
  AlertCircle,
  Compass,
  LogOut
} from 'lucide-react';
import { LocationInfo, AirQualityData, UserProfile } from '../types';
import { POPULAR_CITIES, searchLocations } from '../services/airQualityService';
import { supabaseManager } from '../services/supabaseClient';

interface HeaderProps {
  currentLocation: LocationInfo;
  onSelectLocation: (loc: LocationInfo) => void;
  airQuality: AirQualityData | null;
  userProfile: UserProfile;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onToggleCopilot: () => void;
  isCopilotOpen: boolean;
  onNavigateLanding?: () => void;
  onQuickSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  airQuality,
  userProfile,
  onOpenAuth,
  onOpenSettings,
  onToggleCopilot,
  isCopilotOpen,
  onNavigateLanding,
  onQuickSignOut
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationInfo[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const results = await searchLocations(searchQuery);
      setSearchResults(results);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        onSelectLocation({
          name: 'My Current Location (GPS)',
          country: 'Local Coordinates',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
        setIsDropdownOpen(false);
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err);
        alert('Could not acquire GPS position. Please select a city manually.');
      },
      { timeout: 8000 }
    );
  };

  const hasRealDb = supabaseManager.hasRealBackend();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 glass-panel bg-obsidian-950/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
        
        {/* Brand & Mission Badge */}
        <div 
          onClick={onNavigateLanding}
          className={`flex items-center gap-3 ${onNavigateLanding ? 'cursor-pointer group' : ''}`}
          title={onNavigateLanding ? 'Back to AeroPulse Landing Overview' : ''}
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 via-emerald-500/20 to-indigo-500/20 border border-cyan-500/40 shadow-glow-cyan group-hover:border-cyan-400 transition-colors">
            <Wind className="w-5 h-5 text-cyan-400 animate-pulse-subtle" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-300 bg-clip-text text-transparent group-hover:to-cyan-200 transition-all">
                AeroPulse
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-800">
                AI SENTINEL
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Winter Smog & Clean Air Community Shield
            </p>
          </div>
        </div>

        {/* Global Location Selector & GPS */}
        <div className="relative flex-1 max-w-md hidden md:block" ref={dropdownRef}>
          <div 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-obsidian-900 border border-white/10 hover:border-cyan-500/40 cursor-pointer transition-all text-sm group"
          >
            <div className="flex items-center gap-2 truncate">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="font-medium text-slate-200 truncate">
                {currentLocation.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 text-xs text-slate-400">
              <span>Change</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
            </div>
          </div>

          {/* Location Search Dropdown */}
          {isDropdownOpen && (
            <div className="absolute left-0 right-0 mt-2 p-3 glass-panel rounded-2xl shadow-2xl z-50 animate-fade-in border border-white/15">
              {/* Search input */}
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search any global city or district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full bg-obsidian-950 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/60"
                />
              </div>

              {/* GPS Button */}
              <button
                onClick={handleUseGps}
                disabled={isLocating}
                className="w-full mb-3 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800 text-xs font-medium text-cyan-300 transition-all cursor-pointer"
              >
                <Navigation className={`w-3.5 h-3.5 text-cyan-400 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Pinpointing Coordinates...' : 'Detect Exact Location (Browser GPS)'}</span>
              </button>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="mb-3">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                    Search Results
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {searchResults.map((loc, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          onSelectLocation(loc);
                          setIsDropdownOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-white/5 cursor-pointer text-xs text-slate-300 hover:text-white"
                      >
                        <span className="truncate">{loc.name}</span>
                        <span className="text-[10px] text-slate-500 ml-2">{loc.country}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hotspot Presets */}
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                  Winter Smog Hotspots
                </div>
                <div className="grid grid-cols-2 gap-1 max-h-48 overflow-y-auto">
                  {POPULAR_CITIES.map((city, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onSelectLocation(city);
                        setIsDropdownOpen(false);
                      }}
                      className={`text-left px-2 py-1.5 rounded text-xs truncate transition-all cursor-pointer ${
                        currentLocation.name === city.name
                          ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {city.name.split(' (')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live AQI Telemetry Pill */}
        {airQuality && (
          <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-obsidian-900 border border-white/10">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span 
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: airQuality.colorHex }}
                />
                <span 
                  className="relative inline-flex rounded-full h-2.5 w-2.5"
                  style={{ backgroundColor: airQuality.colorHex }}
                />
              </span>
              <span className="text-xs font-mono text-slate-400">AQI</span>
              <span 
                className="text-sm font-bold font-mono"
                style={{ color: airQuality.colorHex }}
              >
                {airQuality.aqi}
              </span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <span className="text-xs font-medium text-slate-300">
              {airQuality.category}
            </span>
          </div>
        )}

        {/* Right Action Icons & Controls */}
        <div className="flex items-center gap-2">
          
          {/* AI Copilot Trigger */}
          <button
            onClick={onToggleCopilot}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              isCopilotOpen 
                ? 'bg-gradient-to-r from-cyan-600 to-emerald-600 border-cyan-400 text-white shadow-glow-cyan'
                : 'glass-panel hover:bg-white/10 border-white/10 text-cyan-300 hover:border-cyan-500/40'
            }`}
            title="Open Aether AI Clean Air Copilot"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Aether AI</span>
          </button>

          {/* Overview Landing Link */}
          {onNavigateLanding && (
            <button
              onClick={onNavigateLanding}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-panel hover:bg-white/10 border-white/10 hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Return to Landing Page Overview"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>Overview</span>
            </button>
          )}

          {/* User Profile / Family Hub Trigger */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-panel hover:bg-white/10 border-white/10 hover:border-white/25 text-xs text-slate-200 transition-all cursor-pointer"
            title="User Profile & Family Hub"
          >
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline font-medium">
              {userProfile.isDemoUser ? 'Family Hub' : userProfile.fullName || 'Account'}
            </span>
          </button>

          {onQuickSignOut && (
            <button
              onClick={onQuickSignOut}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl glass-panel hover:bg-rose-950/40 border-white/10 hover:border-rose-500/40 text-xs font-semibold text-slate-400 hover:text-rose-300 transition-all cursor-pointer"
              title={userProfile.isDemoUser ? "Exit Demo & Return to Landing Page" : "Sign Out Current Session & Return to Overview"}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{userProfile.isDemoUser ? 'Exit Demo' : 'Sign Out'}</span>
            </button>
          )}

          {/* Settings Modal Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl glass-panel hover:bg-white/10 border-white/10 hover:border-white/25 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="System Settings & API Keys"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
