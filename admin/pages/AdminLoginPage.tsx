import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Flame, Eye, EyeOff, Shield } from 'lucide-react';
import { adminLogin, isAdminAuthenticated } from '../adminAuth';

const AdminLoginPage: React.FC = () => {
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Already authenticated — skip to dashboard
    if (isAdminAuthenticated()) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        await new Promise(r => setTimeout(r, 400)); // brief visual delay

        if (adminLogin(password)) {
            navigate('/admin/dashboard', { replace: true });
        } else {
            setError('Incorrect password. Access denied.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0D0101] flex items-center justify-center p-6">
            {/* Subtle background glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#C5A059]/4 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Card */}
                <div className="bg-[#120202] border border-[#C5A059]/15 rounded-sm shadow-2xl p-10">
                    {/* Brand */}
                    <div className="text-center mb-10">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#8e6c27] to-[#cf9e42] rounded-sm flex items-center justify-center mx-auto mb-5">
                            <Flame size={28} className="text-[#1A0303]" />
                        </div>
                        <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight mb-1">Admin Portal</h1>
                        <p className="text-[#E6D5B8]/30 text-xs tracking-[0.2em] uppercase">Jaya Janardhana Control Panel</p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-[#E6D5B8]/50 text-xs tracking-[0.2em] uppercase mb-2">
                                Admin Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter admin password"
                                    required
                                    className="w-full bg-[#1A0303] border border-[#C5A059]/15 text-[#F5F0E1] placeholder-[#E6D5B8]/20 rounded-sm px-4 py-3 pr-12 text-sm focus:outline-none focus:border-[#C5A059]/50 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E6D5B8]/30 hover:text-[#C5A059] transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="text-red-400 text-xs text-center">{error}</p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-bold py-3 rounded-sm text-sm tracking-widest uppercase hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-[#1A0303]/40 border-t-[#1A0303] rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Shield size={14} />
                                    Authenticate
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminLoginPage;
