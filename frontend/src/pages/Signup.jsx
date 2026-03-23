import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password, role);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4 font-sans">
            <div className="max-w-md w-full space-y-10">
                <div className="text-center">
                    <h1 className="text-4xl font-black text-white tracking-tighter leading-none mb-3 italic">Join the System</h1>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em]">Build better architectures</p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    {error && (
                        <div className="text-red-500 text-center text-xs font-bold bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                            {error}
                        </div>
                    )}
                    
                    <div className="space-y-3">
                        <input
                            type="text"
                            required
                            className="block w-full px-6 py-4 bg-[#141415] border border-white/5 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-all font-semibold text-sm"
                            placeholder="Pick a Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <input
                            type="email"
                            required
                            className="block w-full px-6 py-4 bg-[#141415] border border-white/5 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-all font-semibold text-sm"
                            placeholder="Enter Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input
                            type="password"
                            required
                            className="block w-full px-6 py-4 bg-[#141415] border border-white/5 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-all font-semibold text-sm"
                            placeholder="Secure Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex gap-2">
                        <button 
                            type="button" 
                            onClick={() => setRole('user')} 
                            className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${role === 'user' ? 'bg-white text-black' : 'bg-[#141415] text-gray-400 border border-white/5 hover:text-white'}`}
                        >
                            Builder
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setRole('mentor')} 
                            className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${role === 'mentor' ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-[#141415] text-gray-400 border border-white/5 hover:text-white'}`}
                        >
                            Mentor
                        </button>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="w-full py-4 px-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all shadow-xl text-xs uppercase tracking-widest active:scale-[0.98]"
                        >
                            Establish Account
                        </button>
                    </div>

                    <div className="text-center mt-6">
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">
                            Member? <Link to="/login" className="text-white hover:underline ml-1">Sign in here</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
