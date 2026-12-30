import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Plus,
  Download,
  ScanSearch,
  Sparkles,
  FileCode2,
  GitPullRequest,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SiteNavbar from '../components/layout/SiteNavbar';
import Footer from '../components/layout/Footer';
import AnimatedIcon from '../components/ui/AnimatedIcon';
import { GridContainer, GridBand, HairlineGrid } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';
import ProcessShowcaseSection from '../components/landing/showcase/ProcessShowcaseSection';

const GAUGE_RADIUS = 24;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_RADIUS;

const CAPABILITY_STRIP = [
  {
    index: '01',
    title: 'ATS Gap Audit',
    description: 'Weighted score breakdown with matched and missing skill matrix.',
    to: '/evaluate',
    icon: ScanSearch,
    effect: 'pulse',
  },
  {
    index: '02',
    title: 'JD Bullet Enhancer',
    description: 'Quantified rewrites tailored to your target job description.',
    to: '/enhance',
    icon: Sparkles,
    effect: 'spark',
  },
  {
    index: '03',
    title: 'Live LaTeX Studio',
    description: 'Split-pane source editor with instant compiled PDF preview.',
    to: '/latex',
    icon: FileCode2,
    effect: 'file',
  },
  {
    index: '04',
    title: 'Open-Source Matcher',
    description: 'Daily active public issues matched to your saved resume stack.',
    to: '/open-source',
    icon: GitPullRequest,
    effect: 'pulse',
  },
];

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
        <GridContainer>
          <GridBand crosshairs className="overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-arch-grid mask-radial-fade"
            />
            <div className="relative z-10 px-4 sm:px-6 lg:px-10 py-14 sm:py-18 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 flex flex-col items-start"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#3ECF8E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3ECF8E]" />
                  <span>One-stop resume workspace</span>
                </span>

                <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#EDEDED]">
                  Tailor your resume to every role, in one place.
                </h1>

                <p className="mt-5 font-sans text-[15px] sm:text-base leading-relaxed text-[#8E9994] max-w-md">
                  Upload once, check your ATS match against any job description, sharpen weak bullets, and export clean LaTeX PDFs.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <GridButton
                    as={Link}
                    to={primaryLink}
                    variant="glass"
                    size="lg"
                    rightIcon={ArrowRight}
                    rightIconEffect="nudge-right"
                  >
                    Start Tailoring Free
                  </GridButton>
                  <GridButton
                    as={Link}
                    to="/evaluate"
                    variant="secondary"
                    size="lg"
                  >
                    Try ATS Evaluator
                  </GridButton>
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
                className="lg:col-span-6 rounded-xl bg-[#111614] border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] hover:border-white/[0.16] p-5 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E9994]">
                    ATS Match Preview
                  </span>
                  <span className="px-2 py-0.5 rounded-[5px] bg-[#3ECF8E]/10 border border-[#3ECF8E]/35 font-mono text-[11px] tracking-[0.03em] font-medium text-[#3ECF8E]">
                    Strong Fit
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-[#070A09] border border-white/[0.07] p-4 flex flex-col gap-3.5">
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
                    <span className="px-2 py-0.5 rounded-[5px] bg-[#3ECF8E]/10 border border-[#3ECF8E]/30 font-mono text-[11px] text-[#3ECF8E] inline-flex items-center gap-1 whitespace-nowrap">
                      <Check size={10} strokeWidth={2.5} />
                      <span>React</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-[5px] bg-[#3ECF8E]/10 border border-[#3ECF8E]/30 font-mono text-[11px] text-[#3ECF8E] inline-flex items-center gap-1 whitespace-nowrap">
                      <Check size={10} strokeWidth={2.5} />
                      <span>System Design</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSkillAdded((prev) => !prev)}
                      className={`px-2 py-0.5 rounded-[4px] border font-mono text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-[border-color,background-color,color] duration-200 ${
                        isSkillActive
                          ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/45 text-[#3ECF8E]'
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

                <div className="mt-3 rounded-xl bg-[#070A09] border border-white/[0.07] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                    <span className="font-mono text-[11px] text-[#5C6963] line-through">
                      &ldquo;Built APIs&rdquo;
                    </span>
                    <span className="text-[#5C6963]" aria-hidden="true">→</span>
                    <span className="font-sans text-xs font-medium text-[#EDEDED]">
                      &ldquo;Cut API latency 42%&rdquo;
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-[5px] bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] font-medium text-[#3ECF8E] inline-flex items-center gap-1 shrink-0">
                    <Download size={10} strokeWidth={1.75} />
                    <span>Export PDF</span>
                  </span>
                </div>
              </motion.div>
            </div>
          </GridBand>

          <GridBand crosshairs>
            <HairlineGrid colsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITY_STRIP.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group bg-[#0A0D0C] hover:bg-[#141A17] px-5 py-6 flex flex-col justify-between gap-5 transition-colors duration-150"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#5C6963] tabular-nums">
                      {item.index}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-[#111614] border border-white/[0.08] group-hover:border-[#3ECF8E]/35 flex items-center justify-center text-[#3ECF8E] transition-colors duration-150">
                      <AnimatedIcon icon={item.icon} effect={item.effect} size={15} strokeWidth={1.65} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-sans text-[14.5px] font-semibold tracking-[-0.015em] text-[#EDEDED] group-hover:text-[#3ECF8E] transition-colors duration-150">
                        {item.title}
                      </h2>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.65}
                        className="text-[#5C6963] group-hover:text-[#3ECF8E] transition-colors duration-150 shrink-0"
                      />
                    </div>
                    <p className="font-sans text-[12.5px] leading-relaxed text-[#8E9994]">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </HairlineGrid>
          </GridBand>

          <ProcessShowcaseSection />

          <GridBand crosshairs borderBottom={false} className="overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-arch-grid mask-radial-fade opacity-60"
            />
            <div className="relative z-10 px-4 sm:px-6 lg:px-10 py-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-lg">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#3ECF8E]">
                  Get Started
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#EDEDED]">
                  Ready to land more interviews?
                </h2>
                <p className="font-sans text-sm text-[#8E9994] leading-relaxed">
                  Upload once, uncover missing skills, sharpen bullets, and export clean PDFs in minutes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <GridButton
                  as={Link}
                  to={primaryLink}
                  variant="glass"
                  size="lg"
                  rightIcon={ArrowRight}
                  rightIconEffect="nudge-right"
                >
                  Open Workspace
                </GridButton>
                <GridButton
                  as={Link}
                  to="/contact"
                  variant="secondary"
                  size="lg"
                >
                  Contact Us
                </GridButton>
              </div>
            </div>
          </GridBand>
        </GridContainer>
      </main>

      <Footer />
    </div>
  );
}
