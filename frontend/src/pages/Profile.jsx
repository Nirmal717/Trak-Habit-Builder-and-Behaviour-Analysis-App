import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Trophy, Star, Activity, Settings, Target } from 'lucide-react';

export default function Profile() {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState(null);
    const [streaks, setStreaks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [statsRes, streaksRes] = await Promise.all([
                    api.get('/analytics/summary'),
                    api.get('/analytics/streaks') // Assuming this endpoint exists and returns { name, streak, category, etc. }
                ]);
                setStats(statsRes.data);
                if (Array.isArray(streaksRes.data)) {
                    setStreaks(streaksRes.data);
                } else if (Array.isArray(streaksRes.data.habits)) {
                    setStreaks(streaksRes.data.habits);
                }
            } catch (err) {
                console.error('Failed to fetch profile data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    if (loading) return (
        <Layout>
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
        </Layout>
    );

    const completionRate = stats?.activeHabits > 0 
        ? Math.round(stats.todayCompletion) 
        : 0;

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-100px)] min-h-[600px] overflow-hidden gap-4 max-w-4xl mx-auto">
                
                {/* Profile Header & Quick Actions */}
                <div className="flex-shrink-0 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* User Info Card */}
                    <div className="md:col-span-2 bg-[#141415] rounded-2xl p-6 border border-white/5 flex items-center gap-5 relative overflow-hidden">
                        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-4xl font-black text-black shadow-xl flex-shrink-0">
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div className="relative z-10 flex-1 min-w-0">
                            <h1 className="text-3xl font-bold text-white tracking-tight truncate">{user?.username}</h1>
                            <p className="text-sm text-gray-500 font-semibold">{user?.email}</p>
                            <div className="flex items-center gap-2 mt-3">
                                <span className="px-3 py-1 bg-[#1C1C1E] border border-white/10 rounded-lg text-xs text-white font-bold inline-block">
                                    {stats?.activeHabits || 0} Active Habits
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Settings / Actions */}
                    <div className="bg-[#141415] rounded-2xl p-4 border border-white/5 flex flex-col gap-2 justify-center">
                        <Link to="/analytics" className="w-full flex items-center justify-between p-3 rounded-xl bg-[#1C1C1E] hover:bg-white text-gray-400 hover:text-black transition-colors font-bold text-sm group">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4" /> View Full Analytics
                            </div>
                            <span className="text-xs group-hover:translate-x-1 transition-transform">→</span>
                        </Link>
                        <button onClick={handleLogout} className="w-full flex items-center justify-between p-3 rounded-xl bg-red-900/10 hover:bg-red-500/20 text-red-500 transition-colors font-bold text-sm border border-red-500/10 hover:border-red-500/30">
                            <div className="flex items-center gap-2">
                                <Settings className="w-4 h-4" /> Sign Out
                            </div>
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Performance Summary Panel */}
                    <div className="bg-[#141415] rounded-2xl border border-white/5 flex flex-col min-h-0">
                        <div className="p-5 border-b border-white/5 flex items-center gap-2 flex-shrink-0">
                            <Target className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Performance Summary</h2>
                        </div>
                        
                        <div className="p-6 flex-1 flex flex-col justify-center gap-6">
                            {/* Huge Stats Layout */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 flex flex-col">
                                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Today's Progress</span>
                                    <span className="text-4xl font-black text-white">{completionRate}%</span>
                                    
                                    <div className="mt-4 h-2 bg-black rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-white rounded-full transition-all duration-1000"
                                            style={{ width: `${completionRate}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 flex flex-col">
                                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Highest Streak</span>
                                    <div className="flex items-baseline gap-1 mt-auto">
                                        <span className="text-4xl font-black text-white">{stats?.highestStreak || 0}</span>
                                        <span className="text-sm font-bold text-gray-400">Days</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10 border-dashed">
                                <p className="text-xs text-gray-400 font-medium">Keep hitting your daily goals to maintain your momentum and build lasting systems.</p>
                            </div>
                        </div>
                    </div>

                    {/* Active Streaks Leaderboard */}
                    <div className="bg-[#141415] rounded-2xl border border-white/5 flex flex-col min-h-0">
                        <div className="p-5 border-b border-white/5 flex items-center gap-2 flex-shrink-0">
                            <Star className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Active Streaks Leaderboard</h2>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-5 pr-3 space-y-3">
                            {streaks && streaks.length > 0 ? (
                                streaks.slice(0, 8).map((habit, idx) => (
                                    <div key={idx} className="flex items-center gap-4 py-2 group">
                                        <div className="w-8 flex-shrink-0 text-center text-lg font-black text-white/20 group-hover:text-white transition-colors">
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-sm font-bold text-white truncate group-hover:underline transition-all">
                                                <Link to={`/habits/${habit.id}`}>{habit.name}</Link>
                                            </h3>
                                            <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-widest">{habit.category}</span>
                                        </div>
                                        <div className="flex flex-col items-end flex-shrink-0 bg-[#1C1C1E] px-4 py-1.5 rounded-lg border border-white/5">
                                            <span className="text-xl font-black text-white leading-none">{habit.streak}</span>
                                            <span className="text-[8px] uppercase tracking-widest text-gray-500 font-bold mt-0.5">Days</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                                    <Trophy className="w-12 h-12 text-gray-700 mb-3" />
                                    <p className="text-sm text-gray-400 font-medium mb-4">No active streaks yet.</p>
                                    <Link to="/dashboard" className="px-5 py-2 bg-white text-black font-bold text-xs rounded-lg hover:bg-gray-200 transition-colors">
                                        Build a Habit
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
}
