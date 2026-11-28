import React, { useState } from 'react';
import { 
  Database, 
  User, 
  Mail, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  LogOut, 
  ShieldCheck,
  ExternalLink,
  Globe 
} from 'lucide-react';
import { UserProfile } from '../../types';
import { supabaseService } from '../../services/supabaseService';
import { supabaseManager } from '../../services/supabaseClient';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onUserChanged: (user: UserProfile) => void;
  onSignOut?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChanged,
  onSignOut
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const hasRealDb = supabaseManager.hasRealBackend();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setIsLoading(true);
    setStatusMessage(null);

    try {
      if (isSignUp) {
        const res = await supabaseService.signUp(email, fullName || email.split('@')[0], password);
        if (res.success) {
          setStatusMessage({ type: 'success', text: res.message });
          onUserChanged(res.user);
          setTimeout(() => onClose(), 1200);
        } else {
          setStatusMessage({ type: 'error', text: res.message });
        }
      } else {
        const res = await supabaseService.signIn(email, password);
        if (res.success) {
          setStatusMessage({ type: 'success', text: res.message });
          onUserChanged(res.user);
          setTimeout(() => onClose(), 1200);
        } else {
          setStatusMessage({ type: 'error', text: res.message });
        }
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Authentication error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabaseService.signOut();
    if (onSignOut) {
      onSignOut();
    } else {
      onUserChanged(supabaseService.getUserProfile());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-md animate-fade-in">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 max-w-md w-full border-white/15 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-glow-cyan">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Supabase Authentication
            </h3>
            <div className="flex items-center gap-1.5 text-xs">
              <span className={`w-2 h-2 rounded-full ${hasRealDb ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className="text-slate-400 font-mono">
                {hasRealDb ? 'Connected to Remote Supabase' : 'Local Demo Session Active'}
              </span>
            </div>
          </div>
        </div>

        {/* If user is signed in */}
        {currentUser && !currentUser.isDemoUser ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-obsidian-900 border border-white/10 space-y-2">
              <div className="text-xs font-mono text-slate-400">ACTIVE PROFILE</div>
              <div className="text-sm font-bold text-white">{currentUser.fullName}</div>
              <div className="text-xs text-cyan-400 font-mono">{currentUser.email}</div>
              <div className="text-[11px] text-slate-400 pt-1 border-t border-white/5">
                Location: {currentUser.location.name}
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800 text-rose-300 font-semibold text-xs transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Current Session</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={async () => {
                const res = await supabaseService.signInWithOAuth('google');
                if (res.success) {
                  onUserChanged(res.user);
                  onClose();
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl glass-card-subtle hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-all cursor-pointer"
            >
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Sign in with Google (PKCE OAuth)</span>
            </button>

            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-white/10 w-full" />
              <span className="bg-obsidian-900 px-2 text-[10px] font-mono text-slate-500 uppercase">
                OR EMAIL & PASSWORD
              </span>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Arjun Verma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="citizen@aeropulse.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-obsidian-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {statusMessage && (
              <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                statusMessage.type === 'success' 
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800' 
                  : 'bg-rose-950/60 text-rose-300 border border-rose-800'
              }`}>
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs tracking-wide shadow-glow-cyan transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Authenticating...' : isSignUp ? 'Create Supabase Account' : 'Sign In with Supabase'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              >
                {isSignUp ? 'Already registered? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </form>
        </div>
      )}

        <div className="mt-5 pt-4 border-t border-white/10 text-[11px] text-slate-400 leading-relaxed">
          <span>Row Level Security (RLS) is active. To configure your live remote Supabase credentials, open the <strong>Settings</strong> dialog.</span>
        </div>
      </div>
    </div>
  );
};
