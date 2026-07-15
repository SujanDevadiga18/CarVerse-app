import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion';
import { Search, Sparkles, Trophy, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

function Counter({ value, suffix = "", duration = 0.8 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = parseFloat(value);
    const isFloat = value.toString().includes('.');
    const totalSteps = 60 * duration;
    const increment = (end - start) / totalSteps;
    let current = start;

    const timer = setInterval(() => {
      current += increment;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(isFloat ? parseFloat(current.toFixed(1)) : Math.floor(current));
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [isInView, value, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const FLEET_CAR_LIST = [
  { img: '/brezza.avif', label: 'MODEL 01 &bull; CARVERSE FLEET' },
  { img: '/grand_vitara.jpeg', label: 'MODEL 02 &bull; CARVERSE FLEET' },
  { img: '/swift.jpeg', label: 'MODEL 03 &bull; CARVERSE FLEET' },
  { img: '/alto.jpeg', label: 'MODEL 04 &bull; CARVERSE FLEET' }
];

export default function Landing({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupType, setLookupType] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setError('');
    setLookupResult(null);
    setLookupType(null);

    try {
      const query = searchQuery.trim().toUpperCase();

      if (query.includes('@')) {
        const deals = await base44.entities.Deal.filter({ deal_key: query });
        if (deals.length > 0) {
          setLookupResult(deals[0]);
          setLookupType('deal');
          setSearching(false);
          return;
        }
      }

      const branches = await base44.entities.Branch.filter({ branch_code: query });
      if (branches.length > 0) {
        setLookupResult(branches[0]);
        setLookupType('branch');
        setSearching(false);
        return;
      }

      const dealsByEnquiry = await base44.entities.Deal.filter({ enquiry_no: query });
      if (dealsByEnquiry.length > 0) {
        setLookupResult(dealsByEnquiry[0]);
        setLookupType('deal');
        setSearching(false);
        return;
      }

      setError('No matching Deal Key or Branch Code found. Try "YSH" or "ENQ26001234@YSH".');
    } catch (err) {
      setError('An error occurred during lookup.');
    } finally {
      setSearching(false);
    }
  };

  const getTrustLabel = (score) => {
    if (score >= 90) return { text: 'Excellent', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (score >= 70) return { text: 'Good', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    return { text: 'Risk Flagged', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
  };

  // Duplicate list to achieve seamless infinite marquee loop
  const marqueeCarList = [...FLEET_CAR_LIST, ...FLEET_CAR_LIST, ...FLEET_CAR_LIST];

  const { scrollY } = useScroll();
  const bgScale = useTransform(scrollY, [0, 800], [1, 1.25]);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen font-body relative overflow-hidden">

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[95vh] flex flex-col justify-between px-8 md:px-16 pt-32 pb-12 bg-slate-950 overflow-hidden">
        {/* Parallax image zoom */}
        <motion.div
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(9, 9, 11, 0.95)), url('/hero_car_bg.png')`,
            scale: bgScale
          }}
          className="absolute inset-0 bg-cover bg-center pointer-events-none z-0"
        />
        <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-between relative z-10">

          {/* Top of Hero: Live Badge & Main Title */}
          <div className="space-y-6 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="inline-flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] font-mono">
                LIVE &bull; BENGALURU &bull; MAY-JUNE 2026
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 60, damping: 14 }}
              className="text-6xl md:text-[104px] font-black text-white leading-[0.85] tracking-tight font-body"
            >
              Sell <span className="font-heading italic text-primary font-normal">smarter.</span><br />
              Level up<span className="text-primary font-body font-black">.</span>
            </motion.h1>
          </div>

          {/* Bottom of Hero: Subtext & Action Buttons */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mt-16 z-10 text-left">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="text-zinc-400 text-sm md:text-[15px] max-w-[500px] leading-relaxed font-medium"
            >
              CarVerse XP is the gamification layer for automotive dealerships. Real XP. Real trust scores. Real rewards — from T-shirts to trophies. Built on <span className="text-white font-bold">150+ real deals</span> across <span className="text-white font-bold">8 branches</span>.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex items-center gap-4 flex-shrink-0"
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('login')}
                className="px-8 py-3.5 rounded-full bg-primary text-white font-bold text-sm hover:bg-primary/95 transition-all shadow-lg shadow-primary/25 flex items-center gap-2 whitespace-nowrap active:scale-95 duration-100"
              >
                Enter the Verse <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('trust-lookup')}
                className="px-8 py-3.5 rounded-full bg-black/40 border border-white/20 text-white font-bold text-xs hover:bg-black/60 hover:border-white/40 transition-all whitespace-nowrap"
              >
                Trust Lookup
              </motion.button>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <div className="text-[9px] font-bold tracking-[0.2em] text-zinc-500 uppercase flex items-center gap-1.5 mt-12 select-none text-left">
            <span>&or;</span> scroll to explore
          </div>

        </div>
      </section>

      {/* 2. INFINITE TEXT MARQUEE */}
      <section className="bg-black border-y border-white/10 py-8 overflow-hidden relative">
        <div className="animate-marquee-text select-none" style={{ width: 'max-content' }}>
          {/* Double the items so the second copy starts exactly where the first ends */}
          {[...['BUILD TRUST', 'UNLOCK REWARDS', 'OUTPACE THE FLOOR', 'EARN COMMISSIONS'], ...['BUILD TRUST', 'UNLOCK REWARDS', 'OUTPACE THE FLOOR', 'EARN COMMISSIONS']].map((text, i) => (
            <span key={i} className="inline-flex items-center gap-6 text-3xl md:text-5xl font-black tracking-tighter text-white uppercase mr-16 md:mr-24 whitespace-nowrap select-none">
              {text} <span className="w-3.5 h-3.5 rounded-full bg-primary flex-shrink-0" />
            </span>
          ))}
        </div>
      </section>

      {/* 3. INFINITE FLEET CAR MARQUEE */}
      <section id="fleet-section" className="py-16 bg-slate-950 border-b border-white/5 overflow-hidden">
        {/* Infinitely scrolling car marquee — no hover pause */}
        <div className="relative w-full overflow-hidden py-4 bg-slate-950">
          <div className="animate-marquee-car" style={{ width: 'max-content' }}>
            {marqueeCarList.map((car, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="inline-block min-w-[320px] md:min-w-[380px] mr-6 bg-slate-900/50 border border-white/5 rounded-3xl overflow-hidden shadow-lg hover:shadow-primary/5 hover:border-primary/20 transition-all duration-300"
              >
                <div className="h-56 overflow-hidden relative">
                  <img
                    src={car.img}
                    alt="Carverse Fleet"
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                </div>
                <div className="p-4 bg-slate-900/80 border-t border-white/5">
                  <p
                    className="text-[10px] font-black text-slate-500 tracking-widest uppercase text-left"
                    dangerouslySetInnerHTML={{ __html: car.label }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats Strip */}
        <div className="max-w-7xl mx-auto px-8 md:px-16 grid grid-cols-2 md:grid-cols-4 gap-8 pt-12 border-t border-white/5 text-left">
          <div className="space-y-1">
            <span className="text-4xl md:text-5xl font-black text-white tracking-tight font-body">
              <Counter value="150" suffix="+" />
            </span>
            <p className="text-[9px] font-black text-zinc-500 tracking-wider uppercase">REAL DEALS TRACKED</p>
          </div>
          <div className="space-y-1">
            <span className="text-4xl md:text-5xl font-black text-white tracking-tight font-body">
              <Counter value="40" />
            </span>
            <p className="text-[9px] font-black text-zinc-500 tracking-wider uppercase">ADVISORS ON THE LEADERBOARD</p>
          </div>
          <div className="space-y-1">
            <span className="text-4xl md:text-5xl font-black text-white tracking-tight font-body">
              <Counter value="8" />
            </span>
            <p className="text-[9px] font-black text-zinc-500 tracking-wider uppercase">BRANCHES RANKED</p>
          </div>
          <div className="space-y-1">
            <span className="text-4xl md:text-5xl font-black text-white tracking-tight font-body">
              <Counter value="92.8" suffix="%" />
            </span>
            <p className="text-[9px] font-black text-zinc-500 tracking-wider uppercase">AI FRAUD MODEL ACCURACY</p>
          </div>
        </div>
      </section>

      {/* 4. THE SYSTEM (FEATURE CARDS) - White Themed Middle Section */}
      <section className="bg-white text-zinc-950 w-full py-24 border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-8 md:px-16 space-y-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-zinc-200 pb-10"
          >
            <div className="space-y-2 text-left">
              <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-400 uppercase block font-body">THE SYSTEM</span>
              <h2 className="text-4xl md:text-5xl font-black text-black leading-none tracking-tight font-body">
                Every deal is a <span className="font-heading italic font-normal text-black">score.</span>
              </h2>
            </div>
            <p className="text-zinc-500 text-xs md:text-sm leading-relaxed max-w-sm text-left md:text-right font-medium">
              Six statuses. One trust score per deal. A live AI risk model. Doubling rewards. Nothing hardcoded &mdash; everything from your floor.
            </p>
          </motion.div>

          {/* Dynamic Grid Layout */}
          <div className="grid md:grid-cols-3 gap-6 text-left font-body">

            {/* Card 1: XP Pipeline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -4, boxShadow: "0 10px 30px -15px rgba(255, 107, 53, 0.15)" }}
              className="bg-black text-white rounded-3xl p-8 md:col-span-2 flex flex-col justify-between space-y-10 shadow-sm"
            >
              <div className="space-y-3">
                <span className="text-[9px] font-black text-primary tracking-widest uppercase block">XP PIPELINE</span>
                <h3 className="font-heading text-xl md:text-2xl font-bold leading-snug">
                  ENQUIRY &rarr; DOCUMENTS &rarr; BOOKED &rarr; FINANCE &rarr; INVOICED &rarr; DELIVERED.<br />
                  Every move forward pays out real XP.
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICED', 'DELIVERED'].map((stage) => (
                  <span key={stage} className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-wider transition-all duration-300 ${stage === 'DELIVERED' ? 'bg-primary text-white scale-105 shadow-md shadow-primary/20' : 'bg-zinc-950 text-zinc-500 border border-zinc-800'
                    }`}>
                    {stage}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Card 2: Reward Ladder */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.15 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-zinc-200 text-black rounded-3xl p-8 flex flex-col justify-between space-y-10 shadow-sm"
            >
              <div className="space-y-3">
                <span className="text-[9px] font-black text-zinc-400 tracking-widest uppercase block">REWARD LADDER</span>
                <h3 className="font-heading text-xl font-bold leading-snug">
                  A doubling-gap ladder. From your first T-Shirt to a Trophy + cash bonus at Level 160.
                </h3>
              </div>

              <div className="flex gap-1.5 flex-wrap">
                {[5, 10, 20, 40, 80, 160].map(lvl => (
                  <div key={lvl} className={`w-8 h-8 rounded-full text-[10px] font-black flex items-center justify-center shadow-sm ${lvl <= 10 ? 'bg-primary text-white' : 'bg-zinc-100 text-zinc-400'
                    }`}>
                    {lvl}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Card 3: Trust Score */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-zinc-200 text-black rounded-3xl p-8 space-y-3 shadow-sm"
            >
              <span className="text-[9px] font-black text-zinc-400 tracking-widest uppercase block">TRUST SCORE</span>
              <h3 className="font-heading text-xl font-bold leading-snug">
                Computed per deal. 100-point scale. Customers can look up any deal or branch &mdash; no login.
              </h3>
            </motion.div>

            {/* Card 4: AI Risk Model */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.15 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-zinc-200 text-black rounded-3xl p-8 space-y-3 shadow-sm"
            >
              <span className="text-[9px] font-black text-zinc-400 tracking-widest uppercase block">AI RISK MODEL</span>
              <h3 className="font-heading text-xl font-bold leading-snug">
                RandomForest classifier. 92.8% accuracy, 0.86 AUC. Predicts poor-outcome deals early.
              </h3>
            </motion.div>

            {/* Card 5: Referral Loop */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
              whileHover={{ y: -4, boxShadow: "0 10px 30px -15px rgba(255, 107, 53, 0.25)" }}
              className="bg-primary text-white rounded-3xl p-8 space-y-3 flex flex-col justify-between shadow-sm"
            >
              <span className="text-[9px] font-black text-white/70 tracking-widest uppercase block">REFERRAL LOOP</span>
              <h3 className="font-heading text-xl font-bold leading-snug">
                +150 XP the moment your referred deal reaches DELIVERED. Auto-tracked in the pipeline.
              </h3>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="bg-black px-8 md:px-16 pt-16 pb-10 relative overflow-hidden">
        {/* CTA Row */}
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div className="space-y-3">
              <p className="text-[9px] font-bold tracking-[0.25em] text-zinc-500 uppercase flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-primary" /> READY TO PLAY?
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-white leading-none tracking-tight font-body">
                Your floor. <span className="font-heading italic font-normal text-primary">Your score.</span>
              </h2>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('login')}
              className="flex-shrink-0 px-8 py-3.5 rounded-full bg-primary text-white font-bold text-sm hover:bg-primary/95 transition-all shadow-lg shadow-primary/25 inline-flex items-center gap-2"
            >
              Log in to start earning <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Footer link grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-white/5 pt-10">
            {/* Col 1: brand */}
            <div className="space-y-4">
              <p className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase">SMARTER SELLING</p>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">
                CarVerse XP turns the dealership floor into a game — with real XP, real trust scores, and real rewards. Advisors level up. Customers get honesty.
              </p>
              <div className="flex items-center gap-3 pt-1">
                {['IG', 'TW', 'GH'].map(s => (
                  <div key={s} className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[9px] font-bold text-zinc-500 hover:text-white hover:border-white/30 cursor-pointer transition-colors">{s}</div>
                ))}
              </div>
              <p className="text-[11px] text-zinc-600">hello@carverse.xp</p>
            </div>

            {/* Col 2: Product */}
            <div className="space-y-4">
              <p className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase">PRODUCT</p>
              <nav className="flex flex-col gap-3">
                {[{ l: 'Dashboard', v: 'dashboard' }, { l: 'Leaderboard', v: 'leaderboard' }, { l: 'Garage', v: 'garage' }, { l: 'Trust Lookup', v: 'trust-lookup' }].map(({ l, v }) => (
                  <button key={v} onClick={() => onNavigate(v)} className="text-sm text-zinc-400 hover:text-white transition-colors text-left">{l}</button>
                ))}
              </nav>
            </div>

            {/* Col 3: Company */}
            <div className="space-y-4">
              <p className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase">COMPANY</p>
              <nav className="flex flex-col gap-3">
                {['About', 'Blog', 'Careers', 'Contact'].map(l => (
                  <span key={l} className="text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer">{l}</span>
                ))}
              </nav>
            </div>
          </div>

          {/* CarVerse wordmark — pure orange gradient, no black fade */}
          <div className="relative mt-12 select-none pointer-events-none overflow-hidden">
            <span
              className="block text-center font-heading font-black tracking-tight leading-none"
              style={{
                fontSize: 'clamp(70px, 16vw, 230px)',
                background: 'linear-gradient(160deg, #ff8c42 0%, #ff6b35 45%, #c0390a 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              CarVerse
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-700 pt-6 border-t border-white/5 gap-2">
            <span>&copy; 2026 CarVerse XP</span>
            <span>v1.0 &bull; Bengaluru, IN</span>
          </div>
        </div>
      </footer>

      {/* FIXED GLASSMORPHISM FADE — soft bottom vignette */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 40%, transparent 100%)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          maskImage: 'linear-gradient(to top, black 0%, black 30%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, black 30%, transparent 100%)',
        }}
      />
    </div>
  );
}
