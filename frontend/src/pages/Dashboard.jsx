import { useState, useEffect, useMemo } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import HabitItem from '../components/HabitItem';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Search, Filter, ArrowRight, Activity, Quote, Plus, Target } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

const DAILY_QUOTES = [
    { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Aristotle' },
    { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
    { text: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear' },
    { text: 'Motivation is what gets you started. Habit is what keeps you going.', author: 'Jim Ryun' },
    { text: 'Small habits make big differences.', author: 'James Clear' },
    { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
    { text: 'Your future is created by what you do today, not tomorrow.', author: 'Robert Kiyosaki' },
    { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
    { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
    { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
    { text: 'Do something today that your future self will thank you for.', author: 'Sean Patrick Flanery' },
    { text: 'The difference between who you are and who you want to be is what you do.', author: 'Unknown' },
    { text: 'Every expert was once a beginner. Every pro was once an amateur.', author: 'Robin Sharma' },
    { text: "Dreams don't work unless you do.", author: 'John C. Maxwell' },
    { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
    { text: 'Great things never come from comfort zones.', author: 'Unknown' },
    { text: 'Consistency is more important than perfection.', author: 'Unknown' },
    { text: 'The habit of persistence is the habit of victory.', author: 'Herbert Kaufman' },
    { text: 'A year from now you may wish you had started today.', author: 'Karen Lamb' },
    { text: 'Progress, not perfection.', author: 'Unknown' },
    { text: 'What we do in life echoes in eternity.', author: 'Marcus Aurelius' },
    { text: 'Be so good they cannot ignore you.', author: 'Steve Martin' },
    { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb' },
    { text: "It always seems impossible until it's done.", author: 'Nelson Mandela' },
    { text: "Don't watch the clock; do what it does. Keep going.", author: 'Sam Levenson' },
    { text: "Believe you can and you're halfway there.", author: 'Theodore Roosevelt' },
    { text: 'Act as if what you do makes a difference. It does.', author: 'William James' },
    { text: 'With the new day comes new strength and new thoughts.', author: 'Eleanor Roosevelt' },
    { text: 'The only limit to our realization of tomorrow is our doubts of today.', author: 'Franklin D. Roosevelt' },
    { text: 'In any moment of decision, the best thing you can do is the right thing.', author: 'Theodore Roosevelt' },
];

export default function Dashboard() {
    const { user } = useAuth();
    const { addNotification } = useNotifications();
    const [habits, setHabits] = useState([]);
    const [stats, setStats] = useState({ activeHabits: 0, highestStreak: 0, todayCompletion: 0 });
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [loading, setLoading] = useState(true);
    
    const dailyQuote = useMemo(() => {
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
    }, []);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [habitsRes, statsRes] = await Promise.all([
                api.get('/habits/'),
                api.get('/analytics/summary')
            ]);
            setHabits(habitsRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckin = (habitName) => {
        addNotification({
            type: 'success',
            title: 'Identity Reinforced',
            message: `You're becoming a better version of yourself through ${habitName}. +2% Progress.`,
            duration: 4000
        });
        fetchData(); 
    };

    const filteredHabits = habits.filter(h => 
        (filterCategory === 'All' || h.category === filterCategory) &&
        h.name.toLowerCase().includes(search.toLowerCase())
    );

    const categories = ['All', ...new Set(habits.map(h => h.category))];

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-100px)] min-h-[600px] overflow-hidden max-w-5xl mx-auto">
                <div className="flex-shrink-0 grid grid-cols-1 md:grid-cols-[1fr_300px] gap-4 mb-4">
                    {/* Welcome Card */}
                    <div className="bg-[#141415] border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center h-40">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">
                            Hey, {user?.username}
                        </h1>
                        <p className="text-gray-400 text-sm">
                            You have <strong className="text-white">{habits.filter(h => !h.today_completed).length}</strong> habits to complete today.
                        </p>
                    </div>

                    {/* SYSTEM STATUS & QUOTE GAUGE */}
                    <div className="bg-[#141415] border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-40 group transition-all">
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2">
                                <Activity className="w-4 h-4 text-gray-400" />
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Consistency Score</span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-1">
                                {stats.entropy_label || 'Loading...'}
                            </h3>
                            <p className="text-[10px] text-gray-500 font-medium italic">
                                "{stats.daily_quote || 'Preparing insights...'}"
                            </p>
                        </div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                                    Consistency: {100 - (stats.system_entropy || 0)}%
                                </span>
                                <span className="text-[10px] text-gray-400">
                                    {stats.system_entropy < 25 ? 'Excellent' : stats.system_entropy < 50 ? 'Good' : 'Needs Attention'}
                                </span>
                            </div>
                            <div className="h-1.5 bg-[#1C1C1E] rounded-full overflow-hidden border border-white/5">
                                <div 
                                    className="h-full bg-blue-500 transition-all duration-500" 
                                    style={{ width: `${100 - (stats.system_entropy || 0)}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Stats Sidebar */}
                    <div className="flex flex-col gap-3 min-h-0">
                        {/* Compact Stats */}
                        <div className="grid grid-cols-3 gap-2 flex-shrink-0">
                            {[
                                { label: 'Active', value: stats.activeHabits },
                                { label: 'Incomplete', value: `${stats.system_entropy || 0}%` },
                                { label: 'Today', value: `${Math.round(stats.todayCompletion)}%` }
                            ].map((stat, i) => (
                                <div key={i} className="bg-[#1C1C1E] border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center">
                                    <span className="text-xl font-bold text-white leading-none mb-1">{stat.value}</span>
                                    <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">{stat.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Quick Audit Link + Daily Quote */}
                        <div className="flex gap-2 relative z-10 flex-col h-full justify-end">
                            <Link 
                                to="/system-audit"
                                className="flex-1 bg-[#1C1C1E] border border-white/5 rounded-xl px-4 py-3 flex items-center justify-between text-white hover:bg-white/10 transition-all group"
                            >
                                <span className="text-[11px] font-bold uppercase tracking-wider">Habit Analysis</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <div className="bg-[#1C1C1E] border border-white/5 rounded-xl p-3 flex-1 flex flex-col justify-center">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <Quote className="w-3 h-3 text-yellow-500" />
                                    <span className="text-[9px] font-black text-gray-400 font-bold uppercase tracking-[0.2em]">Wisdom</span>
                                </div>
                                <p className="text-[11px] text-white font-medium leading-snug italic line-clamp-2">"{dailyQuote.text}"</p>
                                <p className="text-[9px] text-gray-500 font-bold mt-1">— {dailyQuote.author}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 bg-[#141415] border border-white/5 rounded-2xl flex flex-col min-h-0 overflow-hidden">
                    {/* Filters Header Compact */}
                    <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-3 justify-between items-center flex-shrink-0 bg-black/20">
                        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide">
                            <Filter className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setFilterCategory(cat)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                                        filterCategory === cat 
                                            ? 'bg-white text-black' 
                                            : 'bg-[#1C1C1E] text-gray-400 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <div className="relative flex-1 md:w-48">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="Search habits..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-[#1C1C1E] border border-white/5 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-white/20 transition-all"
                                />
                            </div>
                            <Link
                                to="/create-habit"
                                className="px-3 py-1.5 bg-white text-black hover:bg-gray-200 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
                            >
                                <Plus className="w-3.5 h-3.5" /> New
                            </Link>
                        </div>
                    </div>

                    {/* Scrollable Habits List */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20">
                        {habits.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 rounded-full bg-[#1C1C1E] mx-auto flex items-center justify-center mb-4">
                                    <Target className="w-8 h-8 text-gray-500" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 tracking-tight">No habits yet</h3>
                                <p className="text-sm text-gray-500 mb-6">Start building your routine systematically.</p>
                                <Link
                                    to="/create-habit"
                                    className="px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors inline-block"
                                >
                                    Create First Habit
                                </Link>
                            </div>
                        ) : filteredHabits.length === 0 ? (
                            <div className="text-center py-10 text-gray-500 text-sm font-medium">
                                No habits match your filters.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 auto-rows-max">
                                {filteredHabits.map(habit => (
                                    <HabitItem 
                                        key={habit.id} 
                                        habit={habit} 
                                        onCheckin={handleCheckin} 
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
