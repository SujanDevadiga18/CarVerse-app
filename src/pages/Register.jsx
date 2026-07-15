import React, { useState } from 'react';
import AuthLayout from '@/components/AuthLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Register({ onNavigate }) {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [branchCode, setBranchCode] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Simulate registration
        setTimeout(() => {
            setLoading(false);
            setSuccess(true);
        }, 1500);
    };

    if (success) {
        return (
            <AuthLayout title="Registration Requested">
                <div className="text-center space-y-6">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <p className="text-slate-300 text-sm">
                        Thank you! Your advisor registration request for branch <strong className="text-white uppercase">{branchCode}</strong> has been submitted. An administrator will verify your credentials and activate your account.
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
        <AuthLayout title="Create Account" subtitle="Join the gamified dealership operation network">
            {error && (
                <div className="flex items-center gap-2 p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <p>{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                    <Label htmlFor="name" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Full Name</Label>
                    <input
                        id="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label htmlFor="username" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Username</Label>
                        <input
                            id="username"
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="ramesh.k"
                            className="w-full px-4 py-3 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="branchCode" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Branch Code</Label>
                        <input
                            id="branchCode"
                            type="text"
                            required
                            value={branchCode}
                            onChange={(e) => setBranchCode(e.target.value.toUpperCase())}
                            placeholder="e.g. YSH"
                            className="w-full px-4 py-3 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <Label htmlFor="email" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Email Address</Label>
                    <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ramesh@carverse.com"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                    />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="password" className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Password</Label>
                    <input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-950/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-all text-sm font-medium"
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
                        'Request Account'
                    )}
                </Button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-400">
                Already have an account?{' '}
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
