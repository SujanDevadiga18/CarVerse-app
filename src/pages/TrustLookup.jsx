import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import branchesData from '@/data/branches.json';

// All valid branch codes and names from local data
const ALL_BRANCH_CODES = branchesData.map(b => b.loc_code);
const ALL_BRANCH_NAMES = branchesData.map(b => b.location_name?.toUpperCase() || '');
const ALL_BRANCH_TERMS = [...new Set([...ALL_BRANCH_CODES, ...ALL_BRANCH_NAMES])].filter(Boolean);

// Levenshtein distance for fuzzy suggestions
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}

function getSuggestions(query) {
  const q = query.toUpperCase();
  return ALL_BRANCH_TERMS
    .map(term => ({ term, dist: levenshtein(q, term) }))
    .filter(({ dist }) => dist <= 3) // Slightly looser for names
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 4)
    .map(({ term }) => term);
}

export default function TrustLookup({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupType, setLookupType] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const handleLookup = async (e, override) => {
    if (e?.preventDefault) e.preventDefault();
    const q = (override ?? searchQuery).trim();
    if (!q) return;
    setSearching(true);
    setError('');
    setLookupResult(null);
    setLookupType(null);
    setSuggestions([]);
    const query = q.toUpperCase();
    try {
      if (query.includes('@')) {
        const deals = await base44.entities.Deal.filter({ deal_key: query });
        if (deals.length > 0) { setLookupResult(deals[0]); setLookupType('deal'); return; }
      }
      // Check branch code first
      let branches = await base44.entities.Branch.filter({ branch_code: query });
      if (branches.length > 0) { setLookupResult(branches[0]); setLookupType('branch'); return; }
      
      // If not branch code, check location name locally
      const nameMatch = branchesData.find(b => b.location_name?.toUpperCase() === query);
      if (nameMatch) {
        branches = await base44.entities.Branch.filter({ branch_code: nameMatch.loc_code });
        if (branches.length > 0) { setLookupResult(branches[0]); setLookupType('branch'); return; }
      }

      const dealsByEnquiry = await base44.entities.Deal.filter({ enquiry_no: query });
      if (dealsByEnquiry.length > 0) { setLookupResult(dealsByEnquiry[0]); setLookupType('deal'); return; }
      // Fuzzy suggest
      const fuzzy = getSuggestions(query);
      setSuggestions(fuzzy);
      setError(`"${query}" not found.${fuzzy.length ? ' Did you mean:' : ' Check the branch code/name and try again.'}`);
    } catch { setError('An error occurred during lookup.'); }
    finally { setSearching(false); }
  };

  const quickLookup = (val) => {
    setSearchQuery(val);
    handleLookup(null, val);
  };

  const getTrustLabel = (score) => {
    if (score >= 90) return { text: 'Excellent', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (score >= 70) return { text: 'Good', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    return { text: 'Risk Flagged', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <div className="min-h-screen bg-black text-white font-body">
      {/* Hero */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-4xl mx-auto px-8 pt-36 pb-20"
      >
        {/* Label */}
        <motion.div variants={itemVariants} className="flex items-center gap-2 mb-6">
          <ShieldCheck className="w-4 h-4 text-primary" strokeWidth={2.5} />
          <span className="text-[10px] font-black tracking-[0.22em] text-zinc-400 uppercase">
            Public Trust Lookup
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1 variants={itemVariants} className="font-heading leading-none mb-4">
          <span
            className="block text-white font-black"
            style={{ fontSize: 'clamp(3rem, 7vw, 6rem)' }}
          >
            Is your dealer
          </span>
          <span
            className="block text-primary font-black italic"
            style={{ fontSize: 'clamp(3rem, 7vw, 6rem)', fontFamily: 'Georgia, serif' }}
          >
            trustworthy?
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={itemVariants} className="text-zinc-400 text-sm leading-relaxed max-w-md mb-10">
          No login. No sign-up. Enter a Deal ID, Branch Code, or Location Name and see the real trust score.
        </motion.p>

        {/* Search row */}
        <motion.form variants={itemVariants} onSubmit={handleLookup} className="flex gap-3 items-center max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="DL-ABC12345, YSH, or INDIRANAGAR"
              className="w-full pl-12 pr-5 py-4 rounded-full bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors text-sm font-semibold tracking-wide"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={searching}
            className="px-8 py-4 rounded-full bg-primary text-white font-bold hover:bg-orange-500 transition-colors text-sm whitespace-nowrap active:scale-95 duration-100 disabled:opacity-50"
          >
            {searching ? 'Searching…' : 'Look up'}
          </motion.button>
        </motion.form>

        {/* Quick try links */}
        {!lookupResult && !error && (
          <motion.p variants={itemVariants} className="mt-5 text-[10px] font-mono tracking-[0.15em] text-zinc-600 uppercase">
            Try location names:{' '}
            {['INDIRANAGAR', 'HSR LAYOUT', 'YELAHANKA', 'OAR'].map((code, i, arr) => (
              <React.Fragment key={code}>
                <motion.button
                  whileHover={{ scale: 1.05, y: -1 }}
                  onClick={() => quickLookup(code)}
                  className="text-zinc-500 underline underline-offset-2 hover:text-primary transition-colors inline-block"
                >
                  {code}
                </motion.button>
                {i < arr.length - 1 && <span className="text-zinc-700">,&nbsp;</span>}
              </React.Fragment>
            ))}
          </motion.p>
        )}

        {/* Results */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-8 p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3"
            >
              <p className="text-red-400 text-sm">{error}</p>
              {suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map(code => (
                    <button
                      key={code}
                      onClick={() => quickLookup(code)}
                      className="px-4 py-1.5 rounded-full bg-primary/20 border border-primary/40 text-primary text-xs font-bold tracking-wider hover:bg-primary hover:text-white transition-all duration-150"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {lookupType === 'deal' && lookupResult && (
            <motion.div
              key="deal"
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="mt-10 bg-zinc-900/60 border border-white/8 rounded-3xl p-8 shadow-xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/8 pb-4">
                <div>
                  <span className="text-xs text-zinc-500 uppercase tracking-widest">Verified Deal Record</span>
                  <h3 className="text-xl font-bold text-white font-heading mt-0.5">{lookupResult.deal_key}</h3>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold uppercase border ${getTrustLabel(lookupResult.trust_score).color}`}>
                  {getTrustLabel(lookupResult.trust_score).text}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <span className="text-xs text-zinc-500">Trust Score</span>
                  <p className="text-3xl font-black text-primary mt-1">{lookupResult.trust_score}%</p>
                </div>
                <div>
                  <span className="text-xs text-zinc-500">Stage Status</span>
                  <p className="text-lg font-semibold text-white mt-1 capitalize">{lookupResult.status?.toLowerCase()}</p>
                </div>
                <div>
                  <span className="text-xs text-zinc-500">Certificate</span>
                  <p className="text-sm font-medium text-zinc-300 mt-1">
                    {lookupResult.status === 'DELIVERED' && lookupResult.trust_score >= 70 ? (
                      <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Available</span>
                    ) : 'Locked until Delivery'}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-xs text-zinc-500">Deal Progress</span>
                <div className="grid grid-cols-6 gap-2 text-center text-[10px] font-bold text-zinc-500">
                  {['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICE', 'DELIVERED'].map((stage, i) => {
                    const stages = ['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICE', 'DELIVERED'];
                    const activeIndex = stages.indexOf(lookupResult.status);
                    const isCompleted = i <= activeIndex;
                    return (
                      <div key={stage} className="space-y-1">
                        <div className={`h-2 rounded-full ${isCompleted ? 'bg-primary' : 'bg-zinc-800'}`} />
                        <span className={isCompleted ? 'text-primary' : ''}>{stage}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {lookupType === 'branch' && lookupResult && (
            <motion.div
              key="branch"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-10 bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl flex items-center justify-between gap-8"
            >
              {/* Left: branch info */}
              <div className="flex-1 min-w-0">
                {/* Label */}
                <p className="text-[10px] font-black tracking-[0.2em] text-primary uppercase mb-3">
                  Branch · {lookupResult.branch_code || lookupResult.loc_code}
                </p>
                {/* Name */}
                <h2 className="text-4xl font-black text-white font-heading leading-none mb-4 capitalize">
                  {lookupResult.location_name?.charAt(0) + lookupResult.location_name?.slice(1).toLowerCase()}
                </h2>
                {/* Stats row */}
                <p className="text-zinc-400 text-sm mb-1">
                  <span className="text-white font-semibold">{lookupResult.total_deals}</span> deals
                  {' · '}
                  <span className="text-white font-semibold">{((lookupResult.completion_rate || 0) * 100).toFixed(1)}%</span> completed
                </p>
                <p className="text-zinc-400 text-sm">
                  Cancellation:{' '}
                  <span className="text-white font-semibold">{((lookupResult.cancel_rate || 0) * 100).toFixed(1)}%</span>
                </p>
              </div>

              {/* Right: reputation score */}
              <div className="text-right flex-shrink-0">
                <p className="text-[9px] font-black tracking-[0.22em] text-zinc-500 uppercase mb-1">Reputation</p>
                <p className="font-black text-emerald-400 leading-none" style={{ fontSize: '5rem' }}>
                  {lookupResult.reputation_score?.toFixed(1)}
                </p>
                <p className="text-zinc-500 text-xs mt-1">out of 100</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
