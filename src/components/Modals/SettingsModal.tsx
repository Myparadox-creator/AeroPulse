import React, { useState } from 'react';
import { 
  Sliders, 
  Database, 
  Sparkles, 
  CheckCircle2, 
  X, 
  Trash2, 
  Key, 
  Globe 
} from 'lucide-react';
import { supabaseManager } from '../../services/supabaseClient';
import { geminiService } from '../../services/geminiAiService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsUpdated: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onCredentialsUpdated
}) => {
  const currentCreds = supabaseManager.getCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(currentCreds.url);
  const [supabaseKey, setSupabaseKey] = useState(currentCreds.key);
  const [geminiKey, setGeminiKey] = useState(geminiService.getApiKey());
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (supabaseUrl && supabaseKey) {
      supabaseManager.setCredentials(supabaseUrl.trim(), supabaseKey.trim());
    } else {
      supabaseManager.clearCredentials();
    }

    geminiService.setApiKey(geminiKey.trim());

    setSaveSuccess(true);
    onCredentialsUpdated();
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1000);
  };

  const handleClear = () => {
    supabaseManager.clearCredentials();
    geminiService.setApiKey('');
    setSupabaseUrl('');
    setSupabaseKey('');
    setGeminiKey('');
    onCredentialsUpdated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-md animate-fade-in">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full border-white/15 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              System & API Configuration
            </h3>
            <p className="text-xs text-slate-400">
              Configure remote Supabase Postgres and Google Gemini GenAI credentials
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          
          {/* Supabase Group */}
          <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Database className="w-4 h-4" />
                <span>Supabase PostgreSQL Credentials</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                supabaseManager.hasRealBackend()
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 shadow-glow-emerald'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              }`}>
                {supabaseManager.hasRealBackend() ? 'Supabase Connected' : 'Local Demo Mode'}
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Project URL (e.g. https://xyz.supabase.co)
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  placeholder="https://your-project-id.supabase.co"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Anon / Public API Key
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Gemini AI Group */}
          <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-3">
            <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Google Gemini AI API Key (Optional)</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Gemini API Key
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full bg-obsidian-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Leave empty to use AeroPulse's built-in high-precision environmental heuristic engine.
              </p>
            </div>
          </div>

          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Configuration successfully saved to local persistent storage.</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset to Demo Mode</span>
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs tracking-wide shadow-glow-cyan transition-all cursor-pointer"
            >
              Save Credentials
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
