import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { CheckCircle, Circle, RefreshCw, Star, ArrowRight, Zap, Target } from 'lucide-react';

const CATEGORY_COLORS = {
    Health: 'bg-red-500',
    Learning: 'bg-blue-500',
    Mindfulness: 'bg-purple-500',
    Productivity: 'bg-yellow-500',
    Finance: 'bg-emerald-500',
    General: 'bg-gray-500',
};

const DIFFICULTY_DOTS = {
    low: 1,
    medium: 2,
    high: 3
};

const DIFFICULTY_COLOR = {
    low: 'bg-green-400',
    medium: 'bg-yellow-400',
    high: 'bg-red-400'
};

export default function HabitItem({ habit, onCheckin }) {
    const [loading, setLoading] = useState(false);
    const completed = habit.today_completed;
    
    // Safety checks for properties that might be missing
    const difficulty = habit.difficulty || 'medium';
    const numDots = DIFFICULTY_DOTS[difficulty];
    const dotColorClass = DIFFICULTY_COLOR[difficulty];

    const handleCheck = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (loading || completed) return;
        
        setLoading(true);
        try {
            await api.post(`/habits/${habit.id}/checkin`, {});
            if (onCheckin) onCheckin(habit.name);
        } catch (err) {
            console.error('Checkin failed', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Link 
            to={`/habits/${habit.id}`}
            className="group block relative bg-[#1C1C1E] border border-white/5 rounded-xl overflow-hidden hover:border-white/20 transition-all duration-300"
        >
            {/* Category Indicator Line */}
            <div className={`absolute top-0 left-0 w-1 h-full ${CATEGORY_COLORS[habit.category] || CATEGORY_COLORS.General}`} />

            <div className="p-4 pl-5">
                <div className="flex items-start justify-between gap-4">
                    {/* Left content */}
                    <div className="flex-1 min-w-0">
                        {/* Header row: Name + Category Tag */}
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <h3 className="text-[15px] font-bold text-white truncate leading-tight group-hover:text-blue-400 transition-colors">
                                {habit.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-white/5 text-gray-400 border border-white/5 whitespace-nowrap">
                                {habit.category}
                            </span>
                        </div>
                        
                        {/* Difficulty dots */}
                        <div className="flex items-center gap-1 mb-3" title={`Difficulty: ${difficulty}`}>
                            {[1, 2, 3].map(i => (
                                <div 
                                    key={i} 
                                    className={`w-1.5 h-1.5 rounded-full ${i <= numDots ? dotColorClass : 'bg-white/10'}`} 
                                />
                            ))}
                        </div>

                        {/* Atomic Habit Cues (if added) */}
                        {habit.cue && (
                            <div className="mt-2 text-[11px] text-gray-500 flex items-center gap-1.5 italic border-l block border-white/10 pl-2">
                                <Zap className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">"When I {habit.cue}..."</span>
                            </div>
                        )}
                    </div>

                    {/* Right content: Action Button & Streak */}
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                        <button
                            onClick={handleCheck}
                            disabled={loading || completed}
                            className={`p-2 rounded-full transition-all duration-300 ${
                                completed 
                                    ? 'bg-green-500/20 text-green-400 cursor-default'
                                    : loading
                                        ? 'bg-white/10 text-white cursor-wait animate-pulse'
                                        : 'bg-[#2C2C2E] text-gray-400 hover:bg-white hover:text-black hover:scale-110 shadow-sm border border-white/5'
                            }`}
                            title={completed ? "Completed today" : "Mark complete"}
                        >
                            {loading ? (
                                <RefreshCw className="w-5 h-5 animate-spin" />
                            ) : completed ? (
                                <CheckCircle className="w-5 h-5 fill-current" />
                            ) : (
                                <Circle className="w-5 h-5" />
                            )}
                        </button>
                        
                        {/* Streak Badge */}
                        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded bg-black/40 border border-white/5 ${
                            habit.streak > 0 ? 'text-orange-400' : 'text-gray-500'
                        }`}>
                            <Star className={`w-3 h-3 ${habit.streak > 0 ? 'fill-current text-orange-400' : ''}`} />
                            {habit.streak} {habit.streak === 1 ? 'day' : 'days'}
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Background completion gradient indicating status */}
            {completed && (
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent pointer-events-none" />
            )}
        </Link>
    );
}
