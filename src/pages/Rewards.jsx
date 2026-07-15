import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Check, Gift, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const REWARDS_LIST = [
  {
    id: 't-shirt',
    title: 'T-Shirt',
    level: 5,
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=600',
    description: 'High-quality 100% premium cotton CarVerse XP branded t-shirt. Show off your dealer ranking on the floor.',
  },
  {
    id: 'mug',
    title: 'Coffee Mug',
    level: 10,
    img: 'https://images.unsplash.com/photo-1572119865084-43c285814d63?auto=format&fit=crop&q=80&w=600',
    description: 'Ceramic matte black coffee mug with neon orange CarVerse XP branding. The perfect morning fuel partner.',
  },
  {
    id: 'jacket',
    title: 'Premium Jacket',
    level: 20,
    img: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&q=80&w=600',
    description: 'Water-resistant, insulated windbreaker jacket featuring subtle sleeve embroidery and neon piping details.',
  },
  {
    id: 'voucher',
    title: 'Service Voucher',
    level: 40,
    img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=600',
    description: 'A premium car detailing & diagnostic service voucher redeemable at any partner dealership.',
  },
  {
    id: 'acc-kit',
    title: 'Accessory Kit',
    level: 80,
    img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    description: 'High-fidelity noise-canceling headphones + smart accessory bundle for elite performance.',
  },
  {
    id: 'trophy',
    title: 'Trophy + Cash',
    level: 160,
    img: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&q=80&w=600',
    description: 'Exclusive gold-plated CarVerse Champion Trophy accompanied by a direct cash performance bonus.',
  },
];

export default function Rewards() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [claimedIds, setClaimedIds] = useState(() => {
    const saved = localStorage.getItem('carverse_claimed_rewards');
    return saved ? JSON.parse(saved) : [];
  });

  const userLevel = user?.level || 0;

  const handleClaim = (reward) => {
    if (userLevel < reward.level) {
      toast({
        title: 'Reward Locked',
        description: `You need to reach Level ${reward.level} to unlock this reward.`,
        variant: 'destructive',
      });
      return;
    }

    const updated = [...claimedIds, reward.id];
    setClaimedIds(updated);
    localStorage.setItem('carverse_claimed_rewards', JSON.stringify(updated));

    toast({
      title: 'Reward Claimed! 🎉',
      description: `You have successfully claimed the "${reward.title}". Check your inventory.`,
    });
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
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 font-body pb-32">
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-8 md:px-16 pt-8"
      >
        
        {/* Header section */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <span className="text-[9px] font-black tracking-[0.3em] text-zinc-400 uppercase block">REWARDS FLOOR</span>
            <h1 className="font-body text-5xl md:text-[64px] font-black text-zinc-900 leading-[0.95] tracking-tight">
              Cash in your <span className="font-heading italic font-normal text-primary">XP</span>.
            </h1>
          </div>
 
          {/* User info bar */}
          <div className="flex items-center gap-3 bg-white border border-zinc-200 px-5 py-3 rounded-2xl shadow-sm">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[9px] font-black text-zinc-400 block tracking-wider uppercase">YOUR STATUS</span>
              <p className="text-xs font-bold text-zinc-800">Level {userLevel} &bull; {user?.total_xp?.toLocaleString()} XP</p>
            </div>
          </div>
        </motion.div>
 
        {/* 3-Column Rewards Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REWARDS_LIST.map((reward) => {
            const isUnlocked = userLevel >= reward.level;
            const isClaimed = claimedIds.includes(reward.id);
 
            return (
              <motion.div
                key={reward.id}
                variants={itemVariants}
                whileHover={{ y: -6, scale: 1.015, boxShadow: "0 15px 35px -12px rgba(255, 107, 53, 0.12)" }}
                transition={{ duration: 0.2 }}
                className={`bg-white rounded-3xl overflow-hidden border flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.01)] transition-all duration-300 ${
                  isUnlocked && !isClaimed
                    ? 'border-primary/45 shadow-lg shadow-primary/5'
                    : 'border-zinc-200/80'
                }`}
              >
                {/* Image Container */}
                <div className="relative h-56 bg-zinc-100 overflow-hidden group">
                  <img
                    src={reward.img}
                    alt={reward.title}
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      !isUnlocked ? 'grayscale brightness-90 contrast-125' : ''
                    }`}
                  />
                  
                  {/* Lock / Unlocked Overlay */}
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-black/55 flex items-center justify-center border border-white/10">
                        <Lock className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[10px] font-black tracking-[0.25em] text-white uppercase">LEVEL {reward.level}</span>
                    </div>
                  )}

                  {isUnlocked && !isClaimed && (
                    <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}

                  {isClaimed && (
                    <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </div>

                {/* Body details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <span className="text-[9px] font-black tracking-widest text-zinc-400 uppercase block">LEVEL {reward.level}</span>
                    <h3 className="font-body text-xl font-bold text-zinc-900 tracking-tight leading-snug">{reward.title}</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed font-medium">{reward.description}</p>
                  </div>

                  {/* Claim Button */}
                  <div>
                    {!isUnlocked ? (
                      <button
                        disabled
                        className="w-full py-3 rounded-2xl bg-zinc-100 text-zinc-400 border border-zinc-200/60 font-bold text-xs uppercase cursor-not-allowed select-none"
                      >
                        Locked
                      </button>
                    ) : isClaimed ? (
                      <button
                        disabled
                        className="w-full py-3 rounded-2xl bg-zinc-50 text-zinc-400 border border-zinc-200/40 font-bold text-xs uppercase cursor-not-allowed select-none flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Claimed
                      </button>
                    ) : (
                      <button
                        onClick={() => handleClaim(reward)}
                        className="w-full py-3 rounded-2xl bg-black text-white hover:bg-zinc-800 transition-colors font-bold text-xs uppercase transition-transform active:scale-[0.98] duration-75 cursor-pointer shadow-md shadow-black/10"
                      >
                        Claim Reward
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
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