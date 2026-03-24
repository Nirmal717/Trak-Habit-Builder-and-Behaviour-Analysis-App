import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { LogOut, Home, BarChart2, PlusCircle, User, Menu, X, Hexagon, Activity, Trophy, Users, Bell, Sun, Moon } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/create-habit', icon: PlusCircle, label: 'New Habit' },
    { to: '/system-audit', icon: Activity, label: 'Analysis' },
    { to: '/analytics', icon: BarChart2, label: 'Analytics' },
    { to: '/profile', icon: User, label: 'Profile' },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const { isBright, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const { notifications, removeNotification } = useNotifications();
    const [showNotif, setShowNotif] = useState(false);
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        if (!user) return;
        const fetchAlerts = async () => {
            try {
                const res = await api.get('/mentor/alerts');
                setAlerts(res.data);
            } catch (err) {
                console.error("Failed to fetch alerts", err);
            }
        };
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo */}
                    <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black font-black text-lg transition-transform group-hover:scale-105">
                            <Hexagon className="w-5 h-5 fill-current" />
                        </div>
                        <span className="text-xl font-bold text-white tracking-tight">Trak</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center justify-center flex-1 ml-10">
                        {user && (
                            <div className="flex items-center gap-1.5 p-1 bg-[#141415] border border-white/5 rounded-2xl">
                                {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${
                                            isActive(to)
                                                ? 'bg-white text-black shadow-md'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        <span>{label}</span>
                                    </Link>
                                ))}
                                <div className="w-px h-6 bg-white/10 mx-1" />
                                <Link to="/leaderboard" className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${isActive('/leaderboard') ? 'bg-white text-black shadow-md' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                                    <Trophy className="w-4 h-4" />
                                    <span>Leaderboard</span>
                                </Link>
                                {user.role === 'mentor' ? (
                                    <Link to="/mentor-dashboard" className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${isActive('/mentor-dashboard') ? 'bg-yellow-400 text-black shadow-[0_0_15px_rgba(250,204,21,0.2)]' : 'text-yellow-500/80 hover:text-yellow-400 hover:bg-yellow-500/10'}`}>
                                        <Users className="w-4 h-4" />
                                        <span>Mentorship</span>
                                    </Link>
                                ) : (
                                    <Link to="/mentors" className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${isActive('/mentors') ? 'bg-emerald-400 text-black shadow-[0_0_15px_rgba(52,211,153,0.2)]' : 'text-emerald-500/80 hover:text-emerald-400 hover:bg-emerald-500/10'}`}>
                                        <Users className="w-4 h-4" />
                                        <span>Mentors</span>
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right side actions */}
                    <div className="hidden md:flex items-center justify-end gap-3 min-w-[120px]">
                        {user ? (
                            <>
                                {/* Theme Toggle */}
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                                    title="Toggle Theme"
                                >
                                    {isBright ? <Moon className="w-5 h-5 text-gray-400" /> : <Sun className="w-5 h-5" />}
                                </button>
                                
                                {/* Notification Bell */}
                                <div className="relative">
                                        <button 
                                            onClick={() => setShowNotif(!showNotif)}
                                            className={`p-2 rounded-xl transition-all relative ${showNotif ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                                        >
                                            <Bell className="w-5 h-5" />
                                            {(notifications.length > 0 || alerts.length > 0) && (
                                                <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#0A0A0A]" />
                                            )}
                                        </button>

                                        {showNotif && (
                                            <div className="absolute right-0 mt-3 w-80 bg-[#141415] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 z-[60]">
                                                <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Recent Activity</span>
                                                    <span className="text-[10px] text-gray-500 font-bold">{notifications.length + alerts.length} New</span>
                                                </div>
                                                <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                                                    {(notifications.length === 0 && alerts.length === 0) ? (
                                                        <div className="p-8 text-center text-gray-500 text-xs font-medium italic">No new notifications</div>
                                                    ) : (
                                                        <>
                                                            {alerts.map(a => (
                                                                <div key={a.id} className="p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors group relative border-l-2 border-l-emerald-500">
                                                                    <Link to={a.link} onClick={() => setShowNotif(false)} className="block">
                                                                        <h4 className="text-[11px] font-black text-emerald-400 uppercase tracking-wider mb-1">{a.title}</h4>
                                                                        <p className="text-[11px] text-gray-400 font-medium leading-relaxed">{a.message}</p>
                                                                    </Link>
                                                                </div>
                                                            ))}
                                                            {notifications.map(n => (
                                                                <div key={n.id} className="p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors group relative">
                                                                    <div className="flex items-start justify-between gap-2 mb-1">
                                                                        <span className="text-[11px] font-black text-white uppercase tracking-wider">{n.title}</span>
                                                                        <button onClick={() => removeNotification(n.id)} className="text-gray-600 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                                                                            <X className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>
                                                                    <p className="text-[11px] text-gray-500 font-bold leading-relaxed">{n.message}</p>
                                                                </div>
                                                            ))}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                </div>
                                
                                <div className="w-px h-6 bg-white/10 mx-1" />

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-gray-400 hover:text-red-400 px-3 py-2 rounded-xl transition-all font-semibold text-sm hover:bg-red-500/10"
                                    title="Logout"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link to="/login" className="text-sm font-bold text-gray-300 hover:text-white transition-colors">Log in</Link>
                                <Link to="/signup" className="text-sm font-bold text-black bg-white px-5 py-2 rounded-xl hover:bg-gray-200 transition-colors">Sign up</Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center md:hidden">
                        <button className="text-gray-400 hover:text-white p-2 rounded-lg bg-[#141415] border border-white/5" onClick={() => setMenuOpen(o => !o)}>
                            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown */}
            {menuOpen && (
                <div className="md:hidden border-t border-white/5 bg-[#0A0A0A] px-4 py-4 space-y-2 absolute w-full shadow-2xl">
                    {user ? (
                        <>
                            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                                <Link
                                    key={to}
                                    to={to}
                                    onClick={() => setMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                                        isActive(to) ? 'bg-white text-black' : 'text-gray-400 hover:text-white bg-[#141415]'
                                    }`}
                                >
                                    <Icon className="w-4 h-4" /> {label}
                                </Link>
                            ))}
                            <div className="h-px w-full bg-white/10 my-2" />
                            <Link to="/leaderboard" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${isActive('/leaderboard') ? 'bg-white text-black' : 'text-gray-400 hover:text-white bg-[#141415]'}`}>
                                <Trophy className="w-4 h-4" /> Leaderboard
                            </Link>
                            {user.role === 'mentor' ? (
                                <Link to="/mentor-dashboard" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${isActive('/mentor-dashboard') ? 'bg-yellow-400 text-black' : 'text-yellow-500/80 hover:text-yellow-400 bg-yellow-500/5'}`}>
                                    <Users className="w-4 h-4" /> Mentorship
                                </Link>
                            ) : (
                                <Link to="/mentors" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${isActive('/mentors') ? 'bg-emerald-400 text-black' : 'text-emerald-500/80 hover:text-emerald-400 bg-emerald-500/5'}`}>
                                    <Users className="w-4 h-4" /> Find Mentor
                                </Link>
                            )}
                            <div className="h-px w-full bg-white/10 my-2" />
                            <button onClick={() => { toggleTheme(); setMenuOpen(false); }} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-400 hover:text-white bg-[#141415] w-full text-left transition-all">
                                {isBright ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                                {isBright ? 'Dark Mode' : 'Bright Mode'}
                            </button>
                            <button onClick={handleLogout} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-red-400 bg-red-900/20 w-full border border-red-500/20 mt-2">
                                <LogOut className="w-4 h-4" /> Logout
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <Link to="/login" onClick={() => setMenuOpen(false)} className="px-4 py-3 text-center rounded-xl font-bold bg-[#141415] text-white">Log in</Link>
                            <Link to="/signup" onClick={() => setMenuOpen(false)} className="px-4 py-3 text-center rounded-xl font-bold bg-white text-black">Sign up</Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
