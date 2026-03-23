import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { ArrowLeft } from 'lucide-react';

export default function EditHabit({ habit, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: habit.name || '',
        description: habit.description || '',
        category: habit.category || 'General',
        frequency: habit.frequency || 'daily',
        difficulty: habit.difficulty || 'medium',
        cue: habit.cue || '',
        craving: habit.craving || '',
        response: habit.response || '',
        reward: habit.reward || '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            await api.put(`/habits/${habit.id}`, formData);
            onSave();
        } catch (err) {
            setError('Failed to update habit. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const fieldClass = "block w-full px-4 py-3 bg-background border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm";
    const labelClass = "block text-sm font-medium text-gray-300 mb-2";

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white">Edit Habit</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">×</button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {error && <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-red-400 text-sm">{error}</div>}

                    <div>
                        <label className={labelClass}>Habit Name *</label>
                        <input type="text" required className={fieldClass} value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    </div>

                    <div>
                        <label className={labelClass}>Description</label>
                        <textarea className={fieldClass} rows="2" value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Category</label>
                            <select className={fieldClass} style={{ colorScheme: 'dark' }} value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                {['General', 'Health', 'Learning', 'Mindfulness', 'Productivity', 'Finance'].map(c => (
                                    <option key={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Difficulty</label>
                            <select className={fieldClass} style={{ colorScheme: 'dark' }} value={formData.difficulty}
                                onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    {/* Atomic Habits Fields */}
                    <div className="pt-2 border-t border-white/5">
                        <h3 className="text-sm font-bold text-indigo-400 mb-4">⚛️ Atomic Habits Framework</h3>
                        <div className="space-y-3">
                            {[
                                { key: 'cue', label: '⚡ Cue', placeholder: 'When I...', color: 'yellow' },
                                { key: 'craving', label: '💜 Craving', placeholder: 'I want to...', color: 'purple' },
                                { key: 'response', label: '🎯 Response', placeholder: 'I will...', color: 'blue' },
                                { key: 'reward', label: '🎁 Reward', placeholder: 'Immediately after, I will...', color: 'green' },
                            ].map(field => (
                                <div key={field.key}>
                                    <label className={labelClass}>{field.label}</label>
                                    <input type="text" className={fieldClass} placeholder={field.placeholder}
                                        value={formData[field.key]}
                                        onChange={e => setFormData({ ...formData, [field.key]: e.target.value })} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 border border-white/10 rounded-xl text-sm font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
