import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, AtSign, Mail, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GraphCVLogo from '../components/brand/GraphCVLogo';
import Footer from '../components/layout/Footer';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const result = await register({
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    setLoading(false);
    if (result.success) {
      navigate('/login');
    } else {
      setError(result.message || 'Account creation failed.');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] flex flex-col">
      <div aria-hidden="true" className="obsidian-ambient" />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-14">
        <div className="w-full max-w-sm flex flex-col gap-6">
          <Link to="/" className="self-center">
            <GraphCVLogo size="md" />
          </Link>

          <div className="glass-elevated rounded-2xl p-7 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
                Create account
              </h1>
              <p className="text-sm text-[#8E9994]">
                Create your workspace to score, sharpen, and export tailored resumes.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-name" className="text-xs font-medium text-[#8E9994]">
                  Full name
                </label>
                <div className="relative">
                  <User size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Alex Chen"
                    className="glass-well w-full h-10 rounded-xl pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-username" className="text-xs font-medium text-[#8E9994]">
                  Username
                </label>
                <div className="relative">
                  <AtSign size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="signup-username"
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="alexchen"
                    className="glass-well w-full h-10 rounded-xl pl-9 pr-3 text-sm font-mono text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-email" className="text-xs font-medium text-[#8E9994]">
                  Email
                </label>
                <div className="relative">
                  <Mail size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="glass-well w-full h-10 rounded-xl pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-password" className="text-xs font-medium text-[#8E9994]">
                  Password
                </label>
                <div className="relative">
                  <Lock size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="signup-password"
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Create password"
                    className="glass-well w-full h-10 rounded-xl pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-2.5 flex items-start gap-2 text-xs text-rose-400">
                  <AlertCircle size={14} strokeWidth={1.65} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 h-11 w-full rounded-xl bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Creating account</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight size={15} strokeWidth={1.8} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[#8E9994] border-t border-white/[0.06] pt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-[#3ECF8E] font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
