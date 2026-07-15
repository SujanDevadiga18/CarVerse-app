import React, { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Trophy, Gift, LogOut, Zap, Menu, X, User, ChevronRight } from "lucide-react";
import { getSession, clearSession } from "@/lib/session";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
    { icon: Trophy, label: "Leaderboard", to: "/leaderboard" },
    { icon: Gift, label: "Rewards", to: "/rewards" },
];

export default function DashboardLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const session = getSession();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        clearSession();
        navigate("/");
    };

    const displayName = session?.type === "employee" ? session.full_name : session?.branch_name || "User";
    const displayRole = session?.type === "employee" ? (session.designation || session.role) : "Branch";

    return (
        <div className="min-h-screen bg-[#FAFAF9] flex">
            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex w-64 flex-col bg-carverse-dark fixed inset-y-0 left-0 z-30">
                <div className="p-6">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-carverse-orange flex items-center justify-center">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-heading text-lg font-bold text-white">CarVerse<span className="text-carverse-orange">XP</span></span>
                    </Link>
                </div>

                <nav className="flex-1 px-3 mt-4">
                    {navItems.map(item => {
                        const active = location.pathname === item.to;
                        return (
                            <Link key={item.to} to={item.to} className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all ${active ? "bg-carverse-orange text-white" : "text-white/50 hover:bg-white/5 hover:text-white"}`}>
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium text-sm">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-carverse-orange/20 flex items-center justify-center">
                            <User className="w-5 h-5 text-carverse-orange" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{displayName}</p>
                            <p className="text-xs text-white/40 capitalize">{displayRole}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all w-full text-sm">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Mobile header */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-carverse-dark/95 backdrop-blur-xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-carverse-orange flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-heading text-base font-bold text-white">CarVerse<span className="text-carverse-orange">XP</span></span>
                </div>
                <button onClick={() => setSidebarOpen(true)} className="text-white">
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            {/* Mobile sidebar overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50 lg:hidden" onClick={() => setSidebarOpen(false)} />
                        <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 25 }} className="fixed inset-y-0 left-0 w-72 bg-carverse-dark z-50 lg:hidden p-4">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-xl bg-carverse-orange flex items-center justify-center">
                                        <Zap className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="font-heading text-lg font-bold text-white">CarVerse<span className="text-carverse-orange">XP</span></span>
                                </div>
                                <button onClick={() => setSidebarOpen(false)} className="text-white/50"><X className="w-5 h-5" /></button>
                            </div>
                            <nav>
                                {navItems.map(item => {
                                    const active = location.pathname === item.to;
                                    return (
                                        <Link key={item.to} to={item.to} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all ${active ? "bg-carverse-orange text-white" : "text-white/50 hover:bg-white/5 hover:text-white"}`}>
                                            <item.icon className="w-5 h-5" />
                                            <span className="font-medium text-sm">{item.label}</span>
                                            {active && <ChevronRight className="w-4 h-4 ml-auto" />}
                                        </Link>
                                    );
                                })}
                            </nav>
                            <div className="absolute bottom-4 left-4 right-4">
                                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all w-full text-sm">
                                    <LogOut className="w-4 h-4" /> Sign Out
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main content */}
            <main className="flex-1 lg:ml-64 pt-16 lg:pt-0">
                <div className="p-4 md:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}