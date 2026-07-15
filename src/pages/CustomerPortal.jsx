import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Phone, User, Building2, ArrowLeft, LogOut, ShieldCheck, Star, AlertCircle } from 'lucide-react';
import branchesData from '@/data/branches.json';
import carsData from '@/data/cars.json';

/* ── Local storage helpers ───────────────────────────────────────────── */
const getCustomers = () => JSON.parse(localStorage.getItem('cv_customers') || '[]');
const saveCustomers = (c) => localStorage.setItem('cv_customers', JSON.stringify(c));

const getInventory = (locCode) => {
  const saved = localStorage.getItem(`cars_inventory_${locCode}`);
  return saved ? JSON.parse(saved) : (carsData[locCode] || []);
};

/* ── Stock status helper ─────────────────────────────────────────────── */
const getStockStatus = (stock) => {
  if (stock === 0) return { label: 'Out of Stock', bg: 'bg-red-500/15 text-red-400', dot: 'bg-red-500' };
  if (stock <= 2)  return { label: 'Low Stock',    bg: 'bg-amber-500/15 text-amber-400', dot: 'bg-amber-500' };
  return                  { label: 'In Stock',     bg: 'bg-emerald-500/15 text-emerald-400', dot: 'bg-emerald-500' };
};

/* ── Card gradient pool ──────────────────────────────────────────────── */
const GRADIENTS = [
  'from-violet-900/50 to-violet-950/80 border-violet-500/15',
  'from-blue-900/50 to-blue-950/80 border-blue-500/15',
  'from-emerald-900/50 to-emerald-950/80 border-emerald-500/15',
  'from-rose-900/50 to-rose-950/80 border-rose-500/15',
  'from-amber-900/50 to-amber-950/80 border-amber-500/15',
  'from-cyan-900/50 to-cyan-950/80 border-cyan-500/15',
  'from-indigo-900/50 to-indigo-950/80 border-indigo-500/15',
  'from-orange-900/50 to-orange-950/80 border-orange-500/15',
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const cardAnim = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
};

/* ═══════════════════════════════════════════════════════════════════════
   CAR LISTING VIEW
═══════════════════════════════════════════════════════════════════════ */
function CarListingView({ customer, branchInfo, cars, onLogout }) {
  const inStock = cars.filter(c => c.stock > 0).length;
  return (
    <div className="min-h-screen bg-black text-white font-body">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/5 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black tracking-[0.28em] text-primary uppercase block">Customer Portal</span>
            <h1 className="text-xl font-black text-white mt-0.5 leading-tight">
              {branchInfo?.location_name || customer.branch_code}
              <span className="text-primary">.</span>
            </h1>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {branchInfo?.outlet_type} · {customer.branch_code}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {branchInfo?.reputation_score && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/5 rounded-full border border-white/8">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] font-bold text-zinc-300">
                  Rep {branchInfo.reputation_score.toFixed(1)}
                </span>
              </div>
            )}
            <div className="text-right">
              <span className="text-[9px] text-zinc-600 block">Viewing as</span>
              <span className="text-xs font-bold text-white">{customer.name}</span>
            </div>
            <button
              onClick={onLogout}
              className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-400 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-8 py-10">
        {/* Section header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-white leading-none">
              Available Cars
            </h2>
            <p className="text-zinc-400 text-sm mt-2">
              <span className="text-white font-semibold">{inStock}</span> model{inStock !== 1 ? 's' : ''} in stock ·{' '}
              <span className="text-white font-semibold">{cars.length}</span> total
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <span className="text-[9px] text-zinc-600 uppercase tracking-widest block">Completion Rate</span>
            <span className="text-2xl font-black text-emerald-400">
              {branchInfo ? ((branchInfo.completion_rate || 0) * 100).toFixed(0) : '—'}%
            </span>
          </div>
        </div>

        {/* Cars grid */}
        {cars.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4">
              <Car className="w-7 h-7 text-zinc-600" />
            </div>
            <p className="text-zinc-400 font-semibold">No inventory at this branch</p>
            <p className="text-zinc-600 text-sm mt-1">Contact the branch for availability updates.</p>
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {cars.map((car, idx) => {
              const status = getStockStatus(car.stock);
              const gradient = GRADIENTS[idx % GRADIENTS.length];
              return (
                <motion.div
                  key={idx}
                  variants={cardAnim}
                  whileHover={{ y: -5, boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}
                  className={`relative bg-gradient-to-br ${gradient} border rounded-2xl p-5 overflow-hidden cursor-default flex flex-col`}
                >
                  {/* Car image / icon */}
                  {car.image ? (
                    <div className="w-full h-28 rounded-xl mb-4 overflow-hidden bg-black/40">
                      <img src={car.image} alt={car.model} className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity" />
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-white/8 flex items-center justify-center mb-4">
                      <Car className="w-5 h-5 text-white/60" />
                    </div>
                  )}

                  <span className="text-[9px] font-black tracking-[0.2em] text-white/40 uppercase block">
                    {car.variant}
                  </span>
                  <h3 className="text-base font-black text-white mt-0.5 leading-tight">{car.model}</h3>
                  <p className="text-[10px] text-white/35 mt-0.5">{car.color}</p>
                  
                  {/* Features */}
                  {car.features && car.features.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3 mb-2">
                      {car.features.map((f, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-white/10 text-white/70 rounded text-[9px] font-bold">{f}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-3 border-t border-white/8 flex items-end justify-between">
                    <div>
                      <span className="text-[8px] text-white/30 block">Ex-Showroom</span>
                      <span className="text-lg font-black text-primary leading-none">
                        ₹{(car.price / 100000).toFixed(1)}L
                      </span>
                    </div>
                    <div className="text-right">
                      <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black ${status.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </div>
                      {car.stock > 0 && (
                        <p className="text-[9px] text-white/25 mt-0.5 text-right">
                          {car.stock} unit{car.stock !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Footer note */}
        <p className="text-center text-xs text-zinc-700 mt-12">
          Prices are ex-showroom, Bangalore. Contact branch for on-road pricing, offers &amp; finance options.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN CUSTOMER PORTAL
═══════════════════════════════════════════════════════════════════════ */
export default function CustomerPortal({ onNavigate }) {
  const [view, setView] = useState('auth');
  const [tab, setTab] = useState('register');
  const [customer, setCustomer] = useState(null);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [error, setError] = useState('');
  const [, setForceRender] = useState(0);

  // Listen for cross-tab local storage changes so inventory updates immediately
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key && e.key.startsWith('cars_inventory_')) {
        setForceRender(prev => prev + 1);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim() || !selectedBranch) {
      setError('Please fill in all fields.'); return;
    }
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number.'); return;
    }
    const customers = getCustomers();
    if (customers.find(c => c.phone === phone)) {
      setError('This number is already registered. Please log in.'); return;
    }
    const newCustomer = {
      name: name.trim(),
      phone,
      branch_code: selectedBranch,
      registered_at: Date.now(),
    };
    saveCustomers([...customers, newCustomer]);
    setCustomer(newCustomer);
    setView('cars');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    const customers = getCustomers();
    const found = customers.find(c => c.phone === phone);
    if (!found) {
      setError('Phone number not registered. Please sign up first.'); return;
    }
    setCustomer(found);
    setView('cars');
  };

  const handleLogout = () => {
    setCustomer(null); setView('auth');
    setPhone(''); setName(''); setSelectedBranch(''); setError('');
  };

  if (view === 'cars' && customer) {
    const branchInfo = branchesData.find(b => b.loc_code === customer.branch_code);
    const cars = getInventory(customer.branch_code);
    return (
      <CarListingView
        customer={customer}
        branchInfo={branchInfo}
        cars={cars}
        onLogout={handleLogout}
      />
    );
  }

  /* ── Auth View ───────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-black text-white font-body flex flex-col relative overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute top-0 right-0 w-[500px] h-[500px] bg-primary/8 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-3xl" />

      {/* Back button */}
      <button
        onClick={() => onNavigate('landing')}
        className="absolute top-6 left-6 z-50 flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 text-white/60 text-xs font-bold transition-all"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      {/* Center content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px]"
        >
          {/* Icon + title */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 20 }}
              className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center mx-auto mb-5"
            >
              <Car className="w-8 h-8 text-primary" />
            </motion.div>
            <h1 className="text-3xl font-black text-white">Customer Portal</h1>
            <p className="text-zinc-500 text-sm mt-1.5 leading-relaxed">
              Browse cars available at your nearest branch
            </p>
          </div>

          {/* Tab toggle */}
          <div className="flex bg-zinc-950 border border-white/5 p-1 rounded-full mb-6">
            <button
              onClick={() => { setTab('register'); setError(''); }}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${
                tab === 'register' ? 'bg-primary text-white shadow' : 'text-zinc-500 hover:text-white'
              }`}
            >
              New Customer
            </button>
            <button
              onClick={() => { setTab('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${
                tab === 'login' ? 'bg-white text-black shadow' : 'text-zinc-500 hover:text-white'
              }`}
            >
              Returning Customer
            </button>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="err"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 mb-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form card */}
          <div className="bg-zinc-950 border border-white/5 rounded-3xl p-7">
            <AnimatePresence mode="wait">
              {tab === 'register' ? (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleRegister}
                  className="space-y-4"
                >
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black tracking-[0.22em] text-zinc-500 uppercase block">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors text-sm"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black tracking-[0.22em] text-zinc-500 uppercase block">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors text-sm"
                      />
                    </div>
                  </div>

                  {/* Branch select */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black tracking-[0.22em] text-zinc-500 uppercase block">
                      Preferred Branch
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none" />
                      <select
                        required
                        value={selectedBranch}
                        onChange={e => setSelectedBranch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-primary transition-colors text-sm appearance-none cursor-pointer"
                      >
                        <option value="">Select a branch</option>
                        {branchesData.map(b => (
                          <option key={b.loc_code} value={b.loc_code}>
                            {b.location_name} ({b.loc_code}) — {b.outlet_type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-primary text-white font-black text-sm hover:bg-orange-500 transition-colors mt-1"
                  >
                    Register &amp; View Cars →
                  </motion.button>
                </motion.form>
              ) : (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black tracking-[0.22em] text-zinc-500 uppercase block">
                      Registered Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors text-sm"
                      />
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-white text-black font-black text-sm hover:bg-zinc-100 transition-colors"
                  >
                    View My Branch Cars →
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <p className="text-center text-[10px] text-zinc-700 mt-6 leading-relaxed">
            No OTP. No password. Your phone number is your identity.
            <br />Register once — your branch preference is saved.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
