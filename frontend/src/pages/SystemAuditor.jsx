import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { ShieldCheck, Zap, AlertTriangle, ChevronRight, Activity, Hexagon, Loader2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function SystemAuditor() {
    const [audit, setAudit] = useState(null);
    const [loading, setLoading] = useState(true);
    const { addNotification } = useNotifications();

    const runAudit = async () => {
        try {
            setLoading(true);
            const res = await api.get('/auditor/audit');
            setAudit(res.data);
            addNotification({
                type: 'info',
                title: 'System Synchronized',
                message: 'Habit Analysis has been updated.',
                duration: 3000
            });
        } catch (err) {
            console.error('Audit failed', err);
            addNotification({
                type: 'error',
                title: 'Sync Failed',
                message: 'Could not connect to the analytics engine.',
                duration: 5000
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        runAudit();
    }, []);

    if (loading) return (
        <Layout>
            <div className="flex flex-col items-center justify-center h-[calc(100vh-100px)]">
                <div className="relative w-16 h-16 mb-6">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Activity className="w-8 h-8 text-gray-400 animate-pulse" />
                    </div>
                </div>
                <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Initializing Analytics Engine</p>
            </div>
        </Layout>
    );

    return (
        <Layout>
            <div className="max-w-[1400px] mx-auto flex flex-col h-[calc(100vh-100px)] gap-4 p-4">
                
                {/* Compact Scientific Header */}
                <div className="flex-shrink-0 flex items-center justify-between bg-[#141415] border border-emerald-500/10 rounded-2xl p-4 relative overflow-hidden">
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2 mb-1">
                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none">Behavioral Analytics</span>
                            </div>
                            <h1 className="text-2xl font-black text-white tracking-tighter uppercase leading-none">Habit Analysis Report</h1>
                        </div>
                        <div className="h-10 w-[1px] bg-white/5" />
                        <div className="max-w-md">
                            <p className="text-gray-400 text-[11px] font-medium leading-tight line-clamp-2">{audit?.summary}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-6 z-10">
                        <div className="text-right">
                            <div className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">{audit?.entropy_label || 'Status'}</div>
                            <div className="text-4xl font-black text-white italic tracking-tighter leading-none">{audit?.system_entropy}% <span className="text-xs not-italic text-gray-500 uppercase font-black ml-1">Inconsistency</span></div>
                        </div>
                        <button 
                            onClick={runAudit}
                            className="px-6 py-3 bg-emerald-500 text-black rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg"
                        >
                            Run Audit
                        </button>
                    </div>
                </div>

                {/* Single column: Core Diagnostics */}
                <div className="flex-1 min-h-0 overflow-hidden">
                    <div className="flex flex-col bg-[#0D0D0E] border border-white/5 rounded-2xl overflow-hidden h-full">
                        <div className="p-3 border-b border-white/5 bg-white/[0.02]">
                            <h2 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                                <ShieldCheck className="w-3 h-3 text-emerald-500" /> Core Diagnostics
                            </h2>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {audit?.analysis && audit.analysis.length > 0 ? (
                                audit.analysis.map((item, i) => (
                                    <div key={i} className="bg-[#141415] border border-white/5 rounded-xl p-4">
                                        <div className="flex items-start gap-3">
                                            <div className={`p-1.5 rounded-lg border ${
                                                item.type === 'strength' ? 'border-emerald-500/20 text-emerald-500' : 
                                                item.type === 'weakness' ? 'border-red-500/20 text-red-500' : 
                                                'border-blue-500/20 text-blue-500'
                                            }`}>
                                                {item.type === 'strength' ? <ShieldCheck className="w-3.5 h-3.5" /> : 
                                                 item.type === 'weakness' ? <AlertTriangle className="w-3.5 h-3.5" /> : 
                                                 <Zap className="w-3.5 h-3.5" />}
                                            </div>
                                            <div>
                                                <h3 className="text-xs font-bold text-white mb-1 uppercase tracking-wider">{item.title}</h3>
                                                <p className="text-[11px] text-gray-400 font-medium leading-tight">{item.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex items-center justify-center opacity-40">
                                    <p className="text-[11px] font-black uppercase tracking-[0.2em]">Run an audit to see diagnostics</p>
                                </div>
                            )}
                        </div>
                        <div className="p-4 bg-emerald-500/5 mt-auto border-t border-white/5 text-center">
                            <p className="text-[9px] text-emerald-500/60 font-black uppercase tracking-[0.2em] italic">Analytics Engine Active</p>
                        </div>
                    </div>
                </div>

                {/* Habit Recommendations */}
                {audit?.habit_advice && audit.habit_advice.length > 0 && (
                    <div className="flex-shrink-0 bg-[#0D0D0E] border border-white/5 rounded-2xl overflow-hidden mt-2">
                        <div className="p-3 border-b border-white/5 bg-white/[0.02]">
                            <h2 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                                <Zap className="w-3 h-3 text-blue-500" /> Strategic Advice
                            </h2>
                        </div>
                        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            {audit.habit_advice.map((advice, i) => (
                                <div key={i} className="bg-[#141415] border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-white truncate max-w-[150px]">{advice.habit_name || `Habit #${advice.habit_id}`}</span>
                                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                                advice.advice === 'CONTINUE' || advice.advice === 'PERSIST' ? 'bg-emerald-500/20 text-emerald-500' :
                                                advice.advice === 'MOTIVATE' || advice.advice === 'SIMPLIFY' ? 'bg-blue-500/20 text-blue-500' :
                                                'bg-red-500/20 text-red-500'
                                            }`}>
                                                {advice.advice}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-gray-400 font-medium leading-relaxed">{advice.reason}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { width: 3px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 20px; }
            `}</style>
        </Layout>
    );
}
