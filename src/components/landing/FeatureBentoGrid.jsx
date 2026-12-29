import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  AlertCircle,
  X,
  Upload,
  ScanSearch,
  Sparkles,
  Download,
  FileText,
  FileCode2,
  GitPullRequest,
  ArrowRight,
  ChevronRight,
  Star,
} from 'lucide-react';
import AnimatedIcon from '../ui/AnimatedIcon';

const VAULT_CHIPS = ['Python', 'React', 'SQL', 'CI/CD'];

const ATS_NODES = [
  {
    id: 'mandatory',
    title: '9/10 Mandatory Skills',
    detail: 'Verified inside project bullets',
    tone: 'emerald',
    icon: Check,
  },
  {
    id: 'skills-only',
    title: 'Testing · Skills Only',
    detail: 'Mention in an experience bullet',
    tone: 'amber',
    icon: AlertCircle,
  },
  {
    id: 'missing',
    title: 'System Design · Missing',
    detail: 'Required in job description',
    tone: 'rose',
    icon: X,
  },
];

const LATEX_STEPS = [
  { id: 'ready', label: 'LaTeX Compiled' },
  { id: 'patched', label: 'Live PDF Preview Ready' },
];

const FLOW_NODES = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'score', label: 'Score', icon: ScanSearch },
  { id: 'enhance', label: 'Enhance', icon: Sparkles },
  { id: 'pdf', label: 'PDF', icon: Download },
];

const OSS_FEATURE_PILLS = ['Skill-matched', 'Unassigned & active', '12 fresh / day'];

const OSS_CASCADE_ITEMS = [
  {
    id: 'oss-cascade-0',
    skill: 'TypeScript',
    repo: 'vercel/next.js',
    stars: '128k',
    title: 'Fix route prefetch header mismatch on nested layouts',
  },
  {
    id: 'oss-cascade-1',
    skill: 'Python',
    repo: 'langchain-ai/langgraph',
    stars: '14.2k',
    title: 'Add checkpoint timeout guard for streaming subgraphs',
  },
  {
    id: 'oss-cascade-2',
    skill: 'Go',
    repo: 'gin-gonic/gin',
    stars: '81.4k',
    title: 'Avoid redundant slice allocation in context param parser',
  },
];

function nodeBadgeClass(tone, active) {
  if (!active) {
    return 'bg-[#070A09] border-white/[0.14] text-[#8E9994]';
  }
  if (tone === 'emerald') return 'bg-[#0E241B] border-[#3ECF8E] text-[#3ECF8E]';
  if (tone === 'amber') return 'bg-[#241B0B] border-amber-400 text-amber-400';
  return 'bg-[#261116] border-rose-400 text-rose-400';
}

function VaultCard({ prefersReduced }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="flex-1 rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="h-[115px] rounded-xl bg-[#070A09] border border-white/[0.06] p-3.5 flex items-center justify-between gap-3 overflow-hidden">
        <div className="relative w-[124px] h-full rounded-lg bg-[#111614] border border-white/[0.08] p-2.5 flex flex-col gap-1.5 overflow-hidden shrink-0">
          <div className="flex items-center gap-1.5">
            <FileText size={11} strokeWidth={1.75} className="text-[#3ECF8E] shrink-0" />
            <span className="font-mono text-[9.5px] text-[#EDEDED] whitespace-nowrap">resume-1.png</span>
          </div>
          <div className="h-1 w-14 rounded-full bg-white/[0.18] mt-1" />
          <div className="h-1 w-full rounded-full bg-white/[0.08]" />
          <div className="h-1 w-4/5 rounded-full bg-white/[0.08]" />
          <div className="h-1 w-3/4 rounded-full bg-white/[0.08]" />
          {hovered && !prefersReduced && (
            <motion.div
              aria-hidden="true"
              initial={{ y: -6 }}
              animate={{ y: 84 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#3ECF8E]"
            />
          )}
        </div>

        <div className="flex-1 grid grid-cols-2 gap-1.5 min-w-0">
          {VAULT_CHIPS.map((chip, idx) => (
            <motion.span
              key={chip}
              initial={false}
              animate={{
                borderColor: hovered ? 'rgba(62,207,142,0.4)' : 'rgba(237,237,237,0.08)',
                backgroundColor: hovered ? 'rgba(62,207,142,0.12)' : '#111614',
              }}
              transition={{ duration: 0.2, delay: hovered ? idx * 0.06 : 0 }}
              className="px-2 py-1.5 rounded-lg border font-mono text-[10.5px] text-[#EDEDED] flex items-center justify-between gap-1"
            >
              <span className="truncate">{chip}</span>
              {hovered && <Check size={10} strokeWidth={2.5} className="text-[#3ECF8E] shrink-0" />}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          Profile &amp; Skills Vault
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Upload once under a custom name. Your skills extract automatically for every tool.
        </p>
      </div>
    </div>
  );
}

function RoasterCard({ prefersReduced }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="flex-1 rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="h-[115px] rounded-xl bg-[#070A09] border border-white/[0.06] p-3.5 flex flex-col justify-center gap-2 overflow-hidden">
        <p className="font-mono text-[11px] text-[#8E9994] truncate">
          &ldquo;Spearheaded{' '}
          <span
            className={`px-1 rounded transition-colors duration-200 ${
              hovered ? 'bg-amber-500/15 text-amber-300' : 'text-[#8E9994]'
            }`}
          >
            various impactful
          </span>{' '}
          tasks&rdquo;
        </p>

        <motion.div
          initial={false}
          animate={{
            opacity: hovered ? 1 : 0.92,
            y: hovered || prefersReduced ? 0 : 1,
          }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={`rounded-lg border px-2.5 py-2 font-mono text-[11px] truncate transition-colors duration-200 ${
            hovered
              ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/35 text-[#EDEDED]'
              : 'bg-[#111614] border-white/[0.08] text-[#8E9994]'
          }`}
        >
          <span className={hovered ? 'text-[#3ECF8E] mr-1.5' : 'text-[#3ECF8E]/80 mr-1.5'}>
            Quick Fix:
          </span>
          Quantify: Built 6 APIs for 12k users
        </motion.div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          Candid Resume Roaster
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Catch vague buzzwords and weak lines fast—paired with direct fixes you can use.
        </p>
      </div>
    </div>
  );
}

function AtsDeepDiveCard({ prefersReduced }) {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [score, setScore] = useState(64);

  const running = hovered || clicked;

  useEffect(() => {
    if (!running) {
      setStepIndex(-1);
      setScore(64);
      return undefined;
    }
    if (prefersReduced) {
      setStepIndex(ATS_NODES.length - 1);
      setScore(88);
      return undefined;
    }
    setStepIndex(0);
    const timers = [
      setTimeout(() => setStepIndex(1), 220),
      setTimeout(() => setStepIndex(2), 440),
    ];
    return () => timers.forEach(clearTimeout);
  }, [running, prefersReduced]);

  useEffect(() => {
    const target = running ? 88 : 64;
    if (prefersReduced) {
      setScore(target);
      return undefined;
    }
    if (score === target) return undefined;
    const step = target > score ? 1 : -1;
    const timer = setInterval(() => {
      setScore((prev) => {
        if (prev === target) {
          clearInterval(timer);
          return prev;
        }
        return prev + step;
      });
    }, 22);
    return () => clearInterval(timer);
  }, [running, prefersReduced, score]);

  const progressScale = stepIndex < 0 ? 0 : (stepIndex + 1) / ATS_NODES.length;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setClicked(false);
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="h-full rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="flex flex-col gap-1.5">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          ATS Score Evaluator
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Compare any saved resume against a job description to see your match score, missing skills, and highest-impact fixes before applying.
        </p>
      </div>

      <div className="flex-1 rounded-xl bg-[#070A09] border border-white/[0.06] p-4 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
          <span className="font-mono text-[11px] text-[#8E9994]">Resume vs JD</span>
          <motion.button
            type="button"
            onClick={() => setClicked((prev) => !prev)}
            initial={false}
            animate={{ scale: running && !prefersReduced ? 0.96 : 1 }}
            transition={{ duration: 0.16 }}
            className={`h-7 px-2.5 rounded-md border font-mono text-[10.5px] font-semibold tabular-nums cursor-pointer transition-colors duration-200 ${
              running
                ? 'bg-[#3ECF8E] border-[#3ECF8E] text-[#06130E]'
                : 'bg-[#111614] border-white/[0.12] text-[#EDEDED] hover:border-[#3ECF8E]/40'
            }`}
          >
            {running ? `Scored · ${score}/100` : 'Run Check'}
          </motion.button>
        </div>

        <div className="relative pl-7 flex flex-col gap-4 my-auto">
          <div
            aria-hidden="true"
            className="absolute left-[9.5px] top-2.5 bottom-2.5 w-px bg-white/[0.08]"
          >
            <motion.div
              className="w-full h-full bg-[#3ECF8E] origin-top"
              initial={false}
              animate={{ scaleY: progressScale }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {ATS_NODES.map((node, idx) => {
            const Icon = node.icon;
            const lit = stepIndex >= idx;
            return (
              <div key={node.id} className="relative flex items-start gap-2">
                <span
                  className={`absolute -left-7 top-0.5 z-10 w-5 h-5 rounded-full border flex items-center justify-center transition-colors duration-200 ${nodeBadgeClass(
                    node.tone,
                    lit
                  )}`}
                >
                  <Icon className="w-3 h-3" strokeWidth={2.5} />
                </span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span
                    className={`font-sans text-[13px] font-medium leading-tight transition-colors duration-200 ${
                      lit ? 'text-[#EDEDED]' : 'text-[#8E9994]'
                    }`}
                  >
                    {node.title}
                  </span>
                  <span className="font-mono text-[10.5px] text-[#5C6963]">
                    {node.detail}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-base font-semibold text-[#EDEDED] tabular-nums">
                {score}
              </span>
              <span className="font-mono text-[11px] text-[#5C6963] tabular-nums">/ 100</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full border font-mono text-[10px] font-medium transition-colors duration-200 ${
                running
                  ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/35 text-[#3ECF8E]'
                  : 'bg-[#111614] border-white/[0.08] text-[#8E9994]'
              }`}
            >
              Strong Fit
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              className="h-full bg-[#3ECF8E] rounded-full origin-left"
              initial={false}
              animate={{ scaleX: score / 100 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function LatexDeepDiveCard({ prefersReduced }) {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);

  const running = hovered || clicked;

  useEffect(() => {
    if (!running) {
      setStepIndex(-1);
      return undefined;
    }
    if (prefersReduced) {
      setStepIndex(1);
      return undefined;
    }
    setStepIndex(0);
    const timer = setTimeout(() => setStepIndex(1), 280);
    return () => clearTimeout(timer);
  }, [running, prefersReduced]);

  const progressScale = stepIndex < 0 ? 0 : (stepIndex + 1) / LATEX_STEPS.length;
  const patched = stepIndex >= 1;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setClicked(false);
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="h-full rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="flex flex-col gap-1.5">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          LaTeX Studio &amp; Live PDF Preview
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Edit LaTeX side-by-side with a live PDF preview and export a clean PDF anytime.
        </p>
      </div>

      <div className="flex-1 rounded-xl bg-[#070A09] border border-white/[0.06] p-4 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#EDEDED]">
            <FileCode2 size={12} strokeWidth={1.75} className="text-[#3ECF8E]" />
            <span>LaTeX Source</span>
          </span>
          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              onClick={() => setClicked((prev) => !prev)}
              initial={false}
              animate={{ scale: running && !prefersReduced ? 0.96 : 1 }}
              transition={{ duration: 0.16 }}
              className={`h-7 px-2.5 rounded-md border font-mono text-[10.5px] font-semibold cursor-pointer transition-colors duration-200 ${
                running
                  ? 'bg-[#3ECF8E]/15 border-[#3ECF8E]/45 text-[#3ECF8E]'
                  : 'bg-[#111614] border-white/[0.12] text-[#EDEDED] hover:border-[#3ECF8E]/40'
              }`}
            >
              Compile PDF
            </motion.button>
            <span
              className={`h-7 px-2.5 rounded-md border font-mono text-[10.5px] inline-flex items-center gap-1 transition-colors duration-200 ${
                patched
                  ? 'bg-[#3ECF8E] border-[#3ECF8E] text-[#06130E] font-semibold'
                  : 'bg-[#111614] border-white/[0.08] text-[#8E9994]'
              }`}
            >
              <Download size={10} strokeWidth={1.75} />
              <span>Export PDF</span>
            </span>
          </div>
        </div>

        <pre className="my-auto font-mono text-[11.5px] leading-[1.95] text-[#EDEDED] overflow-x-auto bg-[#0A0D0C] rounded-lg border border-white/[0.06] px-3.5 py-3.5">
          <code>
            <span className="text-[#3ECF8E]">{'\\section'}</span>
            <span className="text-[#A7F3D0]">{'{Skills}'}</span>
            {'\n'}
            <span className="text-[#3ECF8E]">{'\\textbf'}</span>
            <span className="text-[#A7F3D0]">{'{Languages}'}</span>
            <span className="text-[#8E9994]">: Python, TypeScript</span>
            {'\n'}
            <span className="text-[#3ECF8E]">{'\\textbf'}</span>
            <span className="text-[#A7F3D0]">{'{Testing}'}</span>
            <span className="text-[#8E9994]">: Unit, Integration</span>
            {'\n'}
            <span className="text-[#3ECF8E]">{'\\textbf'}</span>
            <span className="text-[#A7F3D0]">{'{Tools}'}</span>
            <span className="text-[#8E9994]">: Git, Linux</span>
            <motion.span
              initial={false}
              animate={{
                opacity: patched ? 1 : 0,
                maxWidth: patched ? 100 : 0,
              }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block align-bottom overflow-hidden whitespace-nowrap rounded bg-[#3ECF8E]/15 text-[#3ECF8E]"
              style={{
                paddingLeft: patched ? 4 : 0,
                paddingRight: patched ? 4 : 0,
                marginLeft: patched ? 2 : 0,
              }}
            >
              {', CI/CD'}
            </motion.span>
          </code>
        </pre>

        <div className="relative pl-7 flex flex-col gap-3">
          <div
            aria-hidden="true"
            className="absolute left-[9.5px] top-2.5 bottom-2.5 w-px bg-white/[0.08]"
          >
            <motion.div
              className="w-full h-full bg-[#3ECF8E] origin-top"
              initial={false}
              animate={{ scaleY: progressScale }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {LATEX_STEPS.map((step, idx) => {
            const lit = stepIndex >= idx;
            return (
              <div key={step.id} className="relative flex items-center gap-2">
                <span
                  className={`absolute -left-7 z-10 w-5 h-5 rounded-full border flex items-center justify-center transition-colors duration-200 ${nodeBadgeClass(
                    'emerald',
                    lit
                  )}`}
                >
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                </span>
                <span
                  className={`font-mono text-[11px] transition-colors duration-200 ${
                    lit ? 'text-[#EDEDED]' : 'text-[#8E9994]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EnhancerCard({ prefersReduced }) {
  const [mode, setMode] = useState('jd-tailored');
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="flex-1 rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="h-[115px] rounded-xl bg-[#070A09] border border-white/[0.06] p-3.5 flex flex-col justify-between gap-2 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center p-0.5 rounded-md bg-[#111614] border border-white/[0.08]">
            {[
              { id: 'general', label: 'General' },
              { id: 'jd-tailored', label: 'JD-Tailored' },
            ].map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`px-2 py-0.5 rounded font-sans text-[10.5px] font-medium cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'bg-[#3ECF8E] text-[#06130E] font-semibold'
                      : 'text-[#8E9994] hover:text-[#EDEDED]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <span className="px-1.5 py-0.5 rounded bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10px] text-[#3ECF8E] tabular-nums">
            {mode === 'jd-tailored' ? '+22 Lift' : '+14 Lift'}
          </span>
        </div>

        <div className="relative overflow-hidden rounded-lg bg-[#111614] border border-white/[0.06] px-2.5 py-2 flex flex-col gap-0.5">
          {hovered && !prefersReduced && (
            <motion.div
              aria-hidden="true"
              initial={{ x: '-100%' }}
              animate={{ x: '120%' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#3ECF8E]/18 to-transparent"
            />
          )}
          <span className="relative z-10 font-mono text-[10px] text-[#5C6963] line-through truncate">
            Worked on backend APIs
          </span>
          <span className="relative z-10 font-mono text-[10.5px] text-[#3ECF8E] truncate">
            {mode === 'jd-tailored'
              ? 'Cut response time 41% via indexing'
              : 'Reduced peak latency 36% in prod'}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          Dual-Mode Enhancer
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Rewrite weak bullets with clear metrics or tailor directly to a target job description.
        </p>
      </div>
    </div>
  );
}

function FlowCard({ prefersReduced }) {
  const [hovered, setHovered] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  useEffect(() => {
    if (!hovered) {
      setActiveStep(-1);
      return undefined;
    }
    if (prefersReduced) {
      setActiveStep(FLOW_NODES.length - 1);
      return undefined;
    }
    setActiveStep(0);
    const timers = [
      setTimeout(() => setActiveStep(1), 220),
      setTimeout(() => setActiveStep(2), 440),
      setTimeout(() => setActiveStep(3), 660),
    ];
    return () => timers.forEach(clearTimeout);
  }, [hovered, prefersReduced]);

  const progressScale = activeStep < 0 ? 0 : activeStep / (FLOW_NODES.length - 1);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      className="flex-1 rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/30 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#3ECF8E]/45"
    >
      <div className="h-[115px] rounded-xl bg-[#070A09] border border-white/[0.06] px-4 flex items-center justify-center">
        <div className="relative w-full">
          <div
            aria-hidden="true"
            className="absolute left-8 right-8 top-4 h-px bg-white/[0.08]"
          >
            <motion.div
              className="h-full bg-[#3ECF8E] origin-left"
              initial={false}
              animate={{ scaleX: progressScale }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            />
            {hovered && !prefersReduced && (
              <motion.span
                aria-hidden="true"
                initial={{ left: '0%', opacity: 0 }}
                animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="absolute -top-[3px] -ml-[3px] w-[7px] h-[7px] rounded-full bg-[#3ECF8E]"
              />
            )}
          </div>

          <div className="relative grid grid-cols-4 gap-2">
            {FLOW_NODES.map((node, idx) => {
              const Icon = node.icon;
              const lit = activeStep >= idx;
              return (
                <div key={node.id} className="flex flex-col items-center gap-1.5 text-center">
                  <div
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-200 ${
                      lit
                        ? 'bg-[#3ECF8E]/15 border-[#3ECF8E] text-[#3ECF8E]'
                        : 'bg-[#111614] border-white/[0.12] text-[#8E9994]'
                    }`}
                  >
                    <Icon size={13} strokeWidth={1.75} />
                  </div>
                  <span
                    className={`font-mono text-[10.5px] transition-colors duration-200 ${
                      lit ? 'text-[#EDEDED]' : 'text-[#8E9994]'
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-sans text-[16px] font-semibold tracking-[-0.02em] text-[#EDEDED]">
          One Connected Flow
        </h3>
        <p className="font-sans text-[13.5px] leading-relaxed text-[#8E9994]">
          Score, rewrite, edit LaTeX, and export clean PDFs without juggling multiple tabs or tools.
        </p>
      </div>
    </div>
  );
}

function OpenSourceBentoCard({ prefersReduced }) {
  const navigate = useNavigate();
  const timersRef = useRef([]);
  const hoveredRef = useRef(false);

  const [isHovered, setIsHovered] = useState(false);
  const [firingIndex, setFiringIndex] = useState(null);
  const [matchedCount, setMatchedCount] = useState(0);
  const [impactPulse, setImpactPulse] = useState(0);
  const [isImpacting, setIsImpacting] = useState(false);
  const [cycleId, setCycleId] = useState(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timerId) => clearTimeout(timerId));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, delay) => {
    const timerId = setTimeout(() => {
      if (!hoveredRef.current) return;
      fn();
    }, delay);
    timersRef.current.push(timerId);
  }, []);

  const runFullCascade = useCallback(() => {
    clearTimers();
    if (!hoveredRef.current) return;

    const launchTimes = [60, 760, 1460];
    const impactTimes = [480, 1180, 1880];

    launchTimes.forEach((launchAt, index) => {
      schedule(() => {
        setFiringIndex(index);
      }, launchAt);

      schedule(() => {
        setFiringIndex(null);
        setMatchedCount(index + 1);
        setImpactPulse((prev) => prev + 1);
        setIsImpacting(true);
      }, impactTimes[index]);

      schedule(() => {
        setIsImpacting(false);
      }, impactTimes[index] + 240);
    });

    schedule(() => {
      setCycleId((prev) => prev + 1);
      setMatchedCount(0);
      setFiringIndex(null);
      setIsImpacting(false);
      runFullCascade();
    }, 4080);
  }, [clearTimers, schedule]);

  useEffect(() => {
    return () => {
      hoveredRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const handleCardEnter = () => {
    hoveredRef.current = true;
    clearTimers();
    setIsHovered(true);
    setFiringIndex(null);
    setCycleId((prev) => prev + 1);

    if (prefersReduced) {
      setMatchedCount(OSS_CASCADE_ITEMS.length);
      return;
    }

    setMatchedCount(0);
    runFullCascade();
  };

  const handleCardLeave = () => {
    hoveredRef.current = false;
    clearTimers();
    setIsHovered(false);
    setFiringIndex(null);
    setMatchedCount(0);
    setIsImpacting(false);
  };

  const hasImpact = impactPulse > 0 && isHovered && !prefersReduced;
  const firingSkill = firingIndex !== null ? OSS_CASCADE_ITEMS[firingIndex]?.skill : null;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        onMouseEnter={handleCardEnter}
        onMouseLeave={handleCardLeave}
        onClick={() => navigate('/open-source')}
        className="group cursor-pointer rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/35 hover:bg-[#141A18] p-5 sm:p-6 transition-colors duration-200 focus-within:border-[#3ECF8E]/45"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
          <div className="lg:col-span-5 flex flex-col items-start min-w-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#3ECF8E]">
              OPEN-SOURCE MATCHER
            </span>
            <h3 className="mt-1.5 font-sans text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#EDEDED]">
              Contribute to real repositories
            </h3>
            <p className="mt-2 font-sans text-sm text-[#8E9994] leading-relaxed">
              Turn your extracted resume skills into active, unassigned public GitHub issues — curated fresh daily without OAuth or noise.
            </p>

            <div className="flex flex-wrap gap-2 mt-3.5">
              {OSS_FEATURE_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="bg-[#070A09] border border-white/[0.08] text-[11px] font-mono text-[#8E9994] px-2.5 py-1 rounded-md whitespace-nowrap"
                >
                  {pill}
                </span>
              ))}
            </div>

            <Link
              to="/open-source"
              onClick={(event) => event.stopPropagation()}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#3ECF8E] hover:text-[#4AD99A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ECF8E]/60 rounded-sm"
            >
              <AnimatedIcon icon={GitPullRequest} effect="pulse" size={15} strokeWidth={1.65} />
              <span>Explore Open Source</span>
              <AnimatedIcon icon={ArrowRight} effect="nudge-right" size={15} strokeWidth={1.65} />
            </Link>
          </div>

          <div className="lg:col-span-7 pointer-events-none select-none rounded-xl bg-[#070A09] border border-white/[0.06] p-4 relative overflow-hidden min-w-0">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
              <span className="font-mono text-[11px] text-[#8E9994] truncate">
                Matched from your resume
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#111614] border border-[#3ECF8E]/25 font-mono text-[10.5px] font-medium text-[#3ECF8E] tabular-nums shrink-0">
                {isHovered ? `${matchedCount} / 3 matched` : '4 / 12 today'}
              </span>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-[142px_48px_1fr] items-center gap-3 sm:gap-0 mt-3">
              <div className="bg-[#111614] border border-white/[0.08] rounded-xl p-3 h-[224px] flex flex-col justify-between relative z-10">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <FileText size={14} strokeWidth={1.65} className="text-[#3ECF8E] shrink-0" />
                    <span className="font-mono text-[10px] tracking-[0.1em] text-[#8E9994]">
                      RESUME
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-4/5 rounded-full bg-white/[0.08]" />
                    <div className="h-1.5 w-3/5 rounded-full bg-white/[0.05]" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C6963] mb-1.5">
                    SKILLS
                  </span>

                  <div className="flex flex-col gap-2">
                    {OSS_CASCADE_ITEMS.map((item, idx) => {
                      const isFiring = isHovered && firingIndex === idx;
                      const isDone = isHovered && idx < matchedCount;
                      return (
                        <motion.div
                          key={item.id}
                          animate={{
                            scale: isFiring && !prefersReduced ? 1.04 : 1,
                          }}
                          transition={
                            prefersReduced
                              ? { duration: 0.1 }
                              : { type: 'spring', stiffness: 420, damping: 24 }
                          }
                          className={`font-mono text-[11px] px-2.5 py-1.5 rounded-md border flex items-center justify-between gap-1.5 transition-colors duration-200 ${
                            isFiring
                              ? 'bg-[#3ECF8E]/15 border-[#3ECF8E]/70 text-[#3ECF8E] shadow-[0_0_16px_-4px_rgba(62,207,142,0.5)]'
                              : isDone
                                ? 'bg-[#0A0D0C] border-[#3ECF8E]/30 text-[#EDEDED]'
                                : 'bg-[#0A0D0C] border-white/[0.08] text-[#8E9994]'
                          }`}
                        >
                          <span className="truncate">{item.skill}</span>
                          {isFiring ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#3ECF8E] shrink-0 shadow-[0_0_8px_rgba(62,207,142,0.9)]" />
                          ) : isDone ? (
                            <Check size={12} strokeWidth={1.85} className="text-[#3ECF8E] shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-white/[0.12] shrink-0" />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center justify-center relative h-[224px] z-20">
                <div className="w-full border-t border-dashed border-white/[0.12]" />
                <span
                  aria-hidden="true"
                  className={`absolute z-0 flex items-center justify-center w-5 h-5 rounded-full bg-[#070A09] border transition-[color,border-color,opacity] duration-150 ${
                    firingSkill
                      ? 'border-[#3ECF8E]/60 text-[#3ECF8E] opacity-0'
                      : 'border-white/[0.1] text-[#5C6963] opacity-100'
                  }`}
                >
                  <ChevronRight size={13} strokeWidth={1.65} />
                </span>

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-40">
                  <AnimatePresence>
                    {firingSkill && !prefersReduced && (
                      <motion.span
                        key={`${cycleId}-${firingIndex}`}
                        initial={{ x: -36, scale: 0.88, opacity: 0 }}
                        animate={{
                          x: [-36, 0, 24, 54],
                          scale: [0.88, 1.05, 1.0, 0.78],
                          opacity: [0, 1, 1, 0],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.42,
                          times: [0, 0.12, 0.85, 1],
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="bg-[#3ECF8E] text-[#06130E] font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-[0_0_24px_rgba(62,207,142,0.85)] whitespace-nowrap"
                      >
                        {firingSkill}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <motion.div
                initial={false}
                animate={
                  isImpacting && !prefersReduced
                    ? {
                        x: [0, 3.5, -1, 0],
                        borderColor: 'rgba(62,207,142,0.75)',
                        boxShadow: '0 0 22px -6px rgba(62,207,142,0.45)',
                      }
                    : {
                        x: 0,
                        borderColor: isHovered
                          ? 'rgba(62,207,142,0.30)'
                          : 'rgba(255,255,255,0.08)',
                        boxShadow: '0 0 0px 0px rgba(62,207,142,0)',
                      }
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-[224px] rounded-xl bg-[#0D1210] border border-white/[0.08] p-3 flex flex-col overflow-hidden z-10 min-w-0"
              >
                <AnimatePresence>
                  {hasImpact && (
                    <motion.span
                      key={`ripple-${impactPulse}`}
                      aria-hidden="true"
                      initial={{ scale: 0.2, opacity: 0.75 }}
                      animate={{ scale: 2.5, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.38, ease: 'easeOut' }}
                      className="pointer-events-none absolute -left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#3ECF8E]/35"
                    />
                  )}
                </AnimatePresence>

                <div className="relative z-10 flex items-center justify-between gap-2 mb-2 shrink-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C6963]">
                    MATCHED ISSUES
                  </span>
                  {!isHovered ? (
                    <span className="font-mono text-[10px] text-[#5C6963] tabular-nums">
                      Hover to match
                    </span>
                  ) : matchedCount < OSS_CASCADE_ITEMS.length ? (
                    <span className="font-mono text-[10px] text-[#3ECF8E] tabular-nums">
                      Matching {matchedCount}/3...
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-[#3ECF8E] tabular-nums inline-flex items-center gap-1">
                      <Check size={10} strokeWidth={2.2} />
                      <span>3/3 matched</span>
                    </span>
                  )}
                </div>

                <div className="relative z-10 flex-1 flex flex-col gap-1.5 min-w-0">
                  {OSS_CASCADE_ITEMS.map((item, idx) => {
                    const showResting = !isHovered;
                    const showMatched = isHovered && idx < matchedCount;

                    if (isHovered && !showMatched) {
                      return (
                        <div
                          key={`${cycleId}-empty-${item.id}`}
                          aria-hidden="true"
                          className="h-[54px] rounded-lg border border-dashed border-white/[0.11] bg-[#0A0D0C]/45"
                        />
                      );
                    }

                    return (
                      <motion.div
                        key={showMatched ? `${cycleId}-filled-${item.id}` : `rest-${item.id}`}
                        initial={
                          showMatched && !prefersReduced
                            ? { opacity: 0, x: -16, scale: 0.95 }
                            : false
                        }
                        animate={{ opacity: showResting ? 0.72 : 1, x: 0, scale: 1 }}
                        transition={
                          showMatched && !prefersReduced
                            ? { type: 'spring', stiffness: 420, damping: 26 }
                            : { duration: 0.2 }
                        }
                        className={`h-[54px] rounded-lg px-2.5 py-2 flex flex-col justify-center border min-w-0 ${
                          showMatched
                            ? 'bg-[#111614] border-[#3ECF8E]/35'
                            : 'bg-[#111614]/75 border-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10px]">
                            <span className="text-[#8E9994] truncate">{item.repo}</span>
                            <span className="text-[#5C6963]" aria-hidden="true">·</span>
                            <span className="text-[#3ECF8E] shrink-0">{item.skill}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8E9994] tabular-nums shrink-0">
                            <Star
                              size={10}
                              strokeWidth={1.65}
                              className={showMatched ? 'text-[#F59E0B]' : 'text-[#5C6963]'}
                            />
                            <span>{item.stars}</span>
                          </span>
                        </div>
                        <p className="font-sans text-[11.5px] font-medium text-[#EDEDED] truncate mt-0.5">
                          {item.title}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FeatureBentoGrid() {
  const prefersReduced = useReducedMotion();

  return (
    <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="mb-7">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#3ECF8E]">
          HOW GRAPH CV WORKS
        </span>
        <h2 className="mt-1.5 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
          From upload to final PDF.
        </h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <div className="flex flex-col gap-4">
            <VaultCard prefersReduced={prefersReduced} />
            <RoasterCard prefersReduced={prefersReduced} />
          </div>
          <AtsDeepDiveCard prefersReduced={prefersReduced} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <LatexDeepDiveCard prefersReduced={prefersReduced} />
          <div className="flex flex-col gap-4">
            <EnhancerCard prefersReduced={prefersReduced} />
            <FlowCard prefersReduced={prefersReduced} />
          </div>
        </div>

        <OpenSourceBentoCard prefersReduced={prefersReduced} />
      </div>
    </section>
  );
}
