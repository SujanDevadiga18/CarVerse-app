import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { User, Building2, AlertCircle, ArrowLeft, Car } from 'lucide-react';

export default function Login({ onNavigate }) {
  const { loginEmployee, loginBranch } = useAuth();
  const [loginType, setLoginType] = useState('employee'); // 'employee', 'branch', or 'customer'
  const [identifier, setIdentifier] = useState(''); // username or branch code
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;

    setLoading(true);
    setError('');

    try {
      if (loginType === 'employee') {
        const username = identifier.trim().toLowerCase();
        await loginEmployee(username, password);
        onNavigate('dashboard');
      } else {
        const branchCode = identifier.trim().toUpperCase();
        await loginBranch(branchCode, password);
        onNavigate('branch-dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-body relative overflow-hidden">
      
      {/* Back to Home Button */}
      <button 
        onClick={() => onNavigate('landing')}
        className="absolute top-6 left-6 z-50 flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold transition-all shadow-sm cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      {/* LEFT HALF: The login form container */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-16 z-10 bg-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px] space-y-7 text-left"
        >
          {/* Header Section */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-[0.25em] text-zinc-400 uppercase block">
              WELCOME BACK
            </span>
            <h1 className="text-4xl font-black tracking-tight text-zinc-900 leading-none">
              Sign in to <span className="text-primary font-black">CarVerse</span>
            </h1>
          </div>

          {/* Toggle Selector */}
          <div className="flex bg-zinc-100 p-1 rounded-full border border-zinc-200/50 shadow-inner">
            <button
              type="button"
              onClick={() => {
                setLoginType('employee');
                setIdentifier('');
                setError('');
              }}
              className={`flex-grow flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                loginType === 'employee'
                  ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/60'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Employee
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginType('branch');
                setIdentifier('');
                setError('');
              }}
              className={`flex-grow flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                loginType === 'branch'
                  ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/60'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Branch
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginType('customer');
                onNavigate('customer-portal');
              }}
              className={`flex-grow flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                loginType === 'customer'
                  ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/60'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Customer
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                {loginType === 'employee' ? 'USERNAME' : 'BRANCH CODE'}
              </Label>
              <input
                id="identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={loginType === 'employee' ? 'e.g. priya.iyer' : 'e.g. YSH'}
                className="w-full px-5 py-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-primary focus:bg-white transition-all text-sm font-medium"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                  PASSWORD
                </Label>
                <button 
                  type="button" 
                  onClick={() => onNavigate('forgot-password')}
                  className="text-[10px] font-bold tracking-wider text-zinc-400 hover:text-zinc-700 transition-colors"
                >
                  FORGOT?
                </button>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-5 py-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-primary focus:bg-white transition-all text-sm font-medium"
              />
            </div>

            <motion.button 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit" 
              disabled={loading}
              className="w-full py-4 rounded-full text-xs font-bold bg-black text-white hover:bg-primary transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-black/10 hover:shadow-primary/20 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign in <span className="text-xs">&rarr;</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Demo Credentials Box */}
          <div className="p-5 rounded-2xl bg-orange-50/50 border border-orange-100/80 text-zinc-600 text-xs leading-relaxed space-y-1.5">
            <span className="text-[9px] font-bold tracking-widest text-primary uppercase block">
              DEMO CREDENTIALS
            </span>
            <p>
              Try <button onClick={() => setIdentifier('priya.iyer')} className="underline font-semibold text-zinc-800 hover:text-primary transition-colors">priya.iyer</button> or <button onClick={() => setIdentifier('arjun.pillai')} className="underline font-semibold text-zinc-800 hover:text-primary transition-colors">arjun.pillai</button> &bull; password: <span className="font-mono bg-white px-1.5 py-0.5 rounded text-[11px] border border-zinc-200 text-zinc-500">carverse123</span>
            </p>
          </div>

          {/* Register Link */}
          <div className="text-center text-xs text-zinc-400 pt-2">
            Not registered yet?{' '}
            <button 
              onClick={() => onNavigate('register')} 
              className="text-primary font-bold hover:underline"
            >
              Create account
            </button>
          </div>
        </motion.div>
      </div>

      {/* RIGHT HALF: Visual Showcase */}
      <div className="hidden lg:block lg:flex-1 relative bg-zinc-950 overflow-hidden">
        {/* Background Car Image */}
        <motion.div 
          initial={{ scale: 1.05, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.7)), url('/hero_car_bg.png')` 
          }}
        />
        
        {/* Neon Orange Accent Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30 pointer-events-none" />

        {/* Content Overlay */}
        <div className="absolute inset-0 flex flex-col justify-between p-16 text-left">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-black text-white/50 tracking-[0.25em] uppercase font-mono">
              CarVerse Fleet Console
            </span>
          </div>

          <div className="space-y-4 max-w-md">
            <h2 className="text-5xl font-black text-white leading-tight font-display">
              Track trust. <br />
              Claim rewards.
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed font-medium">
              Join advisors across all branches leveling up their floor performance and getting real outcomes.
            </p>
          </div>
        </div>
      </div>
      
    </div>
  );
}
