import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import GlassButton from './ui/GlassButton';
import { AnimatedArrowRightIcon } from './icons/AnimatedIcons';
import { EASE_SILKY, DURATION } from '../lib/motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-sm mx-auto py-12 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.surface, ease: EASE_SILKY }}
        className="glass-surface rounded-2xl p-7 sm:p-8"
      >
        <div className="mb-7">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Sign in to Graph CV
          </h1>
          <p className="text-[13.5px] font-normal text-ink-secondary mt-1.5 leading-[1.6]">
            Access your evaluations, history, and LaTeX editor.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-xs font-medium text-ink-secondary">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={14}
                strokeWidth={1.6}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full h-11 rounded-[12px] pl-10 pr-3.5 text-sm placeholder:text-ink-muted"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-xs font-medium text-ink-secondary">
              Password
            </label>
            <div className="relative">
              <Lock
                size={14}
                strokeWidth={1.6}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input w-full h-11 rounded-[12px] pl-10 pr-3.5 text-sm placeholder:text-ink-muted"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-danger-soft border border-danger/25 px-3 py-2.5 text-xs text-danger">
              <AlertCircle size={14} strokeWidth={1.75} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <GlassButton
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={loading}
            loadingText="Signing in..."
            iconRight={AnimatedArrowRightIcon}
            className="mt-1"
          >
            Sign in
          </GlassButton>
        </form>

        <div className="mt-6 pt-5 border-t border-hairline text-center">
          <p className="text-[13px] text-ink-secondary">
            No account yet?{' '}
            <Link to="/signup" className="text-ink font-medium hover:text-brand transition-colors duration-150">
              Create one
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}