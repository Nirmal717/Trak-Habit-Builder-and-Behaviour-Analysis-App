import { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Target, TrendingUp, Award, Calendar, Flame, Activity, ChevronDown } from 'lucide-react';

export default function Analytics() {
    const [globalData, setGlobalData] = useState(null);
    const [habitData, setHabitData] = useState(null);
    const [habitsList, setHabitsList] = useState([]);
    const [selectedHabitId, setSelectedHabitId] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [dashboardRes, habitsRes] = await Promise.all([
                api.get('/analytics/dashboard'),
                api.get('/habits/')
            ]);
            setGlobalData(dashboardRes.data);
            setHabitsList(habitsRes.data);
        } catch (error) {
            console.error('Failed to fetch analytics', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHabitSpecific = async (id) => {
        try {
            setLoading(true);
            const res = await api.get(`/analytics/habit/${id}`);
            setHabitData(res.data);
        } catch (err) {
            console.error('Failed to fetch habit analytics', err);
        } finally {
            setLoading(false);
        }
    };

    const handleHabitChange = (e) => {
        const value = e.target.value;
        setSelectedHabitId(value);
        if (value === 'all') {
            setHabitData(null);
        } else {
            fetchHabitSpecific(value);
        }
    };

    if (loading && !globalData) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    if (!globalData || globalData.habits.length === 0) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center h-[calc(100vh-100px)] text-center text-gray-500">
                    <div className="w-16 h-16 rounded-full bg-[#1C1C1E] flex items-center justify-center mb-4">
                        <Target className="w-8 h-8" />
                    </div>
                    <p className="font-semibold text-white text-lg">No data yet</p>
                    <p className="text-sm mt-1">Start tracking habits to see your analytics.</p>
                </div>
            </Layout>
        );
    }

    // Determine which data to show
    const isFiltered = selectedHabitId !== 'all' && habitData;
    const currentTrend = isFiltered ? habitData.trend : globalData.trend;
    const currentStats = isFiltered ? {
        streak: habitData.info.streak,
        today: habitData.trend[habitData.trend.length - 1].completed * 100,
        total: habitData.total_completed,
        label: habitData.info.name
    } : {
        streak: globalData.highest_streak,
        today: globalData.today_completion,
        total: globalData.habits.length,
        consistency: globalData.consistency
    };

    // Chart Data Preparation
    const categoryData = Object.entries(globalData.categories).map(([name, value]) => ({ name, value }));
    const PIE_COLORS = ['#FFFFFF', '#A1A1AA', '#52525B', '#3F3F46', '#27272A'];

    const formattedTrend = currentTrend.map(item => ({
        date: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
        completed: item.completed
    })).slice(-7); // Always show last 7 for the line chart

    // Heatmap Preparation
    const heatmapDays = currentTrend.map(t => {
        const d = new Date(t.date);
        return {
            date: t.date,
            dayOfWeek: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
            completed: t.completed,
            totalActive: isFiltered ? 1 : globalData.habits.length
        };
    });

    const getHeatmapColor = (completed, total) => {
        if (total === 0 || completed === 0) return 'bg-[#1C1C1E] border border-white/5';
        const ratio = completed / total;
        if (ratio >= 0.8) return 'bg-white border-white';
        if (ratio >= 0.5) return 'bg-gray-300 border-gray-300';
        if (ratio > 0) return 'bg-gray-600 border-gray-600';
        return 'bg-[#1C1C1E] border-white/5';
    };

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-100px)] min-h-[600px] overflow-hidden max-w-5xl mx-auto">
                {/* Header Compact */}
                <div className="flex-shrink-0 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight leading-none">Analytics</h1>
                        <p className="mt-1 text-[11px] text-gray-500">
                            {isFiltered ? `Tracking: ${habitData.info.name}` : 'Overview of your complete system.'}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <select 
                                value={selectedHabitId}
                                onChange={handleHabitChange}
                                className="appearance-none bg-[#141415] border border-white/10 rounded-xl px-4 py-2 pr-10 text-xs font-bold text-white focus:outline-none focus:border-white/40 transition-all cursor-pointer min-w-[200px]"
                            >
                                <option value="all">System Overview</option>
                                <optgroup label="Individual Habits">
                                    {habitsList.map(h => (
                                        <option key={h.id} value={h.id}>{h.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                        </div>
                        <div className="hidden lg:block px-3 py-2 bg-[#1C1C1E] border border-white/5 rounded-lg text-white font-bold text-[10px] italic">
                            "{globalData.quote}"
                        </div>
                    </div>
                </div>

                {/* Main Scrollable Grid */}
                <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-4">
                    
                    {/* Top Stats Row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <StatCard 
                            icon={<Flame className="w-4 h-4 text-white" />}
                            label={isFiltered ? "Habit Streak" : "Best Streak"} 
                            value={`${currentStats.streak}d`} 
                            sub={isFiltered ? "Current momentum" : "System record"}
                        />
                        <StatCard 
                            icon={<Activity className="w-4 h-4 text-white" />}
                            label="Today's Status" 
                            value={isFiltered ? (currentStats.today > 0 ? "Completed" : "Pending") : `${Math.round(currentStats.today)}%`} 
                            sub={isFiltered ? "24h window" : "System average"}
                        />
                        <StatCard 
                            icon={<Target className="w-4 h-4 text-white" />}
                            label={isFiltered ? "Total Check-ins" : "Total Habits"} 
                            value={currentStats.total} 
                            sub={isFiltered ? "All time success" : "In your system"}
                        />
                        <StatCard 
                            icon={<Award className="w-4 h-4 text-white" />}
                            label="Consistency" 
                            value={isFiltered ? `${Math.round((currentStats.total / 30) * 100)}%` : `${Math.round(currentStats.consistency * 100)}%`} 
                            sub="Last 30 days"
                        />
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                        
                        {/* 7-Day Trend Line Chart */}
                        <div className="lg:col-span-2 bg-[#141415] border border-white/5 rounded-2xl p-4 flex flex-col h-64">
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                                <TrendingUp className="w-3 h-3" /> {isFiltered ? 'Habit' : 'System'} Trend (7 Days)
                            </h3>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={formattedTrend}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                                        <XAxis dataKey="date" stroke="#71717A" fontSize={10} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#71717A" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#1C1C1E', borderColor: '#3F3F46', color: '#fff', fontSize: '12px', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="completed" 
                                            stroke="#fff" 
                                            strokeWidth={3} 
                                            dot={{ r: 4, strokeWidth: 2, fill: '#141415' }} 
                                            activeDot={{ r: 6, fill: '#fff' }} 
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Category Distribution Pie Chart */}
                        <div className="bg-[#141415] border border-white/5 rounded-2xl p-4 flex flex-col h-64">
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">System Balance</h3>
                            <div className="flex-1 min-h-0 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            innerRadius={45}
                                            outerRadius={70}
                                            paddingAngle={3}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#1C1C1E', borderColor: '#3F3F46', color: '#fff', fontSize: '11px', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Legend verticalAlign="bottom" height={20} iconType="circle" wrapperStyle={{ fontSize: '10px', color: '#A1A1AA' }}/>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[-20px]">
                                    <span className="text-xl font-bold text-white leading-none">{globalData.habits.length}</span>
                                    <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">Total</span>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* 30-Day Heatmap */}
                    <div className="bg-[#141415] border border-white/5 rounded-2xl p-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-3 h-3" /> {isFiltered ? 'Habit' : 'System'} Consistency Map (30 Days)
                            </h3>
                            <div className="flex items-center gap-1.5 text-[9px] text-gray-500 uppercase tracking-wider">
                                <span>Less</span>
                                <div className="flex gap-1">
                                    <div className="w-2.5 h-2.5 rounded-sm bg-[#1C1C1E] border border-white/5"></div>
                                    <div className="w-2.5 h-2.5 rounded-sm bg-gray-600"></div>
                                    <div className="w-2.5 h-2.5 rounded-sm bg-gray-300"></div>
                                    <div className="w-2.5 h-2.5 rounded-sm bg-white"></div>
                                </div>
                                <span>More</span>
                            </div>
                        </div>
                        
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {heatmapDays.map((day, i) => (
                                <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0" title={`${day.date}`}>
                                    <span className="text-[8px] text-gray-600 font-semibold">{i % 3 === 0 ? day.dayOfWeek : ''}</span>
                                    <div 
                                        className={`w-6 h-6 sm:w-8 sm:h-8 rounded-md transition-all duration-500 ${getHeatmapColor(day.completed, day.totalActive)}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
}

function StatCard({ icon, label, value, sub }) {
    return (
        <div className="bg-[#141415] border border-white/5 rounded-xl p-3 flex flex-col justify-between h-28 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-2">
                <div className="w-7 h-7 rounded-lg bg-[#1C1C1E] flex items-center justify-center transition-transform group-hover:scale-110">
                    {icon}
                </div>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest text-right">{label}</span>
            </div>
            <div>
                <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">{sub}</div>
            </div>
        </div>
    );
}
