import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(username, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4 font-sans">
            <div className="max-w-md w-full space-y-10">
                <div className="text-center">
                    <div className="inline-block p-4 bg-white rounded-2xl mb-6 shadow-2xl">
                        <h1 className="text-4xl font-black text-black tracking-tighter leading-none">Trak.</h1>
                    </div>
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-[0.2em]">Master your Routine</p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    {error && (
                        <div className="text-red-500 text-center text-xs font-bold bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                            {error}
                        </div>
                    )}
                    
                    <div className="space-y-3">
                        <div className="group">
                            <input
                                type="text"
                                required
                                className="block w-full px-6 py-4 bg-[#141415] border border-white/5 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-all font-semibold text-sm"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                        <div className="group">
                            <input
                                type="password"
                                required
                                className="block w-full px-6 py-4 bg-[#141415] border border-white/5 rounded-2xl text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-all font-semibold text-sm"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="w-full py-4 px-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all shadow-xl text-xs uppercase tracking-widest active:scale-[0.98]"
                        >
                            Sign In
                        </button>
                    </div>

                    <div className="text-center mt-6">
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">
                            No account? <Link to="/signup" className="text-white hover:underline ml-1">Join the system</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
