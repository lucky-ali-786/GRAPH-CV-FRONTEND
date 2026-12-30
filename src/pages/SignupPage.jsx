import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GraphCVLogo from '../components/brand/GraphCVLogo';
import Footer from '../components/layout/Footer';
import { GridContainer, CornerCrosshairs } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';

const AUTH_PATHS = new Set(['/login', '/register', '/signup']);

function resolvePostAuthPath(location) {
  const raw = location.state?.from?.pathname;
  if (typeof raw === 'string' && raw.startsWith('/') && !AUTH_PATHS.has(raw)) {
    const search = location.state?.from?.search || '';
    return `${raw}${search}`;
  }
  return '/';
}

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const result = await register({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    setLoading(false);
    if (result.success) {
      navigate(resolvePostAuthPath(location), { replace: true });
    } else {
      setError(result.message || 'Account creation failed.');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] flex flex-col overflow-x-clip">
      <div aria-hidden="true" className="obsidian-ambient" />

      <main className="relative z-10 flex-1 flex flex-col">
        <GridContainer className="flex-1 flex flex-col items-center justify-center relative px-4 py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-arch-grid mask-radial-fade opacity-80"
          />

          <div className="relative z-10 w-full max-w-[400px] flex flex-col gap-6">
            <Link to="/" className="self-center focus-visible:rounded-lg">
              <GraphCVLogo size="md" />
            </Link>

            <div className="relative bg-[#111614]/90 backdrop-blur-xl border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_24px_60px_-24px_rgba(0,0,0,0.85)] p-7 sm:p-8 flex flex-col gap-6">
              <CornerCrosshairs bottom />

              <div className="flex flex-col gap-1.5 border-b border-white/[0.07] pb-5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#3ECF8E]">
                  Get Started
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#EDEDED]">
                  Create account
                </h1>
                <p className="text-sm text-[#8E9994]">
                  Create your workspace to score, sharpen, and export tailored resumes.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-name" className="text-xs font-medium text-[#8E9994]">
                    Name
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
                      className="w-full h-11 rounded-lg bg-[#070A09] border border-white/[0.08] pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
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
                      className="w-full h-11 rounded-lg bg-[#070A09] border border-white/[0.08] pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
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
                      className="w-full h-11 rounded-lg bg-[#070A09] border border-white/[0.08] pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none transition-colors duration-150"
                    />
                  </div>
                </div>

                {error && (
                  <div className="rounded-lg bg-[#F43F5E]/15 border border-[#F43F5E]/30 px-3 py-2.5 flex items-start gap-2 text-xs text-[#F43F5E]">
                    <AlertCircle size={14} strokeWidth={1.65} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <GridButton
                  type="submit"
                  variant="glass"
                  size="lg"
                  fullWidth
                  loading={loading}
                  rightIcon={ArrowRight}
                  rightIconEffect="nudge-right"
                  className="mt-1"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </GridButton>
              </form>

              <p className="text-center text-xs text-[#8E9994] border-t border-white/[0.07] pt-4">
                Already have an account?{' '}
                <Link to="/login" className="text-[#3ECF8E] font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </GridContainer>
      </main>

      <Footer />
    </div>
  );
}
