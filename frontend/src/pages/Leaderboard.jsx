import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Trophy, Medal, Target, Flame } from 'lucide-react';

export default function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/social/leaderboard');
                setLeaderboard(res.data);
            } catch (error) {
                console.error('Failed to fetch leaderboard:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    const getRankIcon = (rank) => {
        if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-400" />;
        if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
        if (rank === 3) return <Medal className="w-5 h-5 text-amber-700" />;
        return <span className="font-bold text-gray-500 w-5 text-center">{rank}</span>;
    };

    return (
        <Layout>
            <div className="max-w-3xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <Trophy className="w-8 h-8 text-yellow-400" />
                        Global Leaderboard
                    </h1>
                    <p className="text-gray-400 mt-2">Compete with other builders based on your total consistency and active habits.</p>
                </div>

                <div className="bg-[#141415] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/20 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <div className="col-span-2 text-center">Rank</div>
                        <div className="col-span-6">Builder</div>
                        <div className="col-span-2 text-center" title="Active Habits">Habits</div>
                        <div className="col-span-2 text-center" title="Total accumulated streak">Score</div>
                    </div>

                    <div className="divide-y divide-white/5">
                        {leaderboard.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 font-medium">No builders found. Be the first to start a streak!</div>
                        ) : (
                            leaderboard.map((user, index) => (
                                <div key={user.id} className={`grid grid-cols-12 gap-4 p-4 items-center transition-colors hover:bg-white/5 ${index < 3 ? 'bg-white/[0.02]' : ''}`}>
                                    <div className="col-span-2 flex justify-center">
                                        <div className="w-8 h-8 rounded-full bg-[#1C1C1E] border border-white/5 flex items-center justify-center">
                                            {getRankIcon(user.rank)}
                                        </div>
                                    </div>
                                    
                                    <div className="col-span-6 font-bold text-white flex items-center gap-2">
                                        {user.username}
                                        {index === 0 && <span className="px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-400 text-[10px] uppercase tracking-wider">Champion</span>}
                                    </div>

                                    <div className="col-span-2 flex items-center justify-center gap-1.5 text-gray-300 font-medium">
                                        <Target className="w-3.5 h-3.5 text-blue-400" />
                                        {user.active_habits}
                                    </div>

                                    <div className="col-span-2 flex items-center justify-center gap-1.5 text-white font-bold">
                                        <Flame className="w-4 h-4 text-orange-500" />
                                        {user.total_streak}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
