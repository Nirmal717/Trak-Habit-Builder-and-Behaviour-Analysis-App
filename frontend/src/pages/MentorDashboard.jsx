import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Users, ShieldCheck, CheckCircle, XCircle, Flame, Target, FileText, Clock, ChevronDown, ChevronUp, BarChart2, TrendingUp } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function MentorDashboard() {
    const [requests, setRequests] = useState([]);
    const [mentees, setMentees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMentee, setSelectedMentee] = useState(null);
    const [assessment, setAssessment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [menteeProgress, setMenteeProgress] = useState({});
    const [progressLoading, setProgressLoading] = useState(null);
    const { addNotification } = useNotifications();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [reqRes, menteesRes] = await Promise.all([
                api.get('/mentor/requests'),
                api.get('/mentor/mentees')
            ]);
            setRequests(reqRes.data);
            setMentees(menteesRes.data);
        } catch (error) {
            console.error('Failed to fetch mentor data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (connectionId, status) => {
        try {
            await api.put(`/mentor/respond/${connectionId}`, { status });
            addNotification({ type: 'success', title: `Request ${status}`, message: `You have ${status} the mentorship request.`, duration: 4000 });
            fetchData();
        } catch (error) {
            addNotification({ type: 'error', title: 'Action Failed', message: 'Could not process the request.', duration: 4000 });
        }
    };

    const toggleMenteeExpand = async (menteeId) => {
        if (selectedMentee === menteeId) {
            setSelectedMentee(null);
            return;
        }
        setSelectedMentee(menteeId);
        setAssessment('');
        if (!menteeProgress[menteeId]) {
            setProgressLoading(menteeId);
            try {
                const res = await api.get(`/mentor/mentee-progress/${menteeId}`);
                setMenteeProgress(prev => ({ ...prev, [menteeId]: res.data }));
            } catch (err) {
                console.error('Progress fetch failed:', err);
            } finally {
                setProgressLoading(null);
            }
        }
    };

    const handleAssess = async (menteeId) => {
        if (!assessment.trim()) return;
        try {
            setSubmitting(true);
            await api.post(`/mentor/assess/${menteeId}`, { message: assessment });
            setAssessment('');
            setSelectedMentee(null);
            addNotification({ type: 'success', title: 'Assessment Submitted', message: 'Your feedback has been delivered.', duration: 4000 });
        } catch (error) {
            addNotification({ type: 'error', title: 'Submission Failed', message: error.response?.data?.msg || 'Could not submit.', duration: 4000 });
        } finally {
            setSubmitting(false);
        }
    };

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
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <ShieldCheck className="w-8 h-8 text-yellow-400" />
                        Mentor Dashboard
                    </h1>
                    <p className="text-gray-400 mt-1">Manage connection requests, view mentee progress, and deliver assessments.</p>
                </div>

                {/* Pending Requests */}
                <div className="bg-[#141415] border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-white/10 bg-black/20 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-yellow-400" />
                        <h2 className="font-bold text-white tracking-wider">Pending Requests</h2>
                        {requests.length > 0 && <span className="ml-auto px-2 py-1 bg-yellow-400/20 text-yellow-400 text-xs font-bold rounded-full">{requests.length}</span>}
                    </div>
                    <div className="p-5 space-y-3">
                        {requests.length === 0 ? (
                            <p className="text-center text-gray-500 py-4 font-medium">No pending requests.</p>
                        ) : requests.map(req => (
                            <div key={req.id} className="flex items-center justify-between p-4 bg-[#1C1C1E] border border-white/5 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center font-bold">{req.mentee_username.charAt(0).toUpperCase()}</div>
                                    <div>
                                        <p className="font-bold text-white">{req.mentee_username}</p>
                                        <p className="text-xs text-gray-500">{new Date(req.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleRespond(req.id, 'accepted')} className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold rounded-lg hover:bg-emerald-500 hover:text-black transition-all flex items-center gap-1.5">
                                        <CheckCircle className="w-3.5 h-3.5" /> Accept
                                    </button>
                                    <button onClick={() => handleRespond(req.id, 'rejected')} className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-bold rounded-lg hover:bg-red-500 hover:text-white transition-all flex items-center gap-1.5">
                                        <XCircle className="w-3.5 h-3.5" /> Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Active Mentees */}
                <div className="bg-[#141415] border border-white/5 rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-white/10 bg-black/20 flex items-center gap-2">
                        <Users className="w-5 h-5 text-emerald-400" />
                        <h2 className="font-bold text-white tracking-wider">Active Mentees</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        {mentees.length === 0 ? (
                            <p className="text-center text-gray-500 py-4 font-medium">No active mentees yet.</p>
                        ) : mentees.map(mentee => (
                            <div key={mentee.id} className="bg-[#1C1C1E] border border-white/5 rounded-xl overflow-hidden">
                                {/* Mentee header row */}
                                <div className="flex items-center p-4 gap-4">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">{mentee.username.charAt(0).toUpperCase()}</div>
                                    <div className="flex-1">
                                        <p className="font-bold text-white">{mentee.username}</p>
                                        <div className="flex items-center gap-4 mt-1">
                                            <span className="flex items-center gap-1 text-xs text-gray-400"><Target className="w-3 h-3 text-blue-400" /> {mentee.active_habits} habits</span>
                                            <span className="flex items-center gap-1 text-xs text-gray-400"><Flame className="w-3 h-3 text-orange-500" /> {mentee.total_streak} streak total</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => toggleMenteeExpand(mentee.id)}
                                        className="px-4 py-2 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-yellow-400 transition-all flex items-center gap-2"
                                    >
                                        <BarChart2 className="w-3.5 h-3.5" />
                                        {selectedMentee === mentee.id ? 'Close' : 'View & Assess'}
                                        {selectedMentee === mentee.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                    </button>
                                </div>

                                {/* Expanded Section: Progress + Assessment */}
                                {selectedMentee === mentee.id && (
                                    <div className="px-5 pb-5 border-t border-white/5 space-y-4 pt-4">
                                        {/* Progress Table */}
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Habit Progress</p>
                                            {progressLoading === mentee.id ? (
                                                <div className="flex items-center justify-center p-6">
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    {(menteeProgress[mentee.id] || []).map(h => (
                                                        <div key={h.id} className="flex items-center gap-3 p-3 bg-[#141415] rounded-xl border border-white/5">
                                                            <div className="flex-1">
                                                                <p className="font-bold text-white text-sm">{h.name}</p>
                                                                <p className="text-xs text-gray-500">{h.category} · {h.difficulty}</p>
                                                            </div>
                                                            <div className="flex items-center gap-4 text-right">
                                                                <div>
                                                                    <p className="text-xs text-gray-500">Streak</p>
                                                                    <p className="font-bold text-orange-400 flex items-center gap-1"><Flame className="w-3 h-3" />{h.streak}d</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-gray-500">Completion</p>
                                                                    <p className={`font-bold text-sm ${h.completion_rate >= 70 ? 'text-emerald-400' : h.completion_rate >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{h.completion_rate}%</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {(menteeProgress[mentee.id] || []).length === 0 && (
                                                        <p className="text-center text-gray-500 py-4">No active habits found.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Assessment Input */}
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Write Assessment for {mentee.username}</p>
                                            <textarea
                                                className="w-full bg-[#0D0D0E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/40 transition-all resize-none"
                                                rows={4}
                                                placeholder="Provide detailed, actionable feedback and suggestions based on their habit progress..."
                                                value={assessment}
                                                onChange={(e) => setAssessment(e.target.value)}
                                            />
                                            <button
                                                onClick={() => handleAssess(mentee.id)}
                                                disabled={!assessment.trim() || submitting}
                                                className="mt-3 w-full py-3 bg-emerald-500 text-black font-bold text-sm rounded-xl hover:bg-emerald-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                            >
                                                {submitting ? 'Submitting...' : 'Submit Assessment'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
