import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Fuel, Shield, Gauge, Cog, IndianRupee, CheckCircle2, AlertTriangle, Heart, Sparkles, X, Send, MapPin } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import branchesData from '@/data/branches.json';

const GARAGE_CARS = [
  {
    id: 'grand-vitara',
    name: 'Grand Vitara',
    category: 'SUV FLAGSHIP',
    img: '/grand_vitara.jpeg',
    hp: '103',
    type: 'Hybrid',
    price: '₹10.70 – ₹19.96 Lakh',
    mileage: '19.38 – 27.97 km/l',
    engine: '1490 cc, Mild-Hybrid / Strong-Hybrid',
    safety: '5-Star GNCAP · 6 Airbags · ESP · Hill Hold · 360° Camera',
    features: 'Panoramic Sunroof · Head-Up Display · Ventilated Seats · Wireless CarPlay/Android Auto · ADAS Level 2',
    description: 'The Grand Vitara is Maruti Suzuki\'s flagship SUV, offering a strong-hybrid powertrain with class-leading fuel efficiency. With its bold road presence, premium cabin, and a comprehensive ADAS suite, it competes head-on with the Hyundai Creta and Kia Seltos. The strong-hybrid variant delivers an impressive 27.97 km/l, making it one of the most economical SUVs in India.',
  },
  {
    id: 'fronx',
    name: 'Fronx',
    category: 'URBAN CROSSOVER',
    img: '/fronxx.jpeg',
    hp: '89',
    type: 'Turbo',
    price: '₹7.51 – ₹13.04 Lakh',
    mileage: '20.01 – 28.51 km/l',
    engine: '998 cc Turbo-Petrol / 1197 cc Dual-Jet',
    safety: '5-Star GNCAP · 6 Airbags · ESP · Hill Hold Assist',
    features: 'HUD · 360° Camera · 9" Infotainment · Wireless Charging · Cruise Control · Connected Car Tech',
    description: 'The Fronx is a stylish coupe-SUV crossover that blends sporty design with practical everyday usability. Its 1.0L turbo-petrol engine paired with a 6-speed AT delivers punchy performance in city traffic while maintaining excellent highway efficiency. The aggressive design language, floating roof, and LED lighting make it a head-turner in the urban crossover segment.',
  },
  {
    id: 'baleno',
    name: 'Baleno',
    category: 'PREMIUM HATCH',
    img: '/baleno.jpeg',
    hp: '90',
    type: 'DualJet',
    price: '₹6.61 – ₹9.88 Lakh',
    mileage: '22.35 – 22.94 km/l',
    engine: '1197 cc Dual-Jet, Dual VVT',
    safety: '4-Star GNCAP · 6 Airbags · ESP · Rear Parking Sensors · ISOFIX',
    features: '9" SmartPlay Pro+ · 360° View Camera · HUD · Alexa Built-in · Auto-Folding Mirrors · Ambient Lighting',
    description: 'India\'s best-selling premium hatchback, the Baleno combines refinement with technology. The Dual-Jet engine with Idle Start-Stop delivers class-best efficiency. Its spacious 318L boot, connected car features, and Head-Up Display put it a segment above typical hatchbacks. Over 10 lakh units sold since launch — a testament to its reliability.',
  },
  {
    id: 'brezza',
    name: 'Brezza',
    category: 'COMPACT SUV',
    img: '/brezza.avif',
    hp: '103',
    type: 'Smart Hybrid',
    price: '₹8.34 – ₹14.14 Lakh',
    mileage: '17.38 – 20.15 km/l',
    engine: '1462 cc K15C Smart Hybrid',
    safety: '5-Star GNCAP · 6 Airbags · ESP · Hill Hold · TPMS',
    features: 'Electric Sunroof · 360° Camera · HUD · Wireless Charger · Arkamys Sound · UV-Cut Glass',
    description: 'The Brezza redefined the compact SUV segment in India and continues to dominate with over 8 lakh units sold. The 2024 model features the K15C Smart Hybrid engine, offering a balance of power and efficiency. Its muscular stance, high ground clearance, and robust build make it the go-to choice for buyers stepping up from hatchbacks to SUVs.',
  },
  {
    id: 'swift',
    name: 'Swift',
    category: 'ICONIC HATCH',
    img: '/swift.png',
    hp: '82',
    type: 'Z-Series',
    price: '₹6.49 – ₹9.64 Lakh',
    mileage: '24.80 – 25.75 km/l',
    engine: '1197 cc Z-Series, 3-Cylinder',
    safety: '4-Star GNCAP · 6 Airbags · ESP · Rear Parking Camera · ISOFIX',
    features: '9" Infotainment · Wireless CarPlay · Auto Climate · LED Projectors · Cruise Control · Idle S/S',
    description: 'The 4th-generation Swift is lighter, more efficient, and sharper than ever. Its all-new Z-Series 3-cylinder engine delivers 25+ km/l while the completely redesigned interior features a floating 9-inch touchscreen and modern switchgear. With over 30 lakh units sold in India, the Swift remains the benchmark for fun-to-drive hatchbacks under ₹10 lakh.',
  },
];

export default function Garage({ onNavigate }) {
  const [allCars, setAllCars] = useState(GARAGE_CARS);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeHue, setActiveHue] = useState('0deg');

  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', phone: '', branch: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiryForm.name || !enquiryForm.phone || !enquiryForm.branch) return;
    setIsSubmitting(true);

    // Generate random 5 digit enquiry number
    const enqNo = 'ENQ-' + Math.floor(10000 + Math.random() * 90000);
    // Route to selected branch
    const locCode = enquiryForm.branch;
    const dealKey = `${enqNo}@${locCode}`;
    const dynamicTrustScore = Math.floor(Math.random() * (98 - 75 + 1) + 75);

    try {
      await base44.entities.Deal.create({
        enquiry_no: enqNo,
        deal_key: dealKey,
        loc_code: locCode,
        status: 'ENQUIRY',
        customer_name: enquiryForm.name,
        phone: enquiryForm.phone,
        trust_score: dynamicTrustScore
      });
      setIsSubmitting(false);
      setShowEnquiry(false);
      setEnquiryForm({ name: '', phone: '', branch: '' });
      alert(`Success! Enquiry ${enqNo} sent to the branch manager.`);
    } catch (err) {
      setIsSubmitting(false);
      alert('Failed to send enquiry: ' + err.message);
    }
  };

  const getDealScore = (id) => {
    const hash = id.length + id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    const badges = [
      { text: "Great Deal", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
      { text: "Rare Find!", color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20" },
      { text: "Fair Price", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" }
    ];
    return badges[hash % badges.length];
  };

  useEffect(() => {
    setActiveHue('0deg');
  }, [selectedIdx]);

  useEffect(() => {
    let customCars = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('cars_inventory_')) {
        try {
          const inv = JSON.parse(localStorage.getItem(key)) || [];
          inv.forEach((car, index) => {
            // Only add custom cars that aren't the default ones
            if (car.model && !GARAGE_CARS.some(gc => gc.name.toLowerCase() === car.model.toLowerCase())) {
              customCars.push({
                id: `custom-${key}-${index}`,
                name: car.model,
                category: car.variant || 'CUSTOM',
                img: car.image || '/default-car.png', // Or fallback to a placeholder
                hp: car.hp || 'N/A',
                type: car.type || 'Custom',
                price: `₹${(car.price / 100000).toFixed(1)} Lakh`,
                mileage: car.mileage || 'N/A',
                engine: car.engine || 'N/A',
                safety: car.safety || 'Standard',
                features: car.features && car.features.length ? car.features.join(' · ') : 'Custom Features',
                description: car.description || `Custom inventory car available in ${car.color}. Stock: ${car.stock} units.`,
                health_report: car.health_report || '',
                owner_story: car.owner_story || '',
                loc_code: branchCode,
              });
            }
          });
        } catch (e) {
          console.error(e);
        }
      }
    }

    // Group custom cars by name and aggregate branch availability
    const uniqueCustomMap = new Map();
    customCars.forEach(c => {
      const nameKey = c.name.toLowerCase();
      if (!uniqueCustomMap.has(nameKey)) {
        uniqueCustomMap.set(nameKey, { ...c, all_branches: [c.loc_code] });
      } else {
        const existing = uniqueCustomMap.get(nameKey);
        if (!existing.all_branches.includes(c.loc_code)) {
          existing.all_branches.push(c.loc_code);
        }
      }
    });
    const uniqueCustom = Array.from(uniqueCustomMap.values());

    if (uniqueCustom.length > 0) {
      setAllCars([...GARAGE_CARS, ...uniqueCustom]);
    }
  }, []);

  const selected = allCars[selectedIdx] || allCars[0];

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
    <div className="min-h-screen bg-black text-white font-body pt-28 pb-32">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-8 md:px-16"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-12 text-left">
          <span className="text-[9px] font-black tracking-[0.3em] text-zinc-500 uppercase block mb-3">THE GARAGE</span>
          <h1 className="font-body text-5xl md:text-[72px] font-black text-white leading-[0.95] tracking-tight">
            Fleet on the <span className="font-heading italic font-normal text-primary">floor</span>.
          </h1>
          <p className="text-zinc-400 text-sm leading-relaxed max-w-md mt-5">
            Every car your advisors sell. Every trust score they earn. This is the CarVerse XP fleet.
          </p>
        </motion.div>

        {/* Main split layout */}
        <motion.div variants={itemVariants} className="flex flex-col lg:flex-row gap-8">

          {/* Left: Large hero car showcase */}
          <div className="flex-1 relative">
            <div className="relative bg-black rounded-3xl overflow-hidden border border-white/10" style={{ minHeight: '480px' }}>

              {/* Color Configurator */}
              <div className="absolute top-6 right-6 z-20 flex flex-col items-center gap-3">
                <span className="text-[8px] font-black tracking-widest uppercase text-white/50 bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/5 shadow-xl shadow-black/50">Paint Variants</span>
                <div className="flex flex-col gap-2.5 bg-black/40 backdrop-blur-md p-2.5 rounded-full border border-white/10 shadow-2xl shadow-black/50">
                  {[
                    { hue: '0deg', color: 'bg-zinc-200' },
                    { hue: '45deg', color: 'bg-emerald-500' },
                    { hue: '180deg', color: 'bg-blue-500' },
                    { hue: '300deg', color: 'bg-purple-500' },
                    { hue: '330deg', color: 'bg-rose-500' }
                  ].map((swatch, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveHue(swatch.hue)}
                      className={`w-6 h-6 rounded-full ${swatch.color} transition-all duration-300 ${activeHue === swatch.hue ? 'border-[3px] border-white scale-125 shadow-lg shadow-white/20' : 'border-2 border-transparent scale-100 opacity-50 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.img
                  key={selected.id}
                  src={selected.img}
                  alt={selected.name}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="w-full h-full object-cover absolute inset-0 transition-all duration-700 ease-out"
                  style={{ filter: `hue-rotate(${activeHue}) saturate(1.2)` }}
                />
              </AnimatePresence>
              {/* Gradient overlay at bottom for text legibility */}
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/70 to-transparent pointer-events-none" />

              {/* Car name overlay */}
              <div className="absolute bottom-0 left-0 p-8 z-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selected.id + '-label'}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="text-[9px] font-black tracking-[0.25em] text-primary uppercase block mb-1">{selected.category}</span>
                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none font-body">{selected.name}</h2>
                    <div className="flex gap-2 mt-4">
                      <span className="px-3 py-1 rounded-full bg-black/80 border border-white/15 text-[10px] font-bold text-white tracking-wider uppercase">{selected.hp} HP</span>
                      <span className="px-3 py-1 rounded-full bg-black/80 border border-white/15 text-[10px] font-bold text-white tracking-wider uppercase">{selected.type}</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right: Car selector list */}
          <div className="w-full lg:w-[340px] flex flex-col gap-3 flex-shrink-0">
            {allCars.map((car, idx) => (
              <motion.button
                key={car.id}
                onClick={() => setSelectedIdx(idx)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`flex items-center gap-4 p-3 rounded-2xl text-left transition-all duration-300 cursor-pointer group ${idx === selectedIdx
                  ? 'bg-zinc-900/80 border-2 border-primary shadow-lg shadow-primary/10'
                  : 'bg-zinc-900/40 border border-white/8 hover:bg-zinc-900/60 hover:border-white/15'
                  }`}
              >
                {/* Thumbnail */}
                <div className="w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-900">
                  <img src={car.img} alt={car.name} className="w-full h-full object-cover" />
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{car.name}</p>
                  <p className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">{car.category}</p>
                </div>
                {/* Arrow */}
                <ArrowUpRight className={`w-4 h-4 flex-shrink-0 transition-colors ${idx === selectedIdx ? 'text-primary' : 'text-zinc-600 group-hover:text-zinc-400'
                  }`} />
              </motion.button>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Car detail section — below the hero */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selected.id + '-detail'}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="max-w-7xl mx-auto px-8 md:px-16 mt-14"
        >
          {/* Price banner */}
          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-10 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase block">EX-SHOWROOM PRICE</span>
                {(() => {
                  const badge = getDealScore(selected.id);
                  return (
                    <span className={`text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full border ${badge.bg} ${badge.color} ${badge.border}`}>
                      <Sparkles className="w-2.5 h-2.5 inline-block mr-1 mb-0.5" />
                      {badge.text}
                    </span>
                  )
                })()}
              </div>
              <span className="text-2xl md:text-3xl font-black text-white tracking-tight font-body">{selected.price}</span>
            </div>
            <div className="h-10 w-px bg-white/10 hidden md:block" />
            <div>
              <span className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase block mb-1">MILEAGE</span>
              <span className="text-lg font-bold text-primary">{selected.mileage}</span>
            </div>

            {/* Enquiry Button */}
            <div className="ml-auto mt-4 md:mt-0">
              <button
                onClick={() => setShowEnquiry(true)}
                className="bg-primary hover:bg-orange-600 text-black px-6 py-3 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
              >
                I'm Interested
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Spec cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { icon: Cog, label: 'ENGINE', value: selected.engine },
              { icon: Shield, label: 'SAFETY', value: selected.safety },
              { icon: Gauge, label: 'FEATURES', value: selected.features },
              { icon: Fuel, label: 'POWERTRAIN', value: `${selected.hp} HP · ${selected.type}` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-zinc-900/60 border border-white/8 rounded-2xl p-5 space-y-3 hover:border-white/15 transition-colors">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase">{label}</span>
                </div>
                <p className="text-[13px] text-zinc-300 leading-relaxed font-medium">{value}</p>
              </div>
            ))}
          </div>

          {/* Availability (If stock > 1 across branches) */}
          {selected.all_branches && selected.all_branches.length > 1 && (
            <div className="bg-zinc-900/30 border border-primary/20 rounded-2xl p-5 mb-10 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-white mb-1">Available at Multiple Branches</p>
                <p className="text-xs text-zinc-400">This model is currently in stock at: <span className="text-primary font-bold">{selected.all_branches.join(', ')}</span></p>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="bg-zinc-900/30 border border-white/8 rounded-2xl p-6 md:p-8">
            <span className="text-[9px] font-black tracking-[0.25em] text-zinc-500 uppercase block mb-3">ABOUT THIS MODEL</span>
            <p className="text-sm text-zinc-400 leading-relaxed">{selected.description}</p>
          </div>

          {/* AI Health Report & Owner Story */}
          {(selected.health_report || selected.owner_story) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {selected.health_report && (
                <div className="bg-zinc-900/30 border border-emerald-500/20 rounded-2xl p-6 md:p-8 flex flex-col h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl" />
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    <span className="text-[9px] font-black tracking-[0.25em] text-emerald-500 uppercase">AI Health Report</span>
                  </div>
                  <div className="space-y-3">
                    {selected.health_report.split('|').map((item, i) => {
                      const isWarning = item.toLowerCase().includes('scratch') || item.toLowerCase().includes('dent') || item.toLowerCase().includes('wear');
                      return (
                        <div key={i} className="flex items-start gap-3">
                          {isWarning ? (
                            <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                          )}
                          <p className={`text-sm leading-relaxed ${isWarning ? 'text-amber-200' : 'text-emerald-100'}`}>{item.trim()}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
              {selected.owner_story && (
                <div className="bg-zinc-900/30 border border-purple-500/20 rounded-2xl p-6 md:p-8 flex flex-col h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl" />
                  <div className="flex items-center gap-2 mb-4">
                    <Heart className="w-4 h-4 text-purple-400" />
                    <span className="text-[9px] font-black tracking-[0.25em] text-purple-400 uppercase">Previous Owner's Story</span>
                  </div>
                  <p className="text-sm text-purple-100 leading-relaxed italic border-l-2 border-purple-500/30 pl-4">"{selected.owner_story}"</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Fixed glassmorphism fade */}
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

      {/* Enquiry Modal */}
      <AnimatePresence>
        {showEnquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEnquiry(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-zinc-900 border border-white/10 p-8 rounded-3xl max-w-md w-full relative z-10 shadow-2xl"
            >
              <button onClick={() => setShowEnquiry(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-2xl font-black text-white mb-2 font-heading italic">Send Enquiry</h3>
              <p className="text-sm text-zinc-400 mb-6">A sales advisor from the branch will reach out to you shortly regarding the {selected.name}.</p>

              <form onSubmit={handleEnquiry} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black tracking-widest text-zinc-500 uppercase mb-2">Your Name</label>
                  <input required placeholder="E.g. John Doe" value={enquiryForm.name} onChange={e => setEnquiryForm({ ...enquiryForm, name: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-widest text-zinc-500 uppercase mb-2">Phone Number</label>
                  <input required type="tel" placeholder="E.g. 9876543210" value={enquiryForm.phone} onChange={e => setEnquiryForm({ ...enquiryForm, phone: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-widest text-zinc-500 uppercase mb-2">Preferred Branch</label>
                  <select required value={enquiryForm.branch} onChange={e => setEnquiryForm({ ...enquiryForm, branch: e.target.value })} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors appearance-none">
                    <option value="" disabled>Select a branch</option>
                    {branchesData.filter(b => b.outlet_type?.includes('SHOWROOM')).map(b => (
                      <option key={b.loc_code} value={b.loc_code} className="bg-zinc-900 text-white">{b.location_name} ({b.loc_code})</option>
                    ))}
                  </select>
                </div>
                <button disabled={isSubmitting} type="submit" className="w-full mt-4 bg-white hover:bg-zinc-200 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                  {!isSubmitting && <Send className="w-4 h-4" />}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
