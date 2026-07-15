import React, { useState } from 'react';
import AuthLayout from '@/components/AuthLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';

export default function ResetPassword({ onNavigate }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1500);
  };

  if (success) {
    return (
      <AuthLayout title="Password Reset Complete">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-slate-300 text-sm">
            Your password has been successfully reset. You can now log in with your new password.
          </p>
          <Button 
            onClick={() => onNavigate('login')} 
            className="w-full py-6 rounded-full bg-primary hover:bg-primary/95 text-white font-bold"
          >
            Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset Password" subtitle="Choose a new secure password for your account">
      {error && (
        <div className="p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="password" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">New Password</Label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-4 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="confirmPassword" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Confirm Password</Label>
          <input
            id="confirmPassword"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-4 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
          />
        </div>

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full py-6 rounded-full text-sm font-bold bg-primary hover:bg-primary/95 text-white flex items-center justify-center gap-2 transition-transform active:scale-[0.98] mt-6 shadow-lg shadow-primary/20"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Reset Password'
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
