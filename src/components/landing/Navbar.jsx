import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { LogIn, LogOut } from 'lucide-react';

export default function Navbar({ onNavigate, currentView }) {
  const { user, logout } = useAuth();

  const isLightTheme = ['leaderboard', 'rewards', 'dashboard', 'branch-dashboard'].includes(currentView);

  return (
    <nav className={`fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-5xl z-50 backdrop-blur-xl rounded-full px-6 py-2.5 transition-all duration-300 ${
      isLightTheme 
        ? 'bg-white/70 border border-zinc-200 shadow-[0_8px_32px_rgba(0,0,0,0.06)]' 
        : 'bg-slate-950/40 border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
    }`}>
      <div className="flex items-center justify-between">
        {/* Logo: Orange Dot + CARVERSE XP */}
        <div className="flex items-center gap-1.5 cursor-pointer font-body" onClick={() => onNavigate('landing')}>
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className={`text-xs font-black tracking-wider ${isLightTheme ? 'text-zinc-900' : 'text-white'}`}>
            CARVERSE <span className="text-primary font-black">XP</span>
          </span>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => onNavigate('landing')}
            className={`text-xs font-semibold tracking-wide transition-colors hover:text-primary ${
              currentView === 'landing' 
                ? 'text-primary' 
                : (isLightTheme ? 'text-zinc-600' : 'text-zinc-300')
            }`}
          >
            Home
          </button>
          
          <button 
            onClick={() => onNavigate('garage')}
            className={`text-xs font-semibold tracking-wide transition-colors hover:text-primary ${
              currentView === 'garage' 
                ? 'text-primary' 
                : (isLightTheme ? 'text-zinc-600' : 'text-zinc-300')
            }`}
          >
            Garage
          </button>

          <button 
            onClick={() => onNavigate('leaderboard')}
            className={`text-xs font-semibold tracking-wide transition-colors hover:text-primary ${
              currentView === 'leaderboard' 
                ? 'text-primary' 
                : (isLightTheme ? 'text-zinc-600' : 'text-zinc-300')
            }`}
          >
            Leaderboard
          </button>

          <button 
            onClick={() => onNavigate('rewards')}
            className={`text-xs font-semibold tracking-wide transition-colors hover:text-primary ${
              currentView === 'rewards' 
                ? 'text-primary' 
                : (isLightTheme ? 'text-zinc-600' : 'text-zinc-300')
            }`}
          >
            Rewards
          </button>

          <button 
            onClick={() => onNavigate('trust-lookup')}
            className={`text-xs font-semibold tracking-wide transition-colors hover:text-primary ${
              currentView === 'trust-lookup' 
                ? 'text-primary' 
                : (isLightTheme ? 'text-zinc-600' : 'text-zinc-300')
            }`}
          >
            Trust Lookup
          </button>
        </div>

        {/* Right actions: Orange Dashboard and Icon */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button 
                onClick={() => onNavigate(user.role === 'branch' ? 'branch-dashboard' : 'dashboard')}
                className="px-4 py-1.5 rounded-full bg-primary hover:bg-primary/95 text-white text-[11px] font-bold transition-transform active:scale-95 duration-100 shadow-lg shadow-primary/20"
              >
                Dashboard
              </button>
              <button 
                onClick={logout}
                className={`p-1.5 rounded-full border transition-colors ${
                  isLightTheme 
                    ? 'border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:text-zinc-900' 
                    : 'border-white/10 hover:border-white/20 text-zinc-400 hover:text-white'
                }`}
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => onNavigate('login')}
                className="px-4 py-1.5 rounded-full bg-primary hover:bg-primary/95 text-white text-[11px] font-bold transition-transform active:scale-95 duration-100 shadow-lg shadow-primary/20"
              >
                Dashboard
              </button>
              <button 
                onClick={() => onNavigate('login')}
                className={`p-1.5 rounded-full border transition-colors ${
                  isLightTheme 
                    ? 'border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:text-zinc-900' 
                    : 'border-white/10 hover:border-white/20 text-zinc-400 hover:text-white'
                }`}
                title="Login"
              >
                <LogIn className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
