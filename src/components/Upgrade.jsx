import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  ShieldCheck,
  Infinity,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassButton from './ui/GlassButton';
import {
  AnimatedRoastIcon,
  AnimatedGraphNodesIcon,
  AnimatedScanJdIcon,
  AnimatedArrowRightIcon,
} from './icons/AnimatedIcons';
import { EASE_SILKY, DURATION } from '../lib/motion';

const EASE_OUT = EASE_SILKY;

export default function Upgrade() {
  const { user, getCurrentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  const handleUpgrade = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const result = await response.json();
      if (response.ok) {
        setSuccess(true);
        if (getCurrentUser) {
          await getCurrentUser();
        }
      } else {
        setError(result.message || 'Upgrade transaction failed.');
      }
    } catch (err) {
      setError('Unable to complete checkout. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const proFeatures = [
    {
      icon: Infinity,
      title: 'Unlimited evaluations',
      desc: 'Run roasts, enhancements, and ATS checks without monthly caps.',
    },
    {
      icon: AnimatedRoastIcon,
      title: 'Full critique history',
      desc: 'Revisit detailed section-level feedback whenever you tailor for a new role.',
    },
    {
      icon: AnimatedGraphNodesIcon,
      title: 'Quantified bullet rewrites',
      desc: 'Generate polished improvements across experience, projects, and achievements.',
    },
    {
      icon: AnimatedScanJdIcon,
      title: 'Multi-role job matching',
      desc: 'Compare separate resume versions against different job descriptions.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 md:py-12">
      <AnimatePresence mode="wait">
        {!success ? (
          <motion.div
            key="upgrade-screen"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.surface, ease: EASE_OUT }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
          >
            <div className="md:col-span-7 flex flex-col gap-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
                  Upgrade to Pro
                </h1>
                <p className="text-sm font-normal text-ink-secondary mt-2 leading-[1.6] max-w-lg">
                  One-time access removing credit limits across roasting, rewriting, and job matching.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {proFeatures.map((feat) => (
                  <div
                    key={feat.title}
                    className="glass-surface flex gap-3.5 p-4 rounded-2xl"
                  >
                    <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center shrink-0">
                      <feat.icon size={16} strokeWidth={1.6} className="text-ink-secondary" />
                    </div>
                    <div>
                      <h2 className="text-sm font-medium text-ink">{feat.title}</h2>
                      <p className="text-[13px] font-normal text-ink-secondary mt-0.5 leading-[1.55]">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="glass-surface rounded-2xl p-7 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-secondary">One-time access</span>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Lock size={11} strokeWidth={1.75} />
                    Secure checkout
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-medium text-ink">Pro Plan</h2>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="font-mono text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                      $25
                    </span>
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      USD
                    </span>
                  </div>
                  <p className="text-[13px] font-normal text-ink-secondary mt-2 leading-[1.6]">
                    No recurring subscription. Unlocks unlimited runs on your current account.
                  </p>
                </div>

                <div className="h-px bg-hairline" />

                {error && (
                  <div className="rounded-xl bg-danger-soft border border-danger/25 p-3 flex gap-2 items-start text-xs text-danger">
                    <AlertCircle size={14} strokeWidth={1.75} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <GlassButton
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={handleUpgrade}
                  disabled={user?.isPro}
                  loading={isLoading}
                  loadingText="Verifying..."
                  iconRight={user?.isPro ? undefined : AnimatedArrowRightIcon}
                >
                  {user?.isPro ? (
                    <>
                      <ShieldCheck size={15} strokeWidth={1.75} />
                      <span>Pro active</span>
                    </>
                  ) : (
                    'Activate Pro'
                  )}
                </GlassButton>

                <p className="text-xs text-ink-muted flex items-center justify-center gap-1.5">
                  <ShieldCheck size={13} strokeWidth={1.6} className="text-ink-secondary" />
                  Instant activation once payment completes
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success-screen"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.surface, ease: EASE_OUT }}
            className="glass-surface rounded-2xl border-success/35 p-10 sm:p-12 text-center flex flex-col items-center max-w-lg mx-auto gap-5"
          >
            <div className="w-11 h-11 rounded-xl bg-success-soft border border-success/30 flex items-center justify-center">
              <Check size={20} strokeWidth={2} className="text-success" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">Pro plan active</h1>
              <p className="text-sm text-ink-secondary mt-2 leading-[1.6]">
                Your account now has unlimited roast, enhancement, and ATS evaluation credits.
              </p>
            </div>
            <GlassButton
              variant="primary"
              size="md"
              onClick={() => navigate('/')}
              iconRight={AnimatedArrowRightIcon}
            >
              Return to workspace
            </GlassButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}