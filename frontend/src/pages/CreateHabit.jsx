import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Sparkles, ArrowRight, Target, BookOpen, Layers } from 'lucide-react';

export default function CreateHabit() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '', description: '', category: 'General', frequency: 'daily', difficulty: 'medium',
        cue: '', craving: '', response: '', reward: '',
    });
    const [generating, setGenerating] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/habits/', formData);
            navigate(`/habits/${res.data.id}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create habit');
            setLoading(false);
        }
    };

    const generateAIStrategy = async () => {
        if (!formData.name) {
            setError('Please enter a habit name first');
            return;
        }
        setGenerating(true);
        setError('');
        try {
            // New endpoint specifically for auto-generating the 4 laws fields
            const response = await api.post('/strategies/autofill', { habit_name: formData.name });
            const s = response.data;
            setFormData(prev => ({
                ...prev,
                cue: s.cue || prev.cue,
                craving: s.craving || prev.craving,
                response: s.response || prev.response,
                reward: s.reward || prev.reward,
            }));
        } catch (err) {
            setError('Failed to generate AI strategy. Please fill manually.');
            console.error("AI Strategy Error:", err.response?.data || err.message);
            console.error("Full error:", err);
        } finally {
            setGenerating(false);
        }
    };

    const fieldClass = "block w-full px-3 py-2 bg-[#1C1C1E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all text-xs";
    const labelClass = "block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5";

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-100px)] min-h-[600px] overflow-hidden max-w-4xl mx-auto">
                <div className="flex-shrink-0 mb-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight leading-none">New Habit</h1>
                        <p className="mt-1 text-[11px] text-gray-500">Design your system systematically.</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleSubmit}
                            disabled={loading || !formData.name}
                            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-all"
                        >
                            {loading ? 'Saving...' : 'Create Habit'} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-2.5 bg-red-900/20 border border-red-700/30 rounded-lg text-red-400 text-xs flex items-center justify-between flex-shrink-0">
                        <span>{error}</span>
                        <button type="button" onClick={() => setError('')} className="text-red-400/50 hover:text-red-400 font-bold">×</button>
                    </div>
                )}

                <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Column - Basic Info */}
                    <div className="bg-[#141415] rounded-xl border border-white/5 flex flex-col min-h-0">
                        <div className="p-3 border-b border-white/5 flex items-center gap-1.5 flex-shrink-0">
                            <Target className="w-4 h-4 text-gray-400" />
                            <h2 className="text-sm font-semibold text-white">Identity & Goals</h2>
                        </div>
                        <div className="p-4 space-y-4 overflow-y-auto flex-1">
                            <div>
                                <label className={labelClass}>Habit Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Read 10 pages daily"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className={`${fieldClass} text-sm font-semibold py-2.5`}
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Why are you building this?</label>
                                <textarea
                                    rows="2"
                                    placeholder="e.g., To become a continuous learner."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className={fieldClass}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        className={fieldClass}
                                    >
                                        {['General', 'Health', 'Learning', 'Mindfulness', 'Productivity', 'Finance'].map(c => (
                                            <option key={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Difficulty</label>
                                    <select
                                        value={formData.difficulty}
                                        onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
                                        className={fieldClass}
                                    >
                                        <option value="low">Low (Easy)</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High (Hard)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Atomic Habits */}
                    <div className="bg-[#141415] rounded-xl border border-white/5 flex flex-col min-h-0 relative overflow-hidden">
                        
                        <div className="p-3 border-b border-white/5 flex items-center justify-between flex-shrink-0 z-10">
                            <div className="flex items-center gap-1.5">
                                <BookOpen className="w-4 h-4 text-gray-400" />
                                <h2 className="text-sm font-semibold text-white">4 Laws System</h2>
                            </div>
                            <button
                                type="button"
                                onClick={generateAIStrategy}
                                disabled={generating || !formData.name}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-semibold rounded-md transition-all flex items-center gap-1.5"
                            >
                                {generating ? 'Generating...' : <><Sparkles className="w-3 h-3 text-indigo-300" /> Auto-Fill Specs</>}
                            </button>
                        </div>

                        <div className="p-4 space-y-4 overflow-y-auto flex-1 z-10">
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wide">1. Cue (Obvious)</label>
                                <input
                                    type="text"
                                    placeholder="When I..."
                                    value={formData.cue}
                                    onChange={e => setFormData({ ...formData, cue: e.target.value })}
                                    className={`${fieldClass} bg-[#1C1C1E] border-white/10`}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wide">2. Craving (Attractive)</label>
                                <input
                                    type="text"
                                    placeholder="I want to..."
                                    value={formData.craving}
                                    onChange={e => setFormData({ ...formData, craving: e.target.value })}
                                    className={`${fieldClass} bg-[#1C1C1E] border-white/10`}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wide">3. Response (Easy)</label>
                                <input
                                    type="text"
                                    placeholder="I will (action)..."
                                    value={formData.response}
                                    onChange={e => setFormData({ ...formData, response: e.target.value })}
                                    className={`${fieldClass} bg-[#1C1C1E] border-white/10`}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wide">4. Reward (Satisfying)</label>
                                <input
                                    type="text"
                                    placeholder="Immediately after, I will..."
                                    value={formData.reward}
                                    onChange={e => setFormData({ ...formData, reward: e.target.value })}
                                    className={`${fieldClass} bg-[#1C1C1E] border-white/10`}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
