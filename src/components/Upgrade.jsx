import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Check, Zap, ShieldCheck, Infinity, CreditCard, ArrowRight, Lock, Loader2, Star, Flame, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Upgrade() {
  const { user, getCurrentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Get the base API URL from Vite environment variables
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  const handleUpgrade = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      
      const result = await response.json();
      if (response.ok) {
        setSuccess(true);
        // Sync user context state
        if (getCurrentUser) {
          await getCurrentUser();
        }
      } else {
        setError(result.message || 'Upgrade transaction failed.');
      }
    } catch (err) {
      setError('Network sync failure. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const proFeatures = [
    {
      icon: Infinity,
      title: 'Infinite Evaluation Credits',
      desc: 'No monthly limits or caps. Run unsparing critiques as many times as you require.',
      color: 'text-tertiary bg-tertiary/10'
    },
    {
      icon: Flame,
      title: 'Prioritized Roaster Engines',
      desc: 'Bypass standard queues with premium, ultra-fast critique models.',
      color: 'text-error bg-error/10'
    },
    {
      icon: Sparkles,
      title: 'Advanced AI Enhancement',
      desc: 'Unlock deeper semantic rewriting protocols and professional vocabulary patterns.',
      color: 'text-primary bg-primary/10'
    },
    {
      icon: Scale,
      title: 'Multi-Role ATS Alignment',
      desc: 'Align your document architecture against multiple target specifications concurrently.',
      color: 'text-secondary bg-secondary/10'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 min-h-[80vh] flex flex-col justify-center">
      <AnimatePresence mode="wait">
        {!success ? (
          <motion.div
            key="upgrade-screen"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
          >
            {/* Value Proposition */}
            <div className="md:col-span-7 flex flex-col gap-6">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest rounded-full">
                  Elite Protocol
                </span>
                <span className="flex items-center gap-1 text-[10px] text-on-surface-variant font-mono">
                  <Lock size={10} /> Secure End-to-End
                </span>
              </div>
              
              <div className="flex flex-col gap-2">
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic leading-none">
                  Unlock <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-tertiary to-secondary">Pro Access</span>
                </h1>
                <p className="text-on-surface-variant text-base font-medium max-w-md mt-2">
                  Upgrade your career optimization matrix. Supercharge your resume roasting, narrative syncing, and ATS alignments with zero boundaries.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 mt-4">
                {proFeatures.map((feat, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-surface-low border border-white/5 hover:border-white/10 transition-all">
                    <div className={`p-3 rounded-xl flex items-center justify-center h-fit ${feat.color}`}>
                      <feat.icon size={18} />
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-bold text-white text-sm tracking-tight">{feat.title}</h3>
                      <p className="text-xs text-on-surface-variant/80 mt-1 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Card */}
            <div className="md:col-span-5">
              <div className="relative p-1 rounded-[2.5rem] bg-gradient-to-b from-primary/30 via-white/5 to-white/10 shadow-2xl overflow-hidden group">
                {/* Glowing neon background elements */}
                <div className="absolute top-0 left-0 w-32 h-32 bg-primary/20 blur-[50px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-secondary/15 blur-[50px] rounded-full pointer-events-none" />

                <div className="relative bg-[#090d0e] rounded-[2.25rem] p-8 flex flex-col items-center text-center border border-white/5">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
                    <Star size={20} className="text-white animate-spin-slow" />
                  </div>

                  <span className="text-[10px] font-black uppercase text-on-surface-variant tracking-[0.25em]">One-Time Dispatch</span>
                  <h2 className="text-lg font-black text-white uppercase mt-1 tracking-tight">PRO PLAN</h2>

                  <div className="flex items-baseline gap-1 my-6">
                    <span className="text-5xl font-black text-white tracking-tighter">$25</span>
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">USD</span>
                  </div>

                  <p className="text-xs text-on-surface-variant/75 font-medium mb-8 max-w-[200px]">
                    Lifetime professional activation. No subscriptions, no hidden variables.
                  </p>

                  <div className="w-full h-px bg-white/5 mb-8" />

                  {error && (
                    <div className="w-full bg-error/10 border border-error/20 p-3 rounded-xl mb-4 text-left flex gap-2 items-start text-xs text-error font-medium">
                      <Star size={14} className="shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    onClick={handleUpgrade}
                    disabled={isLoading || user?.isPro}
                    className="w-full bg-primary text-on-primary font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 transition-all uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-primary/10 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Synchronizing Vault...
                      </>
                    ) : user?.isPro ? (
                      <>
                        <ShieldCheck size={14} />
                        Pro Plan Active
                      </>
                    ) : (
                      <>
                        Unlock Pro Status
                        <ArrowRight size={12} />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 mt-4 text-[9px] text-on-surface-variant font-medium uppercase tracking-wider">
                    <ShieldCheck size={11} className="text-green-400" />
                    <span>Instant activation after payment</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-panel p-12 md:p-16 rounded-[2.5rem] border border-green-500/20 bg-green-950/5 text-center flex flex-col items-center max-w-xl mx-auto"
          >
            <div className="w-20 h-20 rounded-[2.25rem] bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                <Check size={36} className="text-green-400" />
              </motion.div>
            </div>

            <span className="text-[10px] font-black uppercase text-green-400 tracking-[0.3em] mb-2">Transaction Approved</span>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase italic mb-4">
              Welcome to the <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-tertiary">Elite Tier</span>
            </h1>
            
            <p className="text-sm text-on-surface-variant max-w-sm font-medium mb-10 leading-relaxed">
              Your profile has been synchronized to the Pro Network. Enjoy unlimited, infinite critique, rewrite, and align workflows.
            </p>

            <button
              onClick={() => navigate('/')}
              className="bg-white text-black hover:bg-white/90 font-black px-10 py-4 rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-xl flex items-center gap-2"
            >
              Enter Dashboard
              <ArrowRight size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}