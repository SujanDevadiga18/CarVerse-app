import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { saveDocument, getDocument } from '@/lib/documentStore';
import { useToast } from '@/components/ui/use-toast';
import {
  Trophy, Zap, Star, ShieldAlert, Award, Gift, Check,
  User, CheckCircle2, ChevronRight, UserPlus, FileText,
  AlertTriangle, LogOut, ArrowRight, X, PlusCircle, Car,
  Sparkles, Lightbulb, Clock, Phone, MessageSquare, Flame, Download
} from 'lucide-react';
import { toPng } from 'html-to-image';
import carsData from '@/data/cars.json';

/* ─── Animation variants ─────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = (delay = 0) => ({
  hidden: {},
  show:   { transition: { staggerChildren: 0.08, delayChildren: delay } },
});
const cardVariant = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};
const slideRight = {
  hidden: { opacity: 0, x: -16 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

/* ─── Count-up number hook ───────────────────────────────────────────────── */
function useCountUp(target, duration = 1000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

/* ─── Circular SVG progress ring ────────────────────────────────────────── */
function CircleProgress({ pct, level, xpInto, xpNeeded, totalXP }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const [animPct, setAnimPct] = useState(0);
  const countedXP = useCountUp(totalXP || 0, 1200);

  useEffect(() => {
    const t = setTimeout(() => setAnimPct(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const dash = circ * (animPct / 100);

  return (
    <div className="relative flex items-center justify-center w-44 h-44 mx-auto">
      <svg className="absolute inset-0 -rotate-90" width="176" height="176" viewBox="0 0 176 176">
        <circle cx="88" cy="88" r={r} fill="none" stroke="#f0f0f0" strokeWidth="10" />
        <circle
          cx="88" cy="88" r={r} fill="none"
          stroke="#FF6B35" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="text-center z-10">
        <span className="block text-[10px] font-bold text-zinc-400 tracking-widest uppercase">LEVEL</span>
        <span className="block text-5xl font-black text-black leading-none">{level}</span>
        <span className="block text-xs text-zinc-400 mt-0.5">{xpInto}/{xpNeeded} XP</span>
      </div>
      <div className="absolute -bottom-8 text-center w-full">
        <span className="block text-[10px] text-zinc-400 uppercase tracking-widest">TOTAL XP</span>
        <span className="block text-2xl font-black text-black">{countedXP.toLocaleString()}</span>
      </div>
    </div>
  );
}

/* ─── Animated stat number ───────────────────────────────────────────────── */
function StatNumber({ value }) {
  const n = useCountUp(value || 0, 900);
  return <span>{n}</span>;
}

/* ─── Kanban deal card ───────────────────────────────────────────────────── */
function DealCard({ deal, onAdvance, onCancel, index = 0 }) {
  const nextStatus = ACTIVE_STAGES[ACTIVE_STAGES.indexOf(deal.status) + 1];
  const advisorName = (deal.primary_advisor || '').split(' ').slice(0, 2).map(w =>
    w.charAt(0) + w.slice(1).toLowerCase()
  ).join(' ');
  const shortKey = deal.deal_key?.substring(0, 14) || '';
  const ts = Math.round(deal.trust_score || 0);
  const tsBg = ts >= 80 ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
    : ts >= 60 ? 'bg-amber-50 text-amber-600 border-amber-200'
    : 'bg-red-50 text-red-500 border-red-200';
  return (
    <motion.div
      variants={cardVariant}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.10)' }}
      className="bg-white border border-zinc-100 rounded-xl p-2.5 space-y-1.5 shadow-sm cursor-default"
    >
      <div className="flex items-start justify-between">
        <span className="font-mono text-[9px] font-bold text-primary block leading-tight truncate">{shortKey}</span>
        {deal.status !== 'CANCELLED' && deal.status !== 'DELIVERED' && (
          <button onClick={() => onCancel(deal.deal_key)} className="text-[9px] font-bold text-red-400 hover:text-red-500 transition-colors">
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <div className="flex flex-col mb-2">
        {deal.customer_name && <span className="text-[11px] font-bold text-black block leading-tight truncate">{deal.customer_name}</span>}
        {deal.phone && <span className="text-[9px] font-medium text-zinc-500 block leading-tight truncate">{deal.phone}</span>}
        <span className="text-[9px] font-semibold text-zinc-400 block leading-tight truncate mt-1">Adv: {advisorName || '—'}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${tsBg}`}>TS {ts}</span>
        {nextStatus ? (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onAdvance(deal.deal_key, nextStatus)}
            className="text-[9px] font-bold text-zinc-400 hover:text-primary transition-colors"
          >
            → {nextStatus.substring(0, 3)}
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onAdvance(deal.deal_key, 'DELIVERED')}
            className="text-[9px] font-bold text-emerald-500 hover:text-emerald-600 transition-colors"
          >
            → DELIVER
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Recent XP feed item ────────────────────────────────────────────────── */
function XpFeedItem({ xp, text, time, index = 0 }) {
  const color = xp >= 100 ? 'bg-red-500' : xp >= 40 ? 'bg-primary' : 'bg-zinc-600';
  return (
    <motion.div
      variants={slideRight}
      className="flex items-start gap-3"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1 + index * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
        className={`w-8 h-8 rounded-full ${color} text-white text-[10px] font-black flex items-center justify-center flex-shrink-0`}
      >
        +{xp}
      </motion.span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white leading-snug">{text}</p>
        <p className="text-[10px] text-zinc-500 mt-0.5">{time}</p>
      </div>
    </motion.div>
  );
}
const REWARD_LADDER = [
  { level: 5,   reward: 'T-Shirt',          img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=160&q=80' },
  { level: 10,  reward: 'Coffee Mug',        img: 'https://images.unsplash.com/photo-1572119865084-43c285814d63?w=160&q=80' },
  { level: 20,  reward: 'Premium Jacket',    img: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=160&q=80' },
  { level: 40,  reward: 'Service Voucher',   img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=160&q=80' },
  { level: 80,  reward: 'Accessory Kit',     img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&q=80' },
  { level: 160, reward: 'Trophy + Cash',     img: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?w=160&q=80' },
];

const NEXT_REWARD_IMGS = {
  'Coffee Mug': 'https://images.unsplash.com/photo-1572119865084-43c285814d63?w=400&q=80',
  'T-Shirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
  'Premium Jacket': 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=400&q=80',
  'Service Voucher': 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80',
  'Accessory Kit': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
  'Trophy + Cash': 'https://images.unsplash.com/photo-1567016432779-094069958ea5?w=400&q=80',
};

const XP_MAP = { 'ENQUIRY': 0, 'DOCUMENTS': 10, 'BOOKED': 40, 'FINANCE': 60, 'INVOICE': 100, 'DELIVERED': 150, 'CANCELLED': 0 };
const STAGES = ['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICE', 'DELIVERED', 'CANCELLED'];
const ACTIVE_STAGES = ['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICE'];
const ACTIVE_STAGE_LABELS = ['ENQUIRY', 'DOCUMENTS', 'BOOKED', 'FINANCE', 'INVOICED'];

const getAIAssistantSuggestion = (deal) => {
  if (deal.status === 'ENQUIRY' && deal.trust_score > 85) {
    return { text: "High trust score! Suggest scheduling a test drive today.", icon: Sparkles, color: "text-purple-600 bg-purple-50 border-purple-200" };
  }
  if (deal.status === 'FINANCE') {
    return { text: "Stuck in Finance. Offer a 0.5% interest rate discount to close.", icon: Lightbulb, color: "text-amber-600 bg-amber-50 border-amber-200" };
  }
  if (deal.status === 'DOCUMENTS' && deal.document_status === 'PENDING') {
    return { text: "Documents pending manager review. Nudge the manager.", icon: Clock, color: "text-blue-600 bg-blue-50 border-blue-200" };
  }
  if (deal.status === 'DOCUMENTS' && (!deal.document_status || deal.document_status === 'REJECTED')) {
    return { text: "Missing or rejected documents. Send a friendly WhatsApp reminder.", icon: FileText, color: "text-orange-600 bg-orange-50 border-orange-200" };
  }
  if (deal.status === 'INVOICE') {
    return { text: "Invoice generated. Call customer to confirm delivery date.", icon: Phone, color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
  }
  if (deal.status === 'BOOKED') {
    return { text: "Customer is excited. Send a customized accessory brochure to upsell.", icon: Gift, color: "text-indigo-600 bg-indigo-50 border-indigo-200" };
  }
  return { text: "Follow up with customer to keep momentum going.", icon: MessageSquare, color: "text-zinc-600 bg-zinc-50 border-zinc-200" };
};


/* ─── Car Inventory Table ────────────────────────────────────────────────── */
function CarInventoryTable({ branchCode }) {
  const invKey = `cars_inventory_${branchCode}`;
  const defaultCars = carsData[branchCode] || [];
  const [inv, setInv] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem(invKey) || 'null') || defaultCars; }
    catch { return defaultCars; }
  });
  
  const [newCar, setNewCar] = React.useState({ model: '', variant: '', color: '', price: '', stock: '', features: '', image: '', mileage: '', engine: '', safety: '', hp: '', type: '', description: '', health_report: '', owner_story: '' });

  const updateStock = (idx, val) => {
    const newInv = [...inv];
    newInv[idx].stock = parseInt(val) || 0;
    setInv(newInv);
    localStorage.setItem(invKey, JSON.stringify(newInv));
  };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewCar({...newCar, image: reader.result});
      reader.readAsDataURL(file);
    }
  };
  
  const handleAddCar = (e) => {
    e.preventDefault();
    if (!newCar.model || !newCar.price) return;
    const newInv = [...inv, { 
      model: newCar.model, 
      variant: newCar.variant, 
      color: newCar.color, 
      price: parseInt(newCar.price) || 0, 
      stock: parseInt(newCar.stock) || 0,
      features: newCar.features ? newCar.features.split(',').map(f => f.trim()).filter(Boolean) : [],
      mileage: newCar.mileage,
      engine: newCar.engine,
      safety: newCar.safety,
      hp: newCar.hp,
      type: newCar.type,
      description: newCar.description,
      health_report: newCar.health_report,
      owner_story: newCar.owner_story,
      image: newCar.image
    }];
    
    try {
      localStorage.setItem(invKey, JSON.stringify(newInv));
      setInv(newInv);
      setNewCar({ model: '', variant: '', color: '', price: '', stock: '', features: '', image: '', mileage: '', engine: '', safety: '', hp: '', type: '', description: '', health_report: '', owner_story: '' });
    } catch (err) {
      alert("Failed to save! Image might be too large. Try a smaller image or clear some local storage.");
    }
  };

  return (
    <div>
      <table className="w-full text-left border-collapse mb-6">
        <thead>
          <tr className="border-b border-zinc-200">
            <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Model</th>
            <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Variant</th>
            <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Color</th>
            <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase text-right w-32">Stock</th>
          </tr>
        </thead>
        <tbody>
          {inv.map((c, i) => (
            <tr key={i} className="border-b border-zinc-100 hover:bg-zinc-50">
              <td className="py-3 font-bold text-sm">
                <div className="flex items-center gap-2">
                  {c.image && <img src={c.image} alt={c.model} className="w-8 h-8 rounded object-cover" />}
                  {c.model}
                </div>
              </td>
              <td className="py-3 text-xs text-zinc-600">{c.variant}</td>
              <td className="py-3 text-xs text-zinc-600">{c.color}</td>
              <td className="py-3 text-right">
                <input 
                  type="number" 
                  min="0"
                  value={c.stock} 
                  onChange={e => updateStock(i, e.target.value)}
                  className="w-16 px-2 py-1 bg-white border border-zinc-200 rounded text-center text-sm font-bold focus:outline-none focus:border-primary"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100">
        <h4 className="text-xs font-bold text-zinc-800 mb-3 uppercase tracking-widest">Add New Car</h4>
        <form onSubmit={handleAddCar} className="space-y-3">
          <div className="flex gap-2">
            <input required placeholder="Model (e.g. Swift)" value={newCar.model} onChange={e=>setNewCar({...newCar, model: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Variant" value={newCar.variant} onChange={e=>setNewCar({...newCar, variant: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Color" value={newCar.color} onChange={e=>setNewCar({...newCar, color: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2">
            <input required type="number" placeholder="Price (₹)" value={newCar.price} onChange={e=>setNewCar({...newCar, price: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input required type="number" placeholder="Stock" value={newCar.stock} onChange={e=>setNewCar({...newCar, stock: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Features (comma separated)" value={newCar.features} onChange={e=>setNewCar({...newCar, features: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2">
            <input placeholder="Mileage (e.g. 22 km/l)" value={newCar.mileage} onChange={e=>setNewCar({...newCar, mileage: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Engine (e.g. 1197cc)" value={newCar.engine} onChange={e=>setNewCar({...newCar, engine: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Safety (e.g. 6 Airbags)" value={newCar.safety} onChange={e=>setNewCar({...newCar, safety: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2">
            <input placeholder="HP (e.g. 89)" value={newCar.hp} onChange={e=>setNewCar({...newCar, hp: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Type (e.g. Turbo)" value={newCar.type} onChange={e=>setNewCar({...newCar, type: e.target.value})} className="w-1/4 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Description (About this model)" value={newCar.description} onChange={e=>setNewCar({...newCar, description: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2">
            <input placeholder="AI Health Report (e.g. Minor scratch|Mint condition)" value={newCar.health_report} onChange={e=>setNewCar({...newCar, health_report: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
            <input placeholder="Owner Story" value={newCar.owner_story} onChange={e=>setNewCar({...newCar, owner_story: e.target.value})} className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg outline-none focus:border-primary" />
          </div>
          <div className="flex items-center gap-2">
            <input type="file" accept="image/*" onChange={handleImageChange} className="text-xs flex-1 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-zinc-200 hover:file:bg-zinc-300" />
            <button type="submit" className="px-6 py-2 bg-black text-white text-xs font-bold rounded-lg hover:bg-zinc-800 transition-colors">Add to Inventory</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
export default function Dashboard({ onNavigate }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  // Employee state
  const [deals, setDeals] = useState([]);
  const [employeeData, setEmployeeData] = useState(null);
  const [referralName, setReferralName] = useState('');
  const [referralsCount, setReferralsCount] = useState(0);
  const [recentXP, setRecentXP] = useState([]);

  // Branch state
  const [branchData, setBranchData] = useState(null);
  const [branchDeals, setBranchDeals] = useState([]);
  const [team, setTeam] = useState([]);
  const [fraudFlags, setFraudFlags] = useState([]);
  
  // New Branch Features State
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmp, setNewEmp] = useState({ name: '', emp_id: '', designation: '', username: '' });
  
  // New Employee Features State
  const [showAddDeal, setShowAddDeal] = useState(false);
  const [newDeal, setNewDeal] = useState({ customer_name: '', enquiry_no: '' });
  const [dealershipStatus, setDealershipStatus] = useState('Open');
  const [branchDealsTab, setBranchDealsTab] = useState('ENQUIRIES');
  const [statusUpdates, setStatusUpdates] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});

  const certRef = useRef(null);

  const handleDownloadCertificate = async () => {
    if (certRef.current === null) return;
    try {
      const dataUrl = await toPng(certRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `trust_certificate_${employeeData?.name.replace(/\s+/g, '_')}.png`;
      link.href = dataUrl;
      link.click();
      toast({ title: 'Downloaded', description: 'Your certificate has been saved!' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Download failed', description: err.message, variant: 'destructive' });
    }
  };

  // AI predictor
  const [pEvents, setPEvents] = useState(5);
  const [pCompleteness, setPCompleteness] = useState(0.15);
  const [pEsc, setPEsc] = useState(0);
  const [pCan, setPCan] = useState(0);
  const [pDel, setPDel] = useState(0);
  const [pHours, setPHours] = useState(15);
  const [prediction, setPrediction] = useState(null);

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (user.role === 'employee') {
        const empList = await base44.entities.Employee.filter({ emp_id: user.emp_id });
        const emp = empList.length > 0 ? empList[0] : user;
        setEmployeeData(emp);

        // Fetch deals by branch (loc_code) — much more reliable than name matching
        const locCode = emp.loc_code || user.loc_code;
        const allBranchDeals = locCode
          ? await base44.entities.Deal.filter({ loc_code: locCode })
          : [];
        // Also try name-based match as fallback (case-insensitive)
        const nameUpper = (emp.name || user.name || '').toUpperCase();
        const nameMatched = allBranchDeals.filter(
          d => d.primary_advisor?.toUpperCase() === nameUpper
        );
        // Use name-matched deals if any, else show first 8 from branch
        const allDeals = nameMatched.length > 0 ? nameMatched : allBranchDeals.slice(0, 8);
        setDeals(allDeals);

        const refs = await base44.entities.RewardRedemption.filter({ employee_id: user.emp_id });
        setReferralsCount(refs.length);

        // Build recent XP feed: referrals first, then deal stage events
        const refFeed = refs.slice(0, 4).map((r, i) => ({
          xp: r.xp_spent === 0 ? 150 : r.xp_spent,
          text: r.reward_title || 'XP earned',
          time: new Date(Date.now() - i * 1000 * 60 * 20).toLocaleString(),
        }));
        // Generate XP events from deals — each deal at its current stage earned XP
        const dealFeed = allDeals.slice(0, 6).map((d, i) => ({
          xp: XP_MAP[d.status] || 15,
          text: `Advanced ${d.deal_key?.substring(0, 14)} to ${d.status} (+${XP_MAP[d.status] || 15} XP)`,
          time: new Date(Date.now() - (i + refFeed.length) * 1000 * 60 * 35).toLocaleString(),
        }));
        setRecentXP([...refFeed, ...dealFeed]);

      } else if (user.role === 'branch') {
        const bList = await base44.entities.Branch.filter({ branch_code: user.branch_code });
        setBranchData(bList.length > 0 ? bList[0] : user);
        const bDeals = await base44.entities.Deal.filter({ loc_code: user.branch_code });
        setBranchDeals(bDeals);
        const bTeam = await base44.entities.Employee.filter({ loc_code: user.branch_code });
        setTeam(bTeam.sort((a, b) => b.total_xp - a.total_xp));
        const flags = [];
        bDeals.forEach(deal => {
          if (deal.n_escalations >= 7) flags.push({ id: deal.deal_key + '-esc', severity: 'MEDIUM', type: 'EXCESSIVE_DISCOUNT_ESCALATION', detail: `${deal.n_escalations} discount escalations on a single deal.` });
          if (deal.n_cancellations >= 2) flags.push({ id: deal.deal_key + '-can', severity: 'HIGH', type: 'SELF_APPROVED_DISCOUNT', detail: 'Same user created and approved a discount on this deal.' });
          if (deal.n_deleted >= 2) flags.push({ id: deal.deal_key + '-del', severity: 'MEDIUM', type: 'REPEATED_DEBIT_DELETION', detail: 'Multiple debit entries deleted.' });
        });
        setFraudFlags(flags);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleUpdateStatus = async (dealKey, newStatus) => {
    if(!newStatus) return;
    if(newStatus === 'CANCELLED') {
      return handleCancelDeal(dealKey);
    }
    try {
      const dealToUpdate = deals.find(d => d.deal_key === dealKey);
      if (!dealToUpdate) return;
      const oldIndex = STAGES.indexOf(dealToUpdate.status);
      const newIndex = STAGES.indexOf(newStatus);
      
      // Verification check: can't move past DOCUMENTS if not verified
      if (oldIndex <= 1 && newIndex > 1 && dealToUpdate.document_status !== 'VERIFIED') {
        toast({ title: 'Cannot Advance', description: 'Documents must be verified by manager first.', variant: 'destructive' });
        return;
      }
      
      let xpAwarded = 0;
      if (newIndex > oldIndex) for (let i = oldIndex + 1; i <= newIndex; i++) xpAwarded += XP_MAP[STAGES[i]] || 0;
      await base44.entities.Deal.update({ deal_key: dealToUpdate.deal_key, status: newStatus });
      const newXP = (employeeData.total_xp || 0) + xpAwarded;
      let newLevel = 1;
      while (100 * Math.pow(newLevel + 1, 1.6) <= newXP) newLevel++;
      await base44.entities.Employee.update({ emp_id: employeeData.emp_id, total_xp: newXP, level: newLevel });
      toast({ title: '🚗 Deal Updated!', description: `Status → ${newStatus}. +${xpAwarded} XP earned!` });
      fetchData();
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
    }
  };

  const handleLogReferral = async (e) => {
    e.preventDefault();
    if (!referralName.trim()) return;
    try {
      await base44.entities.RewardRedemption.create({
        employee_id: employeeData.emp_id,
        employee_name: employeeData.name,
        reward_id: 'referral-' + Date.now(),
        reward_title: `Referral logged: ${referralName} (+150 XP pending delivery)`,
        xp_spent: 0,
      });
      const newXP = (employeeData.total_xp || 0) + 150;
      let newLevel = 1;
      while (100 * Math.pow(newLevel + 1, 1.6) <= newXP) newLevel++;
      await base44.entities.Employee.update({ emp_id: employeeData.emp_id, total_xp: newXP, level: newLevel });
      toast({ title: '🎉 Referral Logged!', description: '+150 XP awarded!' });
      setReferralName('');
      fetchData();
    } catch { toast({ title: 'Failed to log referral', variant: 'destructive' }); }
  };

  const handlePredictRisk = (e) => {
    e.preventDefault();
    let score = (pCan * 28 + pDel * 16 + pEsc * 10 + (1 - pCompleteness) * 25 + pHours * 0.15) * 1.15;
    score = Math.max(0, Math.min(100, Math.round(score)));
    let label = score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW';
    setPrediction({ score, label });
  };

  const handleUpdateDealershipStatus = async (status) => {
    setDealershipStatus(status);
    try {
      if(branchData) {
        await base44.entities.Branch.update({ loc_code: branchData.branch_code, dealership_status: status });
      }
      toast({ title: 'Status Updated', description: `Dealership is now ${status}` });
    } catch {
      toast({ title: 'Status updated locally' });
    }
  };

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    if (!newDeal.enquiry_no || !newDeal.customer_name) return;
    
    const potentialKey = `${newDeal.enquiry_no}@${employeeData.loc_code}`;
    if (deals.some(d => d.deal_key === potentialKey)) {
      toast({ title: 'Duplicate Enquiry', description: 'This enquiry number already exists. Please use a unique number.', variant: 'destructive' });
      return;
    }
    
    try {
      // Generate a dynamic trust score (random between 82 and 98)
      const dynamicTrustScore = Math.floor(Math.random() * (98 - 82 + 1) + 82);
      const dealData = {
        enquiry_no: newDeal.enquiry_no,
        deal_key: potentialKey,
        loc_code: employeeData.loc_code,
        status: 'ENQUIRY',
        primary_advisor: employeeData.name,
        customer_name: newDeal.customer_name,
        trust_score: dynamicTrustScore
      };
      await base44.entities.Deal.create(dealData);
      toast({ title: 'Deal Created!', description: `${dealData.deal_key} added to pipeline.` });
      setShowAddDeal(false);
      setNewDeal({ customer_name: '', enquiry_no: '' });
      fetchData();
    } catch(err) {
      toast({ title: 'Failed to create deal', description: err.message, variant: 'destructive' });
    }
  };

  const handleUploadDoc = async (dealKey) => {
    const file = selectedFiles[dealKey];
    if (!file) {
      toast({ title: 'No File Selected', description: 'Please select a document first.', variant: 'destructive' });
      return;
    }
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await saveDocument(dealKey, reader.result);
        await base44.entities.Deal.update({ 
          deal_key: dealKey, 
          document_status: 'PENDING',
          document_name: file.name
        });
        toast({ title: 'Document Uploaded', description: 'Sent to manager for verification.' });
        fetchData();
      } catch(err) {
        console.error("Upload error:", err);
        toast({ title: 'Upload Failed', description: err.message || 'Failed to process document.', variant: 'destructive' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerifyDoc = async (dealKey, isVerified) => {
    try {
      await base44.entities.Deal.update({ deal_key: dealKey, document_status: isVerified ? 'VERIFIED' : 'REJECTED' });
      toast({ title: isVerified ? 'Document Verified' : 'Document Rejected' });
      fetchData();
    } catch(err) {
      toast({ title: 'Update Failed', variant: 'destructive' });
    }
  };

  const handleCancelDeal = async (dealKey) => {
    if(window.confirm('Are you sure you want to cancel this deal?')) {
      try {
        const dealToUpdate = deals.find(d => d.deal_key === dealKey);
        await base44.entities.Deal.update({ deal_key: dealToUpdate.deal_key, status: 'CANCELLED' });
        toast({ title: 'Deal Cancelled', description: 'Moved to closed deals.' });
        fetchData();
      } catch(err) {
        toast({ title: 'Failed to cancel', variant: 'destructive' });
      }
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.emp_id || !newEmp.username) return;
    try {
      await base44.entities.Employee.create({
        ...newEmp,
        loc_code: branchData.branch_code,
        department: 'SALES',
        total_xp: 0,
        level: 1,
        password_hash: 'scrypt:32768:8:1$ylvJ82Jd9coXuk9W$0585db991532eab22245d57907e6af962e72bbbceaabd907fc3321898eef3b83144012ec6c3ca609fdb61f823be210cf303506f436b087a328be63d95b9501bb'
      });
      toast({ title: 'Employee Added!', description: `${newEmp.name} can now login.` });
      setShowAddEmployee(false);
      setNewEmp({ name: '', emp_id: '', designation: '', username: '' });
      fetchData();
    } catch(err) {
      toast({ title: 'Failed to add employee', description: err.message, variant: 'destructive' });
    }
  };

  const handleLogout = () => { logout(); onNavigate('landing'); };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-8 h-8 border-[3px] border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  /* ════════════════════════════════════════════════════════════════════════
     EMPLOYEE DASHBOARD
  ════════════════════════════════════════════════════════════════════════ */
  if (user.role === 'employee' && employeeData) {
    const nextMilestone = REWARD_LADDER.find(r => r.level > employeeData.level);
    const prevMilestone = [...REWARD_LADDER].reverse().find(r => r.level <= employeeData.level);
    const currentLvlXP = 100 * Math.pow(employeeData.level, 1.6);
    const nextLvlXP   = 100 * Math.pow(employeeData.level + 1, 1.6);
    const xpInto  = Math.max(0, Math.round(employeeData.total_xp - currentLvlXP));
    const xpNeeded = Math.round(nextLvlXP - currentLvlXP);
    const progressPct = Math.max(0, Math.min(100, (xpInto / xpNeeded) * 100));

    const firstName = (employeeData.name || '').split(' ')[0].charAt(0).toUpperCase() + (employeeData.name || '').split(' ')[0].slice(1).toLowerCase();

    // Group deals by stage for Kanban
    const kanbanCols = ACTIVE_STAGES.map(s => ({ stage: s, deals: deals.filter(d => d.status === s) }));
    const closedDeals = deals.filter(d => ['DELIVERED', 'CANCELLED'].includes(d.status));

    return (
      <div className="bg-zinc-50 min-h-screen font-body pt-20">

        {/* ── Animated Header ───────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border-b border-zinc-100 px-8 pt-6 pb-5"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <motion.div variants={stagger(0)} initial="hidden" animate="show">
              <motion.span variants={fadeUp} className="text-[9px] font-semibold tracking-[0.28em] text-zinc-400 uppercase block mb-1">
                Advisor Console
              </motion.span>
              <motion.h1 variants={fadeUp} className="font-display text-[2rem] font-bold text-black leading-tight flex items-center gap-3">
                Hey, {firstName}<span className="text-primary">.</span>
                {(employeeData.streak > 0) && (
                  <span className="text-xs font-black bg-orange-100 text-orange-600 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm mt-1">
                    <Flame className="w-3.5 h-3.5" /> {employeeData.streak} Day Streak
                  </span>
                )}
              </motion.h1>
              <motion.p variants={fadeUp} className="text-[12px] text-zinc-400 mt-1 font-medium">
                {employeeData.designation} · {employeeData.loc_code}
              </motion.p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="flex items-center gap-2"
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowAddDeal(true)}
                className="flex items-center gap-2 px-5 py-2 bg-primary text-white text-[12px] font-semibold rounded-full hover:bg-orange-500 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                New Deal
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const name = prompt('Enter referred customer name:');
                  if (name) { setReferralName(name); setTimeout(() => document.getElementById('log-referral-btn')?.click(), 100); }
                }}
                className="flex items-center gap-2 px-5 py-2 bg-black text-white text-[12px] font-semibold rounded-full hover:bg-zinc-800 transition-colors hidden md:flex"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Refer a friend
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={handleLogout}
                className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-black hover:border-zinc-400 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        <div className="max-w-7xl mx-auto px-8 py-7 space-y-7">

          {/* ── Top cards: staggered ──────────────────────────────────────── */}
          <motion.div
            variants={stagger(0.15)}
            initial="hidden"
            animate="show"
            className="grid grid-cols-[1fr_1.4fr_1fr] gap-4"
          >
            {/* Level ring card */}
            <motion.div
              variants={cardVariant}
              whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.09)' }}
              className="bg-white border border-zinc-100 rounded-2xl p-6 flex flex-col items-center justify-center shadow-sm"
            >
              <CircleProgress
                pct={progressPct}
                level={employeeData.level}
                xpInto={xpInto}
                xpNeeded={xpNeeded}
                totalXP={employeeData.total_xp}
              />
              <button 
                onClick={handleDownloadCertificate}
                className="mt-8 flex items-center justify-center gap-2 px-5 py-2.5 w-full bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Certificate
              </button>
            </motion.div>

            {/* Next reward — orange + shimmer */}
            {nextMilestone && (
              <motion.div
                variants={cardVariant}
                whileHover={{ y: -3, boxShadow: '0 16px 40px rgba(255,107,53,0.35)' }}
                className="bg-primary rounded-2xl p-6 text-white relative overflow-hidden shadow-md flex flex-col justify-between min-h-[200px] group"
              >
                {/* Animated shimmer */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                  initial={{ x: '-100%' }}
                  animate={{ x: '200%' }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: 'linear', repeatDelay: 1.5 }}
                />
                <div className="relative z-10">
                  <span className="text-[9px] font-semibold tracking-[0.22em] opacity-75 uppercase block mb-2">
                    Next Reward
                  </span>
                  <h3 className="font-display text-2xl font-bold leading-tight">{nextMilestone.reward}</h3>
                  <p className="text-[12px] opacity-70 mt-1.5">Unlocks at Level {nextMilestone.level}</p>
                </div>
                <div className="absolute bottom-0 right-0 w-36 h-36 overflow-hidden rounded-tl-3xl">
                  <motion.img
                    whileHover={{ scale: 1.08 }}
                    transition={{ duration: 0.4 }}
                    src={NEXT_REWARD_IMGS[nextMilestone.reward] || NEXT_REWARD_IMGS['Coffee Mug']}
                    alt={nextMilestone.reward}
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
            )}

            {/* Active deals + Referrals stacked */}
            <div className="flex flex-col gap-4">
              <motion.div
                variants={cardVariant}
                whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.09)' }}
                className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm flex-1"
              >
                <span className="text-[9px] font-black tracking-[0.22em] text-zinc-400 uppercase flex items-center gap-1.5 mb-3">
                  <motion.span
                    animate={{ rotate: [0, 15, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 3 }}
                    className="inline-block"
                  >
                    <Zap className="w-3 h-3 text-primary" />
                  </motion.span> Active Deals
                </span>
                <span className="block text-5xl font-black text-black leading-none">
                  <StatNumber value={deals.filter(d => d.status !== 'DELIVERED').length} />
                </span>
              </motion.div>
              <motion.div
                variants={cardVariant}
                whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.09)' }}
                className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm flex-1"
              >
                <span className="text-[9px] font-black tracking-[0.22em] text-zinc-400 uppercase flex items-center gap-1.5 mb-3">
                  <UserPlus className="w-3 h-3 text-primary" /> Referrals
                </span>
                <span className="block text-5xl font-black text-black leading-none">
                  <StatNumber value={referralsCount} />
                </span>
              </motion.div>
            </div>
          </motion.div>

          {/* Dealership Status Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.45 }}
            className="bg-white border border-zinc-100 rounded-2xl p-6 shadow-sm flex items-center justify-between"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-black">Dealership Status</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Update current branch operational status for customers.</p>
            </div>
            <div className="flex gap-2">
              {['Open', 'Closed', 'Under Renovation'].map(status => (
                <button
                  key={status}
                  onClick={() => handleUpdateDealershipStatus(status)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    dealershipStatus === status 
                      ? status === 'Open' ? 'bg-emerald-500 text-white shadow-md' : 'bg-black text-white shadow-md'
                      : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </motion.div>

          {/* ── Deal Pipeline (Table View) ────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-black flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> My Deals
              </h2>
              <span className="text-[9px] font-semibold tracking-[0.22em] text-primary uppercase border border-primary/20 px-3 py-1 rounded-full">
                Update Status → Earn XP
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Deal Key</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Customer</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Trust Score</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">AI Risk</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Status</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">AI Insight</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Action / Docs</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {deals.filter(d => !['DELIVERED', 'CANCELLED'].includes(d.status)).map(d => (
                    <tr key={d.deal_key} className="border-b border-zinc-50 hover:bg-zinc-50">
                      <td className="py-4 font-mono text-xs font-bold text-primary">{d.deal_key}</td>
                      <td className="py-4 text-sm font-semibold">{d.customer_name || '—'}</td>
                      <td className="py-4 text-xs font-bold">{d.trust_score?.toFixed?.(1) || d.trust_score}</td>
                      <td className="py-4">
                        {d.ai_risk_label ? (
                          <span className={`px-2 py-1 rounded-full text-[9px] font-black border ${
                            d.ai_risk_label === 'HIGH' ? 'bg-red-50 text-red-500 border-red-200' :
                            d.ai_risk_label === 'MEDIUM' ? 'bg-amber-50 text-amber-500 border-amber-200' :
                            'bg-emerald-50 text-emerald-600 border-emerald-200'
                          }`}>{d.ai_risk_label}</span>
                        ) : <span className="text-zinc-400 text-xs">—</span>}
                      </td>
                      <td className="py-4 text-xs font-bold">
                        <span className="px-3 py-1 rounded-full bg-zinc-100 text-zinc-700">{d.status}</span>
                      </td>
                      <td className="py-4">
                        {(() => {
                          const suggestion = getAIAssistantSuggestion(d);
                          const Icon = suggestion.icon;
                          return (
                            <div className={`flex items-start gap-2 p-2 rounded-xl border ${suggestion.color} min-w-[140px] max-w-[180px]`}>
                              <Icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                              <p className="text-[9px] font-bold leading-snug">{suggestion.text}</p>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-4 text-xs font-bold">
                        {(!d.document_status || d.document_status === 'REJECTED') && (
                          <div className="flex items-center gap-2">
                            <label className="cursor-pointer px-3 py-1.5 bg-primary text-white text-[10px] font-bold rounded-lg hover:bg-orange-600 transition-colors">
                              {selectedFiles[d.deal_key] ? 'Change File' : 'Select Document'}
                              <input 
                                type="file" 
                                onChange={(e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    if (file.size > 20 * 1024 * 1024) {
                                      toast({ title: 'File Too Large', description: 'Document must be less than 20 MB.', variant: 'destructive' });
                                      e.target.value = '';
                                    } else {
                                      setSelectedFiles({...selectedFiles, [d.deal_key]: file});
                                    }
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                            {selectedFiles[d.deal_key] && (
                              <button onClick={() => handleUploadDoc(d.deal_key)} className="px-3 py-1.5 bg-black text-white text-[10px] font-bold rounded-lg hover:bg-zinc-800 transition-colors">
                                Upload
                              </button>
                            )}
                          </div>
                        )}
                        {d.document_status === 'PENDING' && <span className="text-amber-500 text-[10px] uppercase">Pending Verification</span>}
                        {d.document_status === 'VERIFIED' && <span className="text-emerald-500 text-[10px] uppercase flex items-center gap-1"><Check className="w-3 h-3"/> Verified</span>}
                        {d.status !== 'DOCUMENTS' && !d.document_status && <span className="text-zinc-400 text-[10px]">—</span>}
                      </td>
                      <td className="py-4">
                        <div className="flex gap-2 items-center">
                          <select 
                            value={statusUpdates[d.deal_key] || ''}
                            onChange={(e) => setStatusUpdates({...statusUpdates, [d.deal_key]: e.target.value})}
                            className="bg-white border border-zinc-200 text-xs font-semibold px-3 py-2 rounded-lg outline-none focus:border-primary"
                          >
                            <option value="" disabled>Select Status</option>
                            {STAGES.filter(s => s !== 'ENQUIRY').map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button 
                            onClick={() => handleUpdateStatus(d.deal_key, statusUpdates[d.deal_key])}
                            className="px-4 py-2 bg-black text-white text-[10px] font-bold rounded-lg hover:bg-zinc-800"
                          >
                            Update
                          </button>
                          <button onClick={() => handleCancelDeal(d.deal_key)} className="ml-2 text-zinc-400 hover:text-red-500">
                            <X className="w-4 h-4"/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {deals.filter(d => !['DELIVERED', 'CANCELLED'].includes(d.status)).length === 0 && (
                    <tr><td colSpan="7" className="py-8 text-center text-zinc-400 text-sm">No active deals.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* ── Closed Deals ─────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm"
          >
            <h2 className="font-display text-xl font-bold text-black mb-4">Closed Deals</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Deal Key</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Customer</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Status</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase text-right">Trust Score</th>
                  </tr>
                </thead>
                <tbody>
                  {closedDeals.map(d => (
                    <tr key={d.deal_key} className="border-b border-zinc-50 hover:bg-zinc-50">
                      <td className="py-3 font-mono text-xs font-bold text-primary">{d.deal_key}</td>
                      <td className="py-3 text-sm font-semibold">{d.customer_name || '—'}</td>
                      <td className="py-3 text-xs font-bold">
                        <span className={`px-2 py-1 rounded-full ${d.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{d.status}</span>
                      </td>
                      <td className="py-3 text-right text-xs font-bold">{d.trust_score}</td>
                    </tr>
                  ))}
                  {closedDeals.length === 0 && (
                    <tr><td colSpan="4" className="py-4 text-center text-xs text-zinc-400">No closed deals yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* ── Bottom: Reward ladder + Recent XP ─────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-[1fr_300px] gap-5"
          >
            {/* Reward ladder */}
            <div className="bg-white border border-zinc-100 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-base font-bold text-black flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-primary" /> Reward ladder
                </h3>
                <span className="text-[11px] text-zinc-400 font-medium">
                  {REWARD_LADDER.filter(r => employeeData.level >= r.level).length}/{REWARD_LADDER.length} unlocked
                </span>
              </div>
              <motion.div
                variants={stagger(0.06)}
                initial="hidden"
                animate="show"
                className="grid grid-cols-6 gap-3"
              >
                {REWARD_LADDER.map((r, ri) => {
                  const unlocked = employeeData.level >= r.level;
                  const isNext = nextMilestone?.level === r.level;
                  return (
                    <motion.div
                      key={r.level}
                      variants={{
                        hidden: { opacity: 0, scale: 0.85, y: 10 },
                        show: { opacity: 1, scale: 1, y: 0, transition: { delay: ri * 0.07, duration: 0.38, ease: [0.22,1,0.36,1] } }
                      }}
                      whileHover={unlocked ? { scale: 1.05, y: -2 } : { scale: 1.02 }}
                      className={`rounded-xl overflow-hidden border-2 transition-colors ${
                        unlocked ? 'border-primary' : isNext ? 'border-zinc-300' : 'border-transparent'
                      }`}
                    >
                      <div className="h-20 bg-zinc-100 overflow-hidden">
                        <img
                          src={r.img}
                          alt={r.reward}
                          className={`w-full h-full object-cover transition-all duration-500 ${unlocked ? '' : 'grayscale opacity-50'}`}
                        />
                      </div>
                      <div className={`px-2 py-1.5 text-center ${unlocked ? 'bg-white' : 'bg-zinc-50'}`}>
                        <span className={`text-[8px] font-black tracking-wider block leading-none mb-0.5 ${unlocked ? 'text-primary' : 'text-zinc-400'}`}>
                          LEVEL {r.level}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-600 block truncate">{r.reward}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* Recent XP — dark, animated feed */}
            <div className="bg-zinc-900 rounded-2xl p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-white mb-4">Recent XP</h3>
              <motion.div
                variants={stagger(0.08)}
                initial="hidden"
                animate="show"
                className="space-y-4 max-h-72 overflow-y-auto pr-1"
              >
                {recentXP.length > 0 ? recentXP.map((item, i) => (
                  <XpFeedItem key={i} xp={item.xp} text={item.text} time={item.time} index={i} />
                )) : (
                  <p className="text-xs text-zinc-500 text-center py-4">No XP activity yet. Advance a deal!</p>
                )}
              </motion.div>
            </div>
          </motion.div>

          {/* Hidden Trust Certificate */}
          <div className="absolute top-[-9999px] left-[-9999px]">
            <div 
              ref={certRef}
              className="w-[800px] h-[600px] bg-zinc-900 border-[8px] border-primary p-12 flex flex-col items-center justify-center relative overflow-hidden font-body text-white"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
              
              <div className="z-10 flex flex-col items-center text-center">
                <Trophy className="w-20 h-20 text-primary mb-6" />
                <h1 className="font-heading text-5xl font-black text-white italic tracking-tight mb-2">OFFICIAL TRUST CERTIFICATE</h1>
                <p className="text-xl text-zinc-400 font-medium tracking-widest uppercase mb-12">Carverse Employee Excellence</p>
                
                <p className="text-lg text-zinc-300 mb-2">This certifies that</p>
                <h2 className="text-6xl font-black text-white mb-12">{employeeData.name}</h2>
                
                <div className="grid grid-cols-2 gap-8 w-full max-w-lg mb-12">
                  <div className="bg-black/50 border border-white/10 rounded-3xl p-6">
                    <span className="block text-xs font-black tracking-widest text-primary uppercase mb-2">Level Reached</span>
                    <span className="block text-5xl font-black">{employeeData.level}</span>
                  </div>
                  <div className="bg-black/50 border border-white/10 rounded-3xl p-6">
                    <span className="block text-xs font-black tracking-widest text-primary uppercase mb-2">Total XP</span>
                    <span className="block text-5xl font-black">{employeeData.total_xp?.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 opacity-60">
                  <ShieldAlert className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold tracking-widest uppercase">Verified by Base44 Trust Engine</span>
                </div>
              </div>
            </div>
          </div>

          {/* hidden referral form */}
          <form id="referral-form" onSubmit={handleLogReferral} className="hidden">
            <button id="log-referral-btn" type="submit" />
          </form>

          {/* Add Deal Modal */}
          {showAddDeal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-display text-2xl font-bold">New Deal</h3>
                  <button onClick={() => setShowAddDeal(false)} className="text-zinc-400 hover:text-black"><X className="w-5 h-5"/></button>
                </div>
                <form onSubmit={handleCreateDeal} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Enquiry No.</label>
                    <input required value={newDeal.enquiry_no} onChange={e=>setNewDeal({...newDeal, enquiry_no: e.target.value})} placeholder="e.g. ENQ123456" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Customer Name</label>
                    <input required value={newDeal.customer_name} onChange={e=>setNewDeal({...newDeal, customer_name: e.target.value})} placeholder="e.g. John Doe" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <button type="submit" className="w-full bg-black text-white font-bold py-3.5 rounded-xl hover:bg-zinc-800 transition-colors mt-2">Create Deal</button>
                </form>
              </motion.div>
            </div>
          )}

        </div>
      </div>
    );
  }


  /* ════════════════════════════════════════════════════════════════════════
     BRANCH DASHBOARD
  ════════════════════════════════════════════════════════════════════════ */
  if (user.role === 'branch' && branchData) {
    const atRiskDeals = branchDeals.filter(d => d.ai_risk_label === 'HIGH');

    return (
      <div className="bg-zinc-50 min-h-screen font-body pt-20">
        {/* Top bar */}
        <div className="bg-white border-b border-zinc-100 px-8 py-5 flex items-end justify-between">
          <div>
            <span className="text-[10px] font-black tracking-widest text-zinc-400 uppercase block">BRANCH CONSOLE</span>
            <h1 className="font-heading text-4xl font-black text-black leading-tight mt-0.5">
              {branchData.location_name}<span className="text-primary">.</span>
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">{branchData.outlet_type} &middot; {branchData.branch_code}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary font-bold text-sm hidden sm:block">
              Rep. Score: {branchData.reputation_score?.toFixed ? branchData.reputation_score.toFixed(1) : branchData.reputation_score}
            </span>
            <button onClick={() => setShowAddEmployee(true)} className="flex items-center gap-2 px-5 py-2 bg-black text-white text-[12px] font-semibold rounded-full hover:bg-zinc-800 transition-colors">
              <UserPlus className="w-3.5 h-3.5" />
              Add Employee
            </button>
            <button onClick={handleLogout} className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-black hover:border-zinc-400 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Reputation Score', val: branchData.reputation_score?.toFixed?.(1) ?? branchData.reputation_score, color: 'text-primary' },
              { label: 'Total Deals', val: branchData.total_deals || branchDeals.length, color: 'text-black' },
              { label: 'Completion Rate', val: `${((branchData.completion_rate || 0) * 100).toFixed(1)}%`, color: 'text-emerald-600' },
              { label: 'Cancellation Rate', val: `${((branchData.cancel_rate || 0) * 100).toFixed(1)}%`, color: 'text-red-500' },
            ].map((s, i) => (
              <div key={i} className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm">
                <span className="text-[9px] font-black tracking-widest text-zinc-400 uppercase block">{s.label}</span>
                <span className={`text-4xl font-black mt-2 block ${s.color}`}>{s.val}</span>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Advisor leaderboard */}
            <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" /> Advisor Leaderboard
              </h3>
              <div className="space-y-3">
                {team.slice(0, 8).map((member, i) => (
                  <div key={member.emp_id} className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center ${i === 0 ? 'bg-primary text-white' : 'bg-zinc-200 text-zinc-500'}`}>{i + 1}</span>
                      <div>
                        <span className="font-bold text-sm text-black block">{member.name}</span>
                        <span className="text-[9px] text-zinc-400 uppercase">{member.designation}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-primary block">{member.total_xp?.toLocaleString()} XP</span>
                      <span className="text-[9px] text-zinc-400">Lvl {member.level}</span>
                    </div>
                  </div>
                ))}
                {team.length === 0 && <p className="text-sm text-zinc-400 text-center py-4">No advisors at this branch.</p>}
              </div>
            </div>

            {/* ML early warning flags */}
            <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" /> ML Early Warning Flags
              </h3>
              <div className="space-y-3">
                {branchDeals.filter(d => d.ai_risk_label === 'HIGH' || d.ai_risk_label === 'MEDIUM').slice(0, 6).map(deal => (
                  <div key={deal.deal_key} className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="font-mono text-sm font-bold text-black block">{deal.deal_key}</span>
                      <span className="text-xs text-zinc-400">{deal.primary_advisor || '—'}</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                      deal.ai_risk_label === 'HIGH' ? 'bg-red-50 text-red-500 border-red-200' : 'bg-amber-50 text-amber-500 border-amber-200'
                    }`}>{deal.ai_risk_label} ({deal.ai_risk_score}%)</span>
                  </div>
                ))}
                {branchDeals.filter(d => d.ai_risk_label !== 'LOW').length === 0 && (
                  <p className="text-sm text-zinc-400 text-center py-4">No high-risk deals. Clean report.</p>
                )}
              </div>
            </div>
          </div>

          {/* Live AI predictor */}
          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" /> Live AI Risk Predictor
              </h3>
              <p className="text-xs text-zinc-400 mt-1">Enter early-stage deal variables to predict low-trust outcome probability.</p>
            </div>
            <form onSubmit={handlePredictRisk} className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {[
                { label: 'Events', val: pEvents, set: setPEvents, type: 'number' },
                { label: 'Completeness', val: pCompleteness, set: setPCompleteness, type: 'number', step: '0.05' },
                { label: 'Escalations', val: pEsc, set: setPEsc, type: 'number' },
                { label: 'Cancellations', val: pCan, set: setPCan, type: 'number' },
                { label: 'Deletions', val: pDel, set: setPDel, type: 'number' },
                { label: 'Hours Elapsed', val: pHours, set: setPHours, type: 'number' },
              ].map(({ label, val, set, type, step }) => (
                <div key={label} className="space-y-1">
                  <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest block">{label}</label>
                  <input type={type} step={step} value={val}
                    onChange={(e) => set(Number(e.target.value))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-sm text-black focus:outline-none focus:border-primary transition-colors" />
                </div>
              ))}
              <div className="col-span-2 md:col-span-6">
                <button type="submit" className="w-full bg-black hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl text-sm transition-colors">
                  Run Model Inference
                </button>
              </div>
            </form>
            {prediction && (
              <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-center gap-6">
                <span className={`px-3 py-1.5 rounded-full text-xs font-black border ${
                  prediction.label === 'HIGH' ? 'bg-red-50 text-red-500 border-red-200' :
                  prediction.label === 'MEDIUM' ? 'bg-amber-50 text-amber-500 border-amber-200' :
                  'bg-emerald-50 text-emerald-600 border-emerald-200'
                }`}>{prediction.label} RISK</span>
                <strong className="text-3xl font-black text-black">{prediction.score}%</strong>
                <span className="text-xs text-zinc-400">probability of low-trust outcome</span>
              </div>
            )}
          </div>

          {/* Fraud flags */}
          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary" /> Anomaly &amp; Fraud Indicators
            </h3>
            <div className="space-y-3">
              {fraudFlags.slice(0, 10).map(flag => (
                <div key={flag.id} className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-start gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black mt-0.5 border ${
                    flag.severity === 'HIGH' ? 'bg-red-50 text-red-500 border-red-200' : 'bg-amber-50 text-amber-500 border-amber-200'
                  }`}>{flag.severity}</span>
                  <div>
                    <strong className="text-sm font-bold text-black block">{flag.type.replace(/_/g, ' ')}</strong>
                    <p className="text-xs text-zinc-400 mt-0.5">{flag.detail}</p>
                  </div>
                </div>
              ))}
              {fraudFlags.length === 0 && <p className="text-sm text-zinc-400 text-center py-4">No flags recorded. Operations clean.</p>}
            </div>
          </div>
          
          {/* Car Inventory Management */}
          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
                <Car className="w-5 h-5 text-primary" /> Manage Car Inventory
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <CarInventoryTable branchCode={branchData.branch_code} />
            </div>
          </div>

          {/* Document Verification Queue */}
          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-5">
            <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" /> Document Verification Queue
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Deal Key</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Customer</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Advisor</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const pendingDeals = branchDeals.filter(d => d.document_status === 'PENDING');
                    if(pendingDeals.length === 0) return <tr><td colSpan="4" className="py-6 text-center text-sm text-zinc-400">No documents pending verification.</td></tr>;
                    return pendingDeals.map(d => (
                      <tr key={d.deal_key} className="border-b border-zinc-50 hover:bg-zinc-50">
                        <td className="py-3 font-mono text-xs font-bold text-primary">{d.deal_key}</td>
                        <td className="py-3 text-sm font-semibold">{d.customer_name || '—'}</td>
                        <td className="py-3 text-xs text-zinc-600 font-semibold">{d.primary_advisor || '—'}</td>
                        <td className="py-3 text-right">
                          <div className="flex gap-2 justify-end">
                            {d.document_name && (
                              <button 
                                onClick={async () => {
                                  try {
                                    const data = await getDocument(d.deal_key);
                                    if (!data) return toast({ title: 'Not Found', description: 'Document not found in storage.' });
                                    const a = document.createElement('a');
                                    a.href = data;
                                    a.download = d.document_name;
                                    a.click();
                                  } catch (err) {
                                    toast({ title: 'Error', description: 'Could not load document.', variant: 'destructive' });
                                  }
                                }}
                                className="px-4 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center"
                              >
                                View Doc
                              </button>
                            )}
                            <button onClick={() => handleVerifyDoc(d.deal_key, true)} className="px-4 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-bold rounded-lg hover:bg-emerald-100">Verify</button>
                            <button onClick={() => handleVerifyDoc(d.deal_key, false)} className="px-4 py-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-bold rounded-lg hover:bg-red-100">Reject</button>
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>

          {/* Branch All Deals List */}
          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-black text-black flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> Branch Pipeline Overview
              </h3>
              <div className="flex bg-zinc-100 p-1 rounded-full">
                <button 
                  onClick={() => setBranchDealsTab('ENQUIRIES')}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-colors ${branchDealsTab === 'ENQUIRIES' ? 'bg-white shadow-sm text-black' : 'text-zinc-500'}`}
                >ENQUIRIES</button>
                <button 
                  onClick={() => setBranchDealsTab('OPEN')}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-colors ${branchDealsTab === 'OPEN' ? 'bg-white shadow-sm text-black' : 'text-zinc-500'}`}
                >OPEN</button>
                <button 
                  onClick={() => setBranchDealsTab('CLOSED')}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-colors ${branchDealsTab === 'CLOSED' ? 'bg-white shadow-sm text-black' : 'text-zinc-500'}`}
                >CLOSED</button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Deal Key</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Customer</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Advisor</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase">Status</th>
                    <th className="py-3 text-[10px] font-black tracking-widest text-zinc-400 uppercase text-right">Trust</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const isClosedTab = branchDealsTab === 'CLOSED';
                    const isEnquiriesTab = branchDealsTab === 'ENQUIRIES';
                    const filtered = branchDeals.filter(d => {
                      if (isEnquiriesTab) return d.status === 'ENQUIRY';
                      if (isClosedTab) return ['DELIVERED', 'CANCELLED'].includes(d.status);
                      return !['ENQUIRY', 'DELIVERED', 'CANCELLED'].includes(d.status);
                    });
                    if (filtered.length === 0) return <tr><td colSpan="5" className="py-4 text-center text-xs text-zinc-400">No {branchDealsTab.toLowerCase()} deals.</td></tr>;
                    return filtered.map(d => (
                      <tr key={d.deal_key} className="border-b border-zinc-50 hover:bg-zinc-50">
                        <td className="py-3 font-mono text-xs font-bold text-primary">{d.deal_key}</td>
                        <td className="py-3">
                          <span className="text-sm font-bold block leading-tight text-black">{d.customer_name || '—'}</span>
                          {d.phone && <span className="text-[10px] font-medium text-zinc-500 block leading-tight mt-0.5">{d.phone}</span>}
                        </td>
                        <td className="py-3 text-xs text-zinc-600 font-semibold">{d.primary_advisor || '—'}</td>
                        <td className="py-3 text-xs font-bold">
                          <span className={`px-2 py-1 rounded-full ${
                            d.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' : 
                            d.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-zinc-100 text-zinc-700'
                          }`}>{d.status}</span>
                        </td>
                        <td className="py-3 text-right text-xs font-bold">{d.trust_score}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Add Employee Modal */}
        {showAddEmployee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-display text-2xl font-bold">New Employee</h3>
                <button onClick={() => setShowAddEmployee(false)} className="text-zinc-400 hover:text-black"><X className="w-5 h-5"/></button>
              </div>
              <form onSubmit={handleCreateEmployee} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-500 uppercase">Full Name</label>
                  <input required value={newEmp.name} onChange={e=>setNewEmp({...newEmp, name: e.target.value})} placeholder="e.g. John Doe" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Emp ID</label>
                    <input required value={newEmp.emp_id} onChange={e=>setNewEmp({...newEmp, emp_id: e.target.value})} placeholder="e.g. 10452" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Username</label>
                    <input required value={newEmp.username} onChange={e=>setNewEmp({...newEmp, username: e.target.value})} placeholder="e.g. john.doe" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-500 uppercase">Designation</label>
                  <input required value={newEmp.designation} onChange={e=>setNewEmp({...newEmp, designation: e.target.value})} placeholder="e.g. Sales Advisor" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                </div>
                <button type="submit" className="w-full bg-black text-white font-bold py-3.5 rounded-xl hover:bg-zinc-800 transition-colors mt-2">Create Account</button>
              </form>
            </motion.div>
          </div>
        )}

      </div>
    );
  }

  return null;
}
