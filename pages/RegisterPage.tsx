
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TempleOutline from '../background/TempleOutline';
import SacredFrame from '../components/SacredFrame';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const { signUp, session } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', contact: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Effect: Redirect logic removed - handled by PublicOnlyRoute wrapper

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validation
    if (!formData.name.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    // Step 1: Call signup with all fields including contact
    const { error: signUpError } = await signUp(
      formData.email,
      formData.password,
      formData.name,
      formData.contact
    );

    // Step 2: Handle errors
    if (signUpError) {
      setError(signUpError);
      setLoading(false);
      return;
    }

    // Step 3: Success - redirect based on session
    // If Supabase is configured to auto-confirm, we might have a session
    // Otherwise, redirect to login
    setSuccess('Account created successfully.');

    // Check if we have a session (handled by AuthContext listener)
    // We'll trust the listener to update state, but for navigation we might need to be explicit
    // However, simplest is to just push to login or dashboard

    setTimeout(() => {
      navigate('/login');
    }, 1000);
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-6 relative py-20 overflow-hidden">
      {/* Decorative Layering for Form */}
      <div className="absolute top-0 right-0 p-20 opacity-[0.05] pointer-events-none">
        <TempleOutline className="w-96 h-96" />
      </div>
      <div className="absolute bottom-0 left-0 p-20 opacity-[0.05] pointer-events-none rotate-180">
        <TempleOutline className="w-96 h-96" />
      </div>

      <div className="relative z-10 w-full max-w-lg fade-in-ritual">
        <SacredFrame className="bg-[#1A0303]/98 p-14 shadow-4xl border-[#C5A059]/30 backdrop-blur-3xl">
          <div className="text-center mb-16">
            <h1 className="h1-sacred text-4xl mb-4 metallic-gold-text tracking-tight uppercase glow-gold-metallic">Join the Source.</h1>
            <div className="sandalwood-divider w-20 mx-auto mb-6 opacity-30"></div>
            <p className="label-sacred opacity-50 text-[0.45rem] tracking-[0.4em] text-[#E6D5B8]">Community Membership Registration</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-10">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded p-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded p-3">
                <p className="text-green-400 text-sm">{success}</p>
              </div>
            )}
            <div className="space-y-3">
              <label className="label-sacred text-[0.6rem] opacity-50 uppercase tracking-widest text-[#E6D5B8]">Full Member Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                disabled={loading}
                className="w-full py-4 bg-transparent border-b border-[#C5A059]/30 focus:border-[#C5A059] outline-none text-[#F5F0E1] text-lg font-light placeholder:opacity-20 disabled:opacity-50"
                required
                placeholder="Shri Name"
              />
            </div>
            <div className="space-y-3">
              <label className="label-sacred text-[0.6rem] opacity-50 uppercase tracking-widest text-[#E6D5B8]">Contact Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                disabled={loading}
                className="w-full py-4 bg-transparent border-b border-[#C5A059]/30 focus:border-[#C5A059] outline-none text-[#F5F0E1] text-lg font-light placeholder:opacity-20 disabled:opacity-50"
                required
                placeholder="partner@ashram.in"
              />
            </div>
            <div className="space-y-3">
              <label className="label-sacred text-[0.6rem] opacity-50 uppercase tracking-widest text-[#E6D5B8]">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                disabled={loading}
                className="w-full py-4 bg-transparent border-b border-[#C5A059]/30 focus:border-[#C5A059] outline-none text-[#F5F0E1] text-lg font-light placeholder:opacity-20 disabled:opacity-50"
                required
                placeholder="••••••••"
              />
              <p className="text-[0.5rem] text-[#E6D5B8]/50">Min 6 characters</p>
            </div>
            <div className="space-y-3">
              <label className="label-sacred text-[0.6rem] opacity-50 uppercase tracking-widest text-[#E6D5B8]">Mobile Identification</label>
              <input
                type="tel"
                value={formData.contact}
                onChange={e => setFormData({ ...formData, contact: e.target.value })}
                disabled={loading}
                className="w-full py-4 bg-transparent border-b border-[#C5A059]/30 focus:border-[#C5A059] outline-none text-[#F5F0E1] text-lg font-light placeholder:opacity-20 disabled:opacity-50"
                placeholder="+91"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="cta-gold w-full py-6 text-[0.8rem] font-black uppercase tracking-[0.3em] mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : 'Register as Affiliate'}
            </button>
          </form>
          <p className="text-center mt-12 label-sacred text-[0.55rem] opacity-30 text-[#E6D5B8]">Member already? <a href="#/login" className="text-[#C5A059] underline underline-offset-8">Login Portal</a></p>
        </SacredFrame>
      </div>
    </div>
  );
};

export default RegisterPage;
