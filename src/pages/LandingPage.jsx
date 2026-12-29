import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Plus, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SiteNavbar from '../components/layout/SiteNavbar';
import Footer from '../components/layout/Footer';
import FeatureBentoGrid from '../components/landing/FeatureBentoGrid';

const GAUGE_RADIUS = 24;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_RADIUS;

export default function LandingPage() {
  const { user } = useAuth();
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const primaryLink = user ? '/profile' : '/register';

  const [cardHovered, setCardHovered] = useState(false);
  const [skillAdded, setSkillAdded] = useState(false);
  const [heroScore, setHeroScore] = useState(86);

  const isSkillActive = cardHovered || skillAdded;
  const targetScore = isSkillActive ? 92 : 86;

  useEffect(() => {
    if (prefersReduced) {
      setHeroScore(targetScore);
      return undefined;
    }
    if (heroScore === targetScore) return undefined;
    const step = targetScore > heroScore ? 1 : -1;
    const timer = setInterval(() => {
      setHeroScore((prev) => {
        if (prev === targetScore) {
          clearInterval(timer);
          return prev;
        }
        return prev + step;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [targetScore, prefersReduced, heroScore]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [location.hash]);

  const dashOffset = GAUGE_CIRC * (1 - heroScore / 100);

  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] overflow-x-clip flex flex-col">
      <div aria-hidden="true" className="obsidian-ambient" />

      <SiteNavbar />

      <main className="relative z-10 flex-1">
        <section className="min-h-0 max-w-5xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col items-start"
            >
              <span className="inline-flex items-center gap-2 bg-[#111614] border border-[#3ECF8E]/25 px-3 py-1 rounded-full font-mono text-[11px] text-[#3ECF8E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3ECF8E]" />
                <span>One-stop resume workspace</span>
              </span>

              <h1 className="mt-4 font-sans text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-[-0.035em] leading-[1.08] text-[#EDEDED]">
                Tailor your resume to every role, in one place.
              </h1>

              <p className="mt-4 font-sans text-[15px] leading-relaxed text-[#8E9994] max-w-md">
                Upload once, check your ATS match against any job description, sharpen weak bullets, and export clean LaTeX PDFs.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={primaryLink}
                  className="group h-10 px-4 text-sm bg-[#3ECF8E] text-[#06130E] font-semibold rounded-lg hover:bg-[#4AD99A] inline-flex items-center gap-2 active:scale-[0.98] transition-[background-color,transform] duration-150"
                >
                  <span>Start Tailoring Free</span>
                  <ArrowRight
                    size={14}
                    strokeWidth={1.9}
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  to="/evaluate"
                  className="h-10 px-4 text-sm bg-[#111614] border border-white/[0.1] text-[#EDEDED] font-medium rounded-lg hover:border-[#3ECF8E]/40 hover:bg-[#18201D] inline-flex items-center transition-colors duration-150"
                >
                  Try ATS Evaluator
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setCardHovered(true)}
              onMouseLeave={() => setCardHovered(false)}
              onFocus={() => setCardHovered(true)}
              onBlur={() => setCardHovered(false)}
              tabIndex={0}
              className="lg:col-span-6 rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8E9994]">
                  ATS Match Preview
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] font-medium text-[#3ECF8E]">
                  Strong Fit
                </span>
              </div>

              <div className="mt-4 rounded-xl bg-[#070A09] border border-white/[0.06] p-4 flex flex-col gap-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
                      <circle
                        cx="28"
                        cy="28"
                        r={GAUGE_RADIUS}
                        fill="none"
                        stroke="rgba(237,237,237,0.08)"
                        strokeWidth="4.5"
                      />
                      <motion.circle
                        cx="28"
                        cy="28"
                        r={GAUGE_RADIUS}
                        fill="none"
                        stroke="#3ECF8E"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={GAUGE_CIRC}
                        initial={false}
                        animate={{ strokeDashoffset: dashOffset }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono text-sm font-semibold leading-none text-[#EDEDED] tabular-nums">
                        {heroScore}
                      </span>
                      <span className="font-mono text-[8.5px] text-[#5C6963] mt-0.5 tabular-nums">
                        /100
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="font-sans text-[13px] font-medium text-[#EDEDED]">
                      Match Score
                    </span>
                    <span className="font-mono text-[11px] text-[#8E9994] tabular-nums">
                      {isSkillActive ? '+6 pts matched' : 'Toggle a missing skill to preview'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] text-[#3ECF8E] inline-flex items-center gap-1 whitespace-nowrap">
                    <Check size={10} strokeWidth={2.5} />
                    <span>React</span>
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] text-[#3ECF8E] inline-flex items-center gap-1 whitespace-nowrap">
                    <Check size={10} strokeWidth={2.5} />
                    <span>System Design</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSkillAdded((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-md border font-mono text-[10.5px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors duration-200 ${
                      isSkillActive
                        ? 'bg-[#3ECF8E]/15 border-[#3ECF8E]/45 text-[#3ECF8E]'
                        : 'bg-[#111614] border-white/[0.12] text-[#EDEDED] hover:border-[#3ECF8E]/40'
                    }`}
                  >
                    {isSkillActive ? (
                      <Check size={10} strokeWidth={2.5} />
                    ) : (
                      <Plus size={10} strokeWidth={2.5} className="text-[#8E9994]" />
                    )}
                    <span>CI/CD</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-[#070A09] border border-white/[0.06] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                  <span className="font-mono text-[11px] text-[#5C6963] line-through">
                    &ldquo;Built APIs&rdquo;
                  </span>
                  <span className="text-[#5C6963]" aria-hidden="true">→</span>
                  <span className="font-sans text-xs font-medium text-[#EDEDED]">
                    &ldquo;Cut API latency 42%&rdquo;
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] font-medium text-[#3ECF8E] inline-flex items-center gap-1 shrink-0">
                  <Download size={10} strokeWidth={1.75} />
                  <span>Export PDF</span>
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        <FeatureBentoGrid />

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
          <div className="rounded-2xl bg-[#111614] border border-white/[0.08] px-6 py-7 sm:px-8 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
                Ready to land more interviews?
              </h2>
              <p className="font-sans text-sm text-[#8E9994] max-w-md">
                Upload once, uncover missing skills, sharpen bullets, and export clean PDFs in minutes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={primaryLink}
                className="group h-10 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <span>Open Workspace</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.9}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/contact"
                className="h-10 px-4 rounded-lg bg-[#070A09] border border-white/[0.1] hover:border-[#3ECF8E]/40 hover:bg-[#18201D] text-[#EDEDED] text-sm font-medium inline-flex items-center transition-colors duration-150"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
