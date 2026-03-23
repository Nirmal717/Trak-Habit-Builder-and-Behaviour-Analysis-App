import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import StrategyCard from '../components/StrategyCard';
import EditHabitModal from '../components/EditHabitModal';
import { ArrowLeft, Trash2, Pencil, Sparkles, Target, CheckCircle, XCircle, SkipForward } from 'lucide-react';

const CATEGORY_ICONS = {
    Health: '💪', Learning: '📚', Mindfulness: '🧘',
    Productivity: '🚀', Finance: '💰', General: '⭐'
};

const DIFFICULTY_BADGE = {
    low: 'text-gray-400 bg-white/5 border-white/10',
    medium: 'text-white bg-white/10 border-white/20',
    high: 'text-black bg-white border-white',
};

export default function HabitDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [habit, setHabit] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);
    const [checkingIn, setCheckingIn] = useState(false);

    const fetchData = async () => {
        try {
            const [habitRes, histRes] = await Promise.all([
                api.get(`/habits/${id}`),
                api.get(`/habits/${id}/history`)
            ]);
            setHabit(habitRes.data);
            setHistory(histRes.data);
        } catch (error) {
            console.error('Failed to fetch details', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this habit? This cannot be undone.')) return;
        try {
            await api.delete(`/habits/${id}`);
            navigate('/dashboard');
        } catch (error) {
            console.error('Failed to delete', error);
        }
    };

    const handleCheckin = async (status) => {
        setCheckingIn(true);
        try {
            await api.post(`/habits/${id}/checkin`, { status });
            await fetchData();
        } catch (e) {
            console.error('Check-in failed', e);
        } finally {
            setCheckingIn(false);
        }
    };


    if (loading) return (
        <Layout>
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
        </Layout>
    );

    if (!habit) return (
        <Layout>
            <div className="p-8 text-center text-gray-500">
                Habit not found. <button onClick={() => navigate('/dashboard')} className="text-white hover:underline font-bold">Go back</button>
            </div>
        </Layout>
    );

    const completedCount = history.filter(h => h.status === 'completed').length;
    const totalCount = history.length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const todayDone = habit.today_status === 'completed';

    return (
        <Layout>
            {showEdit && (
                <EditHabitModal
                    habit={habit}
                    onClose={() => setShowEdit(false)}
                    onSave={() => { setShowEdit(false); fetchData(); }}
                />
            )}

            <div className="flex flex-col h-[calc(100vh-100px)] min-h-[600px] overflow-hidden gap-4 max-w-5xl mx-auto">
                {/* Header Compact */}
                <div className="flex-shrink-0 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2.5 bg-[#141415] hover:bg-white/10 border border-white/5 rounded-xl transition-all"
                            title="Back"
                        >
                            <ArrowLeft className="w-4 h-4 text-gray-400 hover:text-white transition-colors" />
                        </button>
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl shadow-md flex-shrink-0 grayscale">
                            {CATEGORY_ICONS[habit.category] || '⭐'}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-2xl font-bold text-white leading-none truncate mb-1.5">{habit.name}</h1>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold bg-[#1C1C1E] px-2 py-0.5 rounded border border-white/5">{habit.category}</span>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${DIFFICULTY_BADGE[habit.difficulty]}`}>
                                    {habit.difficulty}
                                </span>
                                <span className="text-[10px] text-gray-500 uppercase tracking-widest bg-[#1C1C1E] px-2 py-0.5 rounded border border-white/5">{habit.frequency}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            onClick={() => setShowEdit(true)}
                            className="p-2.5 bg-[#141415] text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all border border-white/5"
                            title="Edit Habit"
                        >
                            <Pencil className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-2.5 bg-[#141415] text-red-500/70 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all border border-red-500/10"
                            title="Delete Habit"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Banner & Stats compact row */}
                <div className="flex-shrink-0 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className={`md:col-span-8 rounded-2xl p-4 border flex items-center justify-between ${todayDone ? 'bg-white text-black border-transparent' : 'bg-[#141415] border-white/5'}`}>
                        <div className="min-w-0 pr-4">
                            <h3 className="text-sm font-bold truncate">{todayDone ? '✅ Completed Today!' : "📋 Pending for Today"}</h3>
                        </div>
                        {!todayDone && (
                            <div className="flex gap-2 flex-shrink-0">
                                <button
                                    onClick={() => handleCheckin('completed')}
                                    disabled={checkingIn}
                                    className="px-4 py-2 bg-white hover:bg-gray-200 text-black text-xs font-bold rounded-lg transition-all"
                                >
                                    Done
                                </button>
                                <button
                                    onClick={() => handleCheckin('skipped')}
                                    disabled={checkingIn}
                                    className="px-3 py-2 bg-[#1C1C1E] text-gray-400 hover:text-white hover:bg-white/10 text-xs font-bold rounded-lg transition-all border border-white/5"
                                >
                                    Skip
                                </button>
                                <button
                                    onClick={() => handleCheckin('failed')}
                                    disabled={checkingIn}
                                    className="px-3 py-2 bg-[#1C1C1E] text-red-400/70 hover:text-red-400 hover:bg-red-900/20 text-xs font-bold rounded-lg transition-all border border-red-500/10"
                                >
                                    Fail
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-4 grid grid-cols-3 gap-3">
                        {[
                            { label: 'Streak', value: `${habit.streak}🔥`, color: 'text-white' },
                            { label: 'Done', value: completedCount, color: 'text-white' },
                            { label: 'Rate', value: `${completionRate}%`, color: 'text-white' },
                        ].map((s, i) => (
                            <div key={i} className="bg-[#141415] rounded-2xl p-3 border border-white/5 text-center flex flex-col justify-center">
                                <div className={`text-xl font-black leading-none mb-1 ${s.color}`}>{s.value}</div>
                                <div className="text-[9px] uppercase tracking-wider text-gray-500 font-semibold">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Content Grid (Split view remaining height) */}
                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
                    
                    {/* Left Column (Details, Insight, Heatmap) */}
                    <div className="lg:col-span-8 flex flex-col gap-4 min-h-0">
                        
                        {/* Atomic Habits Split or Scroll if tall */}
                        {((habit.cue || habit.craving || habit.response || habit.reward) || habit.implementation_strategy) && (
                            <div className="flex-shrink-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(habit.cue || habit.craving || habit.response || habit.reward) && (
                                    <div className="bg-[#141415] rounded-2xl p-4 border border-white/5">
                                        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Habit Design</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {[
                                                { label: 'Cue (Obvious)', value: habit.cue },
                                                { label: 'Craving (Attractive)', value: habit.craving },
                                                { label: 'Response (Easy)', value: habit.response },
                                                { label: 'Reward (Satisfying)', value: habit.reward },
                                            ].filter(f => f.value).map((field, i) => (
                                                <div key={i} className="rounded-xl border border-white/5 p-3 bg-[#1C1C1E]">
                                                    <p className="text-[9px] uppercase font-bold text-gray-500 mb-1">{field.label}</p>
                                                    <p className="text-xs font-semibold text-white leading-tight truncate" title={field.value}>{field.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {habit.implementation_strategy && (
                                    <div className="bg-[#141415] rounded-2xl border border-white/5 overflow-hidden flex flex-col h-full">
                                        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                            <StrategyCard strategy={habit.implementation_strategy} noMargin />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex-1 bg-[#141415] rounded-2xl border border-white/5 flex flex-col min-h-0 p-4">
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex-shrink-0">Habit Focus</h3>
                            <div className="flex-1 overflow-y-auto pr-2 flex items-center justify-center text-center">
                                <div className="max-w-xs">
                                    <Target className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                                    <p className="text-xs text-gray-500 font-medium">Keep tracking your consistency to maintain your {habit.streak} day streak. Every check-in brings you closer to your goal.</p>
                                </div>
                            </div>
                        </div>

                    </div>

{/* Recent History mini log */}
<div className="flex-1 bg-[#141415] rounded-2xl border border-white/5 flex flex-col min-h-0 p-4">
    <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex-shrink-0">Recent Check-ins</h3>
    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {history.length === 0 ? (
            <div className="text-center mt-6">
                <Target className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">No history yet.</p>
            </div>
        ) : (
            history.slice(0, 10).map((log, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#1C1C1E] rounded-xl border border-white/5">
                    <div className="flex items-center gap-2.5">
                        <span className={`w-2 h-2 rounded-full ${
                            log.status === 'completed' ? 'bg-white' :
                                log.status === 'skipped' ? 'bg-gray-500' : 'bg-gray-700'
                        }`} />
                        <span className="text-[10px] text-white font-bold uppercase tracking-wider">{log.status}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                        {new Date(log.checkin_date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                    </span>
                </div>
            ))
        )}
    </div>
</div>

                </div>

            </div>
        </Layout>
    );
}
