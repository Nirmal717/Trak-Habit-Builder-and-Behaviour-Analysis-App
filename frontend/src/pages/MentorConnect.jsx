import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Users, UserPlus, FileText, Clock, ShieldCheck, Search, CheckCircle2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function MentorConnect() {
    const [mentors, setMentors] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [myMentor, setMyMentor] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const { addNotification } = useNotifications();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [mentorsRes, assessmentsRes, myMentorRes] = await Promise.all([
                api.get('/mentor/list'),
                api.get('/mentor/assessments'),
                api.get('/mentor/my-mentor')
            ]);
            setMentors(mentorsRes.data);
            setAssessments(assessmentsRes.data);
            setMyMentor(myMentorRes.data);
        } catch (error) {
            console.error('Failed to fetch mentor data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (q) => {
        setSearchQuery(q);
        try {
            const res = await api.get(`/mentor/search?q=${encodeURIComponent(q)}`);
            setMentors(res.data);
        } catch (err) {
            console.error('Search failed', err);
        }
    };

    const handleRequest = async (mentorId) => {
        try {
            await api.post(`/mentor/request/${mentorId}`);
            setMentors(prev => prev.map(m => m.id === mentorId ? { ...m, connection_status: 'pending' } : m));
            addNotification({ type: 'success', title: 'Request Sent', message: 'Your mentorship request has been sent!', duration: 4000 });
        } catch (error) {
            addNotification({ type: 'error', title: 'Request Failed', message: error.response?.data?.msg || 'Could not send request.', duration: 4000 });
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
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <Users className="w-8 h-8 text-emerald-400" />
                        Mentorship Hub
                    </h1>
                    <p className="text-gray-400 mt-1">Find a mentor to guide your journey and review your progress assessments.</p>
                </div>

                {/* Active Mentor Banner */}
                {myMentor && (
                    <div className="flex items-center gap-4 p-5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
                        <CheckCircle2 className="w-7 h-7 text-emerald-400 flex-shrink-0" />
                        <div>
                            <p className="font-bold text-white">Your mentor: <span className="text-emerald-400">{myMentor.username}</span></p>
                            <p className="text-xs text-gray-400">Connected since {new Date(myMentor.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Available Mentors Panel */}
                    <div className="bg-[#141415] border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[520px]">
                        <div className="p-5 border-b border-white/10 bg-black/20">
                            <div className="flex items-center gap-2 mb-3">
                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                <h2 className="font-bold text-white tracking-wider">Find a Mentor</h2>
                            </div>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-full bg-[#1C1C1E] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/40 transition-all"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {mentors.length === 0 ? (
                                <div className="text-center text-gray-500 py-10 font-medium">No mentors found.</div>
                            ) : (
                                mentors.map(mentor => (
                                    <div key={mentor.id} className="flex items-center justify-between p-4 bg-[#1C1C1E] border border-white/5 rounded-xl hover:bg-white/5 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                                                {mentor.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-sm">{mentor.username}</p>
                                                <p className="text-xs text-gray-500">{mentor.email}</p>
                                            </div>
                                        </div>
                                        {mentor.connection_status === 'pending' ? (
                                            <div className="px-3 py-2 bg-yellow-500/10 text-yellow-500 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 border border-yellow-500/20">
                                                <Clock className="w-3.5 h-3.5" /> Pending
                                            </div>
                                        ) : mentor.connection_status === 'accepted' ? (
                                            <div className="px-3 py-2 bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 border border-emerald-500/20">
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => handleRequest(mentor.id)}
                                                className="px-3 py-2 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-emerald-400 transition-colors flex items-center gap-1.5"
                                            >
                                                <UserPlus className="w-3.5 h-3.5" /> Connect
                                            </button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Assessments Panel */}
                    <div className="bg-[#141415] border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[520px]">
                        <div className="p-5 border-b border-white/10 bg-black/20 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-400" />
                            <h2 className="font-bold text-white tracking-wider">Assessments from Mentor</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto p-5 space-y-4">
                            {assessments.length === 0 ? (
                                <div className="text-center text-gray-500 py-10 font-medium">No assessments yet. Your mentor will send feedback here.</div>
                            ) : (
                                assessments.map(assessment => (
                                    <div key={assessment.id} className="p-5 bg-[#1C1C1E] border border-white/5 rounded-xl">
                                        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
                                            <div className="flex items-center gap-2 text-sm">
                                                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                                <span className="font-bold text-white">{assessment.mentor_username}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                <Clock className="w-3 h-3" />
                                                {new Date(assessment.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{assessment.message}</p>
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
