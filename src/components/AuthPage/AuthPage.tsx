import React, { useState } from 'react';
import { 
  Wind, 
  ArrowLeft, 
  Lock, 
  Mail, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Compass,
  Key,
  Globe,
  Sparkles
} from 'lucide-react';
import { supabaseService } from '../../services/supabaseService';
import { UserProfile } from '../../types';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
  onBackToLanding: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  onLaunchDemo: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'signin',
  onBackToLanding,
  onAuthSuccess,
  onLaunchDemo
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(initialMode);
  const [useMagicLink, setUseMagicLink] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccessMsg(null);
    if (!email) return;

    setAuthLoading(true);
    try {
      if (useMagicLink) {
        const res = await supabaseService.signInWithMagicLink(email);
        if (res.success) {
          setAuthSuccessMsg(res.message);
        } else {
          setAuthError(res.message);
        }
      } else if (authMode === 'signup') {
        const res = await supabaseService.signUp(email, fullName || email.split('@')[0], password);
        if (res.success) {
          onAuthSuccess(res.user);
        } else {
          setAuthError(res.message);
        }
      } else {
        const res = await supabaseService.signIn(email, password);
        if (res.success) {
          onAuthSuccess(res.user);
        } else {
          setAuthError(res.message);
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: 'google' | 'apple' | 'github') => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await supabaseService.signInWithOAuth(provider);
      if (res.success) {
        onAuthSuccess(res.user);
      } else {
        setAuthError(res.message);
      }
    } catch (err: any) {
      setAuthError(err.message || `${provider} authentication failed`);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 flex flex-col justify-between relative selection:bg-cyan-500/20 selection:text-cyan-200 overflow-x-hidden">
      
      {/* Background Atmospheric Glows */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[180px] pointer-events-none" />

      {/* Top Header */}
      <header className="p-4 sm:p-6 max-w-7xl w-full mx-auto flex items-center justify-between z-10">
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl glass-panel hover:bg-white/10 border-white/10 hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Overview</span>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/40 shadow-glow-cyan">
            <Wind className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-300 bg-clip-text text-transparent">
            AeroPulse AI
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 z-10">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Mission & Security Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel border border-cyan-500/30 text-cyan-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>PKCE OAuth & RLS Hardened Hub</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.15]">
              Begin Your Family's <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">Clean Air Defense Protocol</span>.
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed">
              Authenticate to synchronize your household vulnerability profiles, save tailored low-emission routines, and broadcast verified citizen hotspot alerts to the community watch registry.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>PKCE Code Verifier protocol prevents interception of authorization codes</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Supabase Row-Level Security (RLS) guarantees complete tenant isolation</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Anti-Sybil 1-vote constraint & sliding-window rate limiters enforced</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onLaunchDemo}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              >
                Or explore immediately in Guest / Demo mode without signing up →
              </button>
            </div>
          </div>

          {/* Right Column: Glassmorphic Auth Form Card */}
          <div className="lg:col-span-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/15 shadow-2xl relative">
              
              {/* Tab Selector */}
              <div className="flex rounded-xl bg-obsidian-900 p-1 mb-5 border border-white/10">
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setUseMagicLink(false); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    authMode === 'signin' && !useMagicLink
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signup'); setUseMagicLink(false); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    authMode === 'signup' && !useMagicLink
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Register Family Hub
                </button>
                <button
                  type="button"
                  onClick={() => setUseMagicLink(true)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    useMagicLink
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-glow-emerald'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Magic Link
                </button>
              </div>

              {/* One-Click PKCE Social Single Sign-On */}
              <div className="space-y-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => handleOAuthSignIn('google')}
                  disabled={authLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl glass-card-subtle hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-all cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span>Continue with Google (PKCE OAuth)</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center my-4">
                <div className="border-t border-white/10 w-full" />
                <span className="bg-obsidian-900 px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest absolute">
                  OR CREDENTIALS
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {authMode === 'signup' && !useMagicLink && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Full Name / Family Contact
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Arjun Verma"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="citizen@aeropulse.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {!useMagicLink && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>{authSuccessMsg}</span>
                  </div>
                )}

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs tracking-wide shadow-glow-cyan transition-all cursor-pointer disabled:opacity-50"
                >
                  {authLoading 
                    ? 'Authenticating Session...' 
                    : useMagicLink
                    ? 'Dispatch Passwordless Link'
                    : authMode === 'signup' 
                    ? 'Register Family Hub & Enter' 
                    : 'Sign In & Launch Platform'}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  RLS ACTIVE
                </span>
                <button
                  onClick={onLaunchDemo}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                >
                  Skip to Demo →
                </button>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 sm:p-6 max-w-7xl w-full mx-auto text-center text-xs text-slate-500 border-t border-white/5 z-10">
        <span>AeroPulse AI — High-Precision Winter Smog Defense Platform</span>
      </footer>

    </div>
  );
};
