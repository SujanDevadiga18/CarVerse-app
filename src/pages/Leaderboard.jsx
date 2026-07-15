import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Award, Medal, ChevronDown } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const AVATAR_TYPES = ['priya', 'arjun', 'kavya', 'priyanaidu', 'rahulkumar', 'sureshshetty', 'rahulnair', 'meerapillai', 'vikramnair', 'rahulmenon', 'ishanair'];
function getAvatarType(name) {
  if (!name) return 'priya';
  const charSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return AVATAR_TYPES[charSum % AVATAR_TYPES.length];
}

// Playful custom SVG avatars
function PlayfulAvatar({ type, size = "md" }) {
  const containerClass = size === "lg" ? "w-16 h-16 rounded-[20px]" : "w-10 h-10 rounded-xl";
  
  const presets = {
    priya: { bg: 'bg-[#FFEAD8]', face: '#FF8C42', eyes: '><', mouth: 'smile' },
    arjun: { bg: 'bg-[#FFF9E6]', face: '#FFB84D', eyes: 'normal', mouth: 'line' },
    kavya: { bg: 'bg-[#E8F8FF]', face: '#55C5E6', eyes: 'happy', mouth: 'open' },
    priyanaidu: { bg: 'bg-[#FFEAD8]', face: '#FF8C42', eyes: 'normal', mouth: 'smile' },
    rahulkumar: { bg: 'bg-[#E8F8FF]', face: '#55C5E6', eyes: 'sweat', mouth: 'open' },
    sureshshetty: { bg: 'bg-[#E0F2FE]', face: '#0284C7', eyes: 'heart', mouth: 'smile' },
    rahulnair: { bg: 'bg-[#FFEAD8]', face: '#FF8C42', eyes: 'normal', mouth: 'line' },
    meerapillai: { bg: 'bg-[#F3E8FF]', face: '#8B5CF6', eyes: 'happy', mouth: 'smile' },
    vikramnair: { bg: 'bg-[#F0FDF4]', face: '#14B8A6', eyes: 'normal', mouth: 'smile' },
    rahulmenon: { bg: 'bg-[#FFF9E6]', face: '#FFB84D', eyes: 'normal', mouth: 'smile' },
    ishanair: { bg: 'bg-[#E8F8FF]', face: '#06B6D4', eyes: 'happy', mouth: 'line' },
  };

  const config = presets[type] || presets.priya;

  return (
    <div className={`${config.bg} ${containerClass} flex items-center justify-center relative overflow-hidden border border-zinc-200/50 shadow-sm flex-shrink-0`}>
      <svg viewBox="0 0 100 100" className="w-[85%] h-[85%]">
        <path d="M 15 50 Q 15 20, 50 20 Q 85 20, 85 50 Q 85 80, 50 80 Q 15 80, 15 50 Z" fill={config.face} />
        {config.eyes === '><' && (
          <>
            <path d="M 32 44 L 42 49 L 32 54" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 68 44 L 58 49 L 68 54" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        )}
        {config.eyes === 'normal' && (
          <>
            <circle cx="38" cy="48" r="4.5" fill="black" />
            <circle cx="62" cy="48" r="4.5" fill="black" />
          </>
        )}
        {config.eyes === 'happy' && (
          <>
            <path d="M 30 50 Q 38 40, 46 50" stroke="white" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M 54 50 Q 62 40, 70 50" stroke="white" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          </>
        )}
        {config.eyes === 'sweat' && (
          <>
            <circle cx="38" cy="48" r="4.5" fill="black" />
            <circle cx="62" cy="48" r="4.5" fill="black" />
            <path d="M 72 32 Q 78 38, 72 44 Q 66 38, 72 32 Z" fill="#38BDF8" />
          </>
        )}
        {config.eyes === 'heart' && (
          <>
            <path d="M 38 42 C 34 38, 29 40, 29 45 C 29 50, 38 55, 38 55 C 38 55, 47 50, 47 45 C 47 40, 42 38, 38 42 Z" fill="white" />
            <path d="M 62 42 C 58 38, 53 40, 53 45 C 53 50, 62 55, 62 55 C 62 55, 71 50, 71 45 C 71 40, 66 38, 62 42 Z" fill="white" />
          </>
        )}
        {config.mouth === 'smile' && (
          <path d="M 38 62 Q 50 72, 62 62" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" />
        )}
        {config.mouth === 'line' && (
          <line x1="38" y1="62" x2="62" y2="62" stroke="white" strokeWidth="5" strokeLinecap="round" />
        )}
        {config.mouth === 'open' && (
          <path d="M 38 60 Q 50 74, 62 60 Z" fill="white" />
        )}
      </svg>
    </div>
  );
}

// Branch badge avatar
function BranchAvatar({ code, size = "md" }) {
  const sizeClass = size === "lg" ? "w-16 h-16 text-sm rounded-xl" : "w-10 h-10 text-xs rounded-xl";
  return (
    <div className={`bg-black text-white font-bold flex items-center justify-center uppercase shadow-sm flex-shrink-0 ${sizeClass}`}>
      {code}
    </div>
  );
}

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('advisors'); // 'advisors' or 'branches'
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [advisorsData, setAdvisorsData] = useState([]);
  const [branchesData, setBranchesData] = useState([]);
  const [branchesList, setBranchesList] = useState(['ALL']);

  useEffect(() => {
    const loadData = async () => {
      try {
        const empList = await base44.entities.Employee.list();
        const branchList = await base44.entities.Branch.list();
        
        const bList = ['ALL', ...Array.from(new Set(branchList.map(b => b.loc_code || b.branch_code)))];
        setBranchesList(bList);

        const formattedAdvisors = empList.filter(e => e.department === 'SALES' || (e.role !== 'branch' && e.role !== 'customer')).map(e => ({
          name: e.name,
          username: e.username,
          loc_code: e.loc_code || 'HQ',
          title: e.designation || 'Sales Advisor',
          xp: e.total_xp || 0,
          lvl: e.level || 1,
          type: getAvatarType(e.name)
        }));
        setAdvisorsData(formattedAdvisors);

        const allDeals = await base44.entities.Deal.list();
        const formattedBranches = branchList.map(b => {
          const code = b.loc_code || b.branch_code;
          const bDeals = allDeals.filter(d => d.loc_code === code);
          const totalDeals = bDeals.length;
          const completedDeals = bDeals.filter(d => d.status === 'DELIVERED').length;
          const compRate = totalDeals > 0 ? (completedDeals / totalDeals * 100).toFixed(1) : 0;
          const rep = b.reputation_score?.toFixed?.(1) || b.reputation_score || 0;
          return {
            name: b.location_name,
            code: code,
            rep: Number(rep),
            label: `${rep} rep`,
            deals: totalDeals,
            completion: compRate
          };
        }).sort((a, b) => b.rep - a.rep).map((b, i) => ({ ...b, rank: i + 1 }));
        
        setBranchesData(formattedBranches);
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, []);

  // Handle dynamic advisors sorting and filtering
  const getFilteredAndRankedAdvisors = () => {
    // 1. Filter by branch code
    const matched = advisorsData.filter(adv => {
      return selectedBranch === 'ALL' || adv.loc_code === selectedBranch;
    });

    // 2. Sort by XP descending
    const sorted = [...matched].sort((a, b) => b.xp - a.xp);

    // 3. Assign dynamic rank order (1-indexed) based on this filtered sorting
    return sorted.map((adv, index) => ({
      ...adv,
      rank: index + 1,
    }));
  };

  const currentAdvisors = getFilteredAndRankedAdvisors();

  // Get podium (Top 3 of active list)
  const getPodiumAdvisors = () => {
    return {
      first: currentAdvisors[0] || null,
      second: currentAdvisors[1] || null,
      third: currentAdvisors[2] || null,
    };
  };

  const getPodiumBranches = () => {
    return {
      first: branchesData[0],
      second: branchesData[1],
      third: branchesData[2],
    };
  };

  const advPodium = getPodiumAdvisors();
  const branchPodium = getPodiumBranches();

  // List view items (rank 4+)
  // - Show top 30 in all branch section (ranks 4 to 30)
  // - Show around top 10 from every branch (ranks 4 to 10)
  const listAdvisors = currentAdvisors.filter(adv => {
    if (selectedBranch === 'ALL') {
      return adv.rank >= 4 && adv.rank <= 30; // Top 30 total (top 3 on podium + Ranks 4 to 30)
    } else {
      return adv.rank >= 4 && adv.rank <= 10; // Top 10 total (top 3 on podium + Ranks 4 to 10)
    }
  });

  const listBranches = branchesData.filter(b => b.rank >= 4);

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
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 font-body pt-28 pb-32">
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-8 md:px-16"
      >
        
        {/* Header Section */}
        <motion.div variants={itemVariants} className="mb-10 space-y-2">
          <span className="text-[9px] font-black tracking-[0.3em] text-zinc-400 uppercase block">LEADERBOARDS</span>
          <h1 className="font-body text-5xl md:text-[64px] font-black text-zinc-900 leading-[0.95] tracking-tight">
            Top of the <span className="font-heading italic font-normal text-primary">floor</span>.
          </h1>
        </motion.div>

        {/* Filters and Toggle Row */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-16 relative z-30">
          
          {/* Advisors / Branches Toggle */}
          <div className="flex bg-zinc-100 p-1.5 rounded-full border border-zinc-200/50 shadow-sm">
            <button
              onClick={() => {
                setActiveTab('advisors');
                setSelectedBranch('ALL');
              }}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'advisors'
                  ? 'bg-black text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Advisors
            </button>
            <button
              onClick={() => setActiveTab('branches')}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'branches'
                  ? 'bg-black text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Branches
            </button>
          </div>

          {/* Custom Dropdown select box */}
          {activeTab === 'advisors' && (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 bg-white border border-zinc-200 px-5 py-3 rounded-2xl text-xs font-bold text-zinc-800 shadow-sm hover:border-zinc-300 transition-colors"
              >
                {selectedBranch === 'ALL' ? 'All branches' : selectedBranch}
                <ChevronDown className="w-4 h-4 text-zinc-500" />
              </button>
              
              <AnimatePresence>
                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute right-0 mt-2 w-40 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-zinc-50"
                    >
                      {branchesList.map(b => (
                        <button
                          key={b}
                          onClick={() => {
                            setSelectedBranch(b);
                            setDropdownOpen(false);
                          }}
                          className={`w-full text-left px-5 py-3 text-xs font-medium transition-colors hover:bg-zinc-50 ${
                            selectedBranch === b ? 'bg-primary/5 text-primary font-bold' : 'text-zinc-700'
                          }`}
                        >
                          {b === 'ALL' ? 'All branches' : b}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* Podium Layout */}
        <div className="max-w-4xl mx-auto flex justify-center items-end gap-6 mb-16 pt-6">
          {activeTab === 'advisors' ? (
            <>
              {/* Rank 2 - Left */}
              {advPodium.second ? (
                <div className="flex flex-col items-center flex-1">
                  <PlayfulAvatar type={advPodium.second.type} size="lg" />
                  <span className="text-sm font-bold text-zinc-900 mt-3 truncate max-w-[120px]">{advPodium.second.name}</span>
                  <span className="text-[10px] text-zinc-400 font-medium mt-0.5">Lv {advPodium.second.lvl} &bull; {advPodium.second.xp} XP</span>
                  <div className="bg-[#E2E8F0] rounded-3xl w-full max-w-[130px] h-32 flex flex-col items-center justify-center gap-1.5 shadow-sm mt-4">
                    <Medal className="w-5 h-5 text-zinc-500" />
                    <span className="text-3xl font-black text-zinc-700">#2</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-32" />
              )}

              {/* Rank 1 - Center */}
              {advPodium.first ? (
                <div className="flex flex-col items-center flex-1 relative z-10 -translate-y-4">
                  <PlayfulAvatar type={advPodium.first.type} size="lg" />
                  <span className="text-base font-black text-zinc-950 mt-3 truncate max-w-[140px]">{advPodium.first.name}</span>
                  <span className="text-[10px] text-zinc-500 font-medium mt-0.5">Lv {advPodium.first.lvl} &bull; {advPodium.first.xp} XP</span>
                  <div className="bg-primary rounded-3xl w-full max-w-[150px] h-40 flex flex-col items-center justify-center gap-1.5 shadow-[0_15px_30px_rgba(255,107,53,0.35)] mt-4">
                    <Trophy className="w-6 h-6 text-white" />
                    <span className="text-3xl font-black text-white">#1</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-40" />
              )}

              {/* Rank 3 - Right */}
              {advPodium.third ? (
                <div className="flex flex-col items-center flex-1">
                  <PlayfulAvatar type={advPodium.third.type} size="lg" />
                  <span className="text-sm font-bold text-zinc-900 mt-3 truncate max-w-[120px]">{advPodium.third.name}</span>
                  <span className="text-[10px] text-zinc-400 font-medium mt-0.5">Lv {advPodium.third.lvl} &bull; {advPodium.third.xp} XP</span>
                  <div className="bg-[#B45309] rounded-3xl w-full max-w-[130px] h-24 flex flex-col items-center justify-center gap-1.5 shadow-sm mt-4">
                    <Award className="w-5 h-5 text-white/80" />
                    <span className="text-3xl font-black text-white">#3</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-24" />
              )}
            </>
          ) : (
            <>
              {/* Branch Rank 2 - Left */}
              {branchPodium.second ? (
                <div className="flex flex-col items-center flex-1">
                  <BranchAvatar code={branchPodium.second.code} size="lg" />
                  <span className="text-sm font-bold text-zinc-900 mt-3">{branchPodium.second.name}</span>
                  <span className="text-[10px] text-zinc-400 font-medium mt-0.5">{branchPodium.second.label}</span>
                  <div className="bg-[#E2E8F0] rounded-3xl w-full max-w-[130px] h-32 flex flex-col items-center justify-center gap-1.5 shadow-sm mt-4">
                    <Medal className="w-5 h-5 text-zinc-500" />
                    <span className="text-3xl font-black text-zinc-700">#2</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-32" />
              )}

              {/* Branch Rank 1 - Center */}
              {branchPodium.first ? (
                <div className="flex flex-col items-center flex-1 relative z-10 -translate-y-4">
                  <BranchAvatar code={branchPodium.first.code} size="lg" />
                  <span className="text-base font-black text-zinc-950 mt-3">{branchPodium.first.name}</span>
                  <span className="text-[10px] text-zinc-500 font-medium mt-0.5">{branchPodium.first.label}</span>
                  <div className="bg-primary rounded-3xl w-full max-w-[150px] h-40 flex flex-col items-center justify-center gap-1.5 shadow-[0_15px_30px_rgba(255,107,53,0.35)] mt-4">
                    <Trophy className="w-6 h-6 text-white" />
                    <span className="text-3xl font-black text-white">#1</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-40" />
              )}

              {/* Branch Rank 3 - Right */}
              {branchPodium.third ? (
                <div className="flex flex-col items-center flex-1">
                  <BranchAvatar code={branchPodium.third.code} size="lg" />
                  <span className="text-sm font-bold text-zinc-900 mt-3">{branchPodium.third.name}</span>
                  <span className="text-[10px] text-zinc-400 font-medium mt-0.5">{branchPodium.third.label}</span>
                  <div className="bg-[#B45309] rounded-3xl w-full max-w-[130px] h-24 flex flex-col items-center justify-center gap-1.5 shadow-sm mt-4">
                    <Award className="w-5 h-5 text-white/80" />
                    <span className="text-3xl font-black text-white">#3</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 h-24" />
              )}
            </>
          )}
        </div>

        {/* List View Details */}
        <div className="bg-white border border-zinc-200/80 rounded-3xl shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="divide-y divide-zinc-100">
            {activeTab === 'advisors' ? (
              listAdvisors.map((adv) => (
                <div
                  key={adv.username}
                  className="flex items-center justify-between p-5 hover:bg-zinc-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-[11px] font-bold text-zinc-400 w-6">#{adv.rank}</span>
                    <PlayfulAvatar type={adv.type} size="md" />
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900">{adv.name}</h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{adv.username} &bull; {adv.loc_code}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-bold tracking-wide">
                      {adv.title}
                    </span>
                    <div className="text-right">
                      <p className="text-sm font-black text-zinc-900">{adv.xp.toLocaleString()} XP</p>
                      <p className="text-[10px] font-bold text-primary mt-0.5">Lv {adv.lvl}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              listBranches.map((b) => (
                <div
                  key={b.code}
                  className="flex items-center justify-between p-5 hover:bg-zinc-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-[11px] font-bold text-zinc-400 w-6">#{b.rank}</span>
                    <BranchAvatar code={b.code} size="md" />
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900">{b.name}</h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{b.deals} deals &bull; {b.completion}% completion</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-black text-primary">{b.rep} rep</p>
                  </div>
                </div>
              ))
            )}
            
            {activeTab === 'advisors' && listAdvisors.length === 0 && (
              <div className="py-12 text-center text-zinc-400 text-xs font-semibold">
                No advisors found for this branch.
              </div>
            )}
          </div>
        </div>

      </motion.div>

      {/* Fixed soft glassmorphism fade */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(250,250,250,0.8) 0%, rgba(250,250,250,0.3) 50%, transparent 100%)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          maskImage: 'linear-gradient(to top, black 0%, black 30%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, black 30%, transparent 100%)',
        }}
      />
    </div>
  );
}
