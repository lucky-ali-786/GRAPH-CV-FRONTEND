import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GraphCVLogo from '../components/brand/GraphCVLogo';
import Footer from '../components/layout/Footer';

const AUTH_PATHS = new Set(['/login', '/register', '/signup']);

function resolvePostLoginPath(location) {
  const raw = location.state?.from?.pathname;
  if (typeof raw === 'string' && raw.startsWith('/') && !AUTH_PATHS.has(raw)) {
    const search = location.state?.from?.search || '';
    return `${raw}${search}`;
  }
  return '/';
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const result = await login({ email: email.trim(), password });
    setLoading(false);
    if (result.success) {
      navigate(resolvePostLoginPath(location), { replace: true });
    } else {
      setError(result.message || 'Sign in failed.');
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
                Sign in
              </h1>
              <p className="text-sm text-[#8E9994]">
                Open your resume vault, ATS scorecards, and LaTeX editor.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="text-xs font-medium text-[#8E9994]">
                  Email
                </label>
                <div className="relative">
                  <Mail size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="glass-well w-full h-11 rounded-xl pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="text-xs font-medium text-[#8E9994]">
                  Password
                </label>
                <div className="relative">
                  <Lock size={14} strokeWidth={1.65} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6963]" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="glass-well w-full h-11 rounded-xl pl-9 pr-3 text-sm text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/45 focus:outline-none"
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
                    <span>Signing in</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={15} strokeWidth={1.8} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[#8E9994] border-t border-white/[0.06] pt-4">
              New to Graph CV?{' '}
              <Link to="/register" className="text-[#3ECF8E] font-medium hover:underline">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
