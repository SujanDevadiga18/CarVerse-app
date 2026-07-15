import React, { useState } from 'react';
import AuthLayout from '@/components/AuthLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';

export default function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1500);
  };

  if (success) {
    return (
      <AuthLayout title="Reset Email Sent">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-slate-300 text-sm">
            We have sent a password reset link to <strong>{email}</strong>. Please check your inbox and follow the instructions.
          </p>
          <Button 
            onClick={() => onNavigate('login')} 
            className="w-full py-6 rounded-full bg-primary hover:bg-primary/95 text-white font-bold"
          >
            Back to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your email to request a reset link">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Email Address</Label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. yourname@carverse.com"
            className="w-full px-4 py-4 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
          />
        </div>

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full py-6 rounded-full text-sm font-bold bg-primary hover:bg-primary/95 text-white flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-lg shadow-primary/20"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Send Reset Link'
          )}
        </Button>
      </form>

      <div className="mt-8 text-center text-xs text-slate-500">
        Remember your password?{' '}
        <button 
          onClick={() => onNavigate('login')} 
          className="text-primary font-bold hover:underline"
        >
          Sign in
        </button>
      </div>
    </AuthLayout>
  );
}
