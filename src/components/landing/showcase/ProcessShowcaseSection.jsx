import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, FileCode2, Flame, GitPullRequest, Sparkles } from 'lucide-react';
import AnimatedIcon from '../../ui/AnimatedIcon';
import { GridBand, CornerCrosshairs } from '../../ui/GridLayout';
import GridButton from '../../ui/GridButton';
import UploadAnalyzeStage from './UploadAnalyzeStage';
import AnnotatedResumeStage from './AnnotatedResumeStage';
import EnhancerCursorStage from './EnhancerCursorStage';
import EnhancerDiffFeed from './EnhancerDiffFeed';
import RoasterCursorStage from './RoasterCursorStage';
import RoasterCritiqueFeed from './RoasterCritiqueFeed';
import LiveCursorEditorStage from './LiveCursorEditorStage';
import LiveResumePreviewStage from './LiveResumePreviewStage';
import OpenSourceCursorStage from './OpenSourceCursorStage';
import OpenSourceMatchedFeed from './OpenSourceMatchedFeed';

const LOOP_DURATION_MS = 8500;
const ENHANCER_LOOP_DURATION_MS = 9400;
const ROASTER_LOOP_DURATION_MS = 9400;
const OSS_LOOP_DURATION_MS = 9200;

const PHASE_SCHEDULE = [
  { phase: 1, delay: 1100 },
  { phase: 2, delay: 2400 },
  { phase: 3, delay: 3700 },
  { phase: 4, delay: 5300 },
];

const DEFAULT_RESUME = {
  name: 'Alex Rivera',
  role: 'Backend Software Engineer',
  bullet1: 'Built async task queues handling 10k+ daily jobs with 99.9% uptime.',
  bullet2: 'Optimized PostgreSQL queries and caching to cut p95 latency by 62%.',
  skills: 'TypeScript, Node.js, React, PostgreSQL, Docker',
};

function CaptionBar({ step, title, description, to }) {
  return (
    <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-[#111614]/80 flex items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <span className="w-6 h-6 rounded-[4px] font-mono text-xs font-semibold bg-[#3ECF8E]/15 border border-[#3ECF8E]/40 text-[#3ECF8E] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
          {step}
        </span>
        <p className="font-sans text-[13px] leading-relaxed text-[#8E9994]">
          <strong className="text-[#EDEDED] font-medium">{title}</strong>{' '}
          {description}
        </p>
      </div>

      <GridButton
        as={Link}
        to={to}
        variant="icon"
        size="sm"
        aria-label={`Open ${title}`}
        leftIcon={ArrowUpRight}
        leftIconEffect="external"
        className="shrink-0"
      />
    </div>
  );
}

export default function ProcessShowcaseSection() {
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const row3Ref = useRef(null);
  const row5Ref = useRef(null);
  const syncTimerRef = useRef(null);

  const row1InView = useInView(row1Ref, { amount: 0.15 });
  const row2InView = useInView(row2Ref, { amount: 0.15 });
  const row3InView = useInView(row3Ref, { amount: 0.15 });
  const row5InView = useInView(row5Ref, { amount: 0.15 });
  const prefersReduced = useReducedMotion();

  const [phase, setPhase] = useState(prefersReduced ? 4 : 0);
  const [row1Clicking, setRow1Clicking] = useState(false);

  const [enhancerStep, setEnhancerStep] = useState(prefersReduced ? 4 : 0);
  const [enhancerUpgradedCount, setEnhancerUpgradedCount] = useState(prefersReduced ? 2 : 0);
  const [enhancerClicking, setEnhancerClicking] = useState(false);

  const [roastStep, setRoastStep] = useState(prefersReduced ? 4 : 0);
  const [roastFlaggedCount, setRoastFlaggedCount] = useState(prefersReduced ? 3 : 0);
  const [roastClicking, setRoastClicking] = useState(false);

  const [ossStep, setOssStep] = useState(prefersReduced ? 4 : 0);
  const [ossMatchedCount, setOssMatchedCount] = useState(prefersReduced ? 3 : 0);
  const [ossClicking, setOssClicking] = useState(false);

  const [resume, setResume] = useState(DEFAULT_RESUME);
  const [activeField, setActiveField] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setPhase(4);
      setRow1Clicking(false);
      return undefined;
    }
    if (!row1InView) {
      setRow1Clicking(false);
      return undefined;
    }

    let timers = [];
    const runCycle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setPhase(0);
      setRow1Clicking(false);
      PHASE_SCHEDULE.forEach((step) => {
        timers.push(setTimeout(() => setPhase(step.phase), step.delay));
        if (step.phase === 1 || step.phase === 2 || step.phase === 3) {
          timers.push(setTimeout(() => setRow1Clicking(true), step.delay + 340));
          timers.push(setTimeout(() => setRow1Clicking(false), step.delay + 580));
        }
      });
      timers.push(setTimeout(runCycle, LOOP_DURATION_MS));
    };

    runCycle();
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [row1InView, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      setEnhancerStep(4);
      setEnhancerUpgradedCount(2);
      setEnhancerClicking(false);
      return undefined;
    }
    if (!row2InView) {
      setEnhancerClicking(false);
      return undefined;
    }

    let timers = [];
    const runCycle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setEnhancerStep(0);
      setEnhancerUpgradedCount(0);
      setEnhancerClicking(false);

      timers.push(setTimeout(() => setEnhancerStep(1), 900));
      timers.push(setTimeout(() => setEnhancerClicking(true), 1450));
      timers.push(setTimeout(() => setEnhancerClicking(false), 1700));

      timers.push(setTimeout(() => setEnhancerStep(2), 2400));
      timers.push(
        setTimeout(() => {
          setEnhancerClicking(true);
          setEnhancerUpgradedCount(1);
        }, 2950)
      );
      timers.push(setTimeout(() => setEnhancerClicking(false), 3200));

      timers.push(setTimeout(() => setEnhancerStep(3), 4300));
      timers.push(
        setTimeout(() => {
          setEnhancerClicking(true);
          setEnhancerUpgradedCount(2);
        }, 4850)
      );
      timers.push(setTimeout(() => setEnhancerClicking(false), 5100));

      timers.push(setTimeout(() => setEnhancerStep(4), 6200));
      timers.push(setTimeout(runCycle, ENHANCER_LOOP_DURATION_MS));
    };

    runCycle();
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [row2InView, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      setRoastStep(4);
      setRoastFlaggedCount(3);
      setRoastClicking(false);
      return undefined;
    }
    if (!row3InView) {
      setRoastClicking(false);
      return undefined;
    }

    let timers = [];
    const runCycle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setRoastStep(0);
      setRoastFlaggedCount(0);
      setRoastClicking(false);

      timers.push(setTimeout(() => setRoastStep(1), 900));
      timers.push(
        setTimeout(() => {
          setRoastClicking(true);
          setRoastFlaggedCount(1);
        }, 1450)
      );
      timers.push(setTimeout(() => setRoastClicking(false), 1700));

      timers.push(setTimeout(() => setRoastStep(2), 2500));
      timers.push(
        setTimeout(() => {
          setRoastClicking(true);
          setRoastFlaggedCount(2);
        }, 3050)
      );
      timers.push(setTimeout(() => setRoastClicking(false), 3300));

      timers.push(setTimeout(() => setRoastStep(3), 4100));
      timers.push(
        setTimeout(() => {
          setRoastClicking(true);
          setRoastFlaggedCount(3);
        }, 4650)
      );
      timers.push(setTimeout(() => setRoastClicking(false), 4900));

      timers.push(setTimeout(() => setRoastStep(4), 5700));
      timers.push(setTimeout(runCycle, ROASTER_LOOP_DURATION_MS));
    };

    runCycle();
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [row3InView, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      setOssStep(4);
      setOssMatchedCount(3);
      setOssClicking(false);
      return undefined;
    }
    if (!row5InView) {
      setOssClicking(false);
      return undefined;
    }

    let timers = [];
    const runCycle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setOssStep(0);
      setOssMatchedCount(0);
      setOssClicking(false);

      timers.push(setTimeout(() => setOssStep(1), 900));
      timers.push(
        setTimeout(() => {
          setOssClicking(true);
          setOssMatchedCount(1);
        }, 1450)
      );
      timers.push(setTimeout(() => setOssClicking(false), 1700));

      timers.push(setTimeout(() => setOssStep(2), 2500));
      timers.push(
        setTimeout(() => {
          setOssClicking(true);
          setOssMatchedCount(2);
        }, 3050)
      );
      timers.push(setTimeout(() => setOssClicking(false), 3300));

      timers.push(setTimeout(() => setOssStep(3), 4100));
      timers.push(
        setTimeout(() => {
          setOssClicking(true);
          setOssMatchedCount(3);
        }, 4650)
      );
      timers.push(setTimeout(() => setOssClicking(false), 4900));

      timers.push(setTimeout(() => setOssStep(4), 5700));
      timers.push(setTimeout(runCycle, OSS_LOOP_DURATION_MS));
    };

    runCycle();
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [row5InView, prefersReduced]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  const isDirty = useMemo(() => {
    return (
      resume.name !== DEFAULT_RESUME.name ||
      resume.role !== DEFAULT_RESUME.role ||
      resume.bullet1 !== DEFAULT_RESUME.bullet1 ||
      resume.bullet2 !== DEFAULT_RESUME.bullet2 ||
      resume.skills !== DEFAULT_RESUME.skills
    );
  }, [resume]);

  const handleChangeField = (field, value) => {
    setResume((prev) => ({ ...prev, [field]: value }));
    setIsSyncing(true);
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      setIsSyncing(false);
    }, 360);
  };

  const handleReset = () => {
    setResume(DEFAULT_RESUME);
    setIsSyncing(false);
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
  };

  return (
    <div id="features" className="flex flex-col">
      <GridBand crosshairs className="bg-[#0A0D0C]">
        <div className="px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#3ECF8E]">
            <span className="h-px w-4 bg-[#3ECF8E]/65" aria-hidden="true" />
            <span>The Workflow</span>
          </span>
          <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold text-[#EDEDED]">
            A workflow built for callbacks
          </h2>
          <p className="text-sm sm:text-base text-[#8E9994] max-w-xl mt-2.5 leading-relaxed">
            Upload your resume and target role, sharpen weak bullets, catch recruiter red flags, and export clean single-page PDFs with live editing.
          </p>
        </div>
      </GridBand>

      <div ref={row1Ref} className="relative border-b border-white/[0.07]">
        <CornerCrosshairs />
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          <div className="flex flex-col min-w-0">
            <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
              <UploadAnalyzeStage phase={phase} isClicking={row1Clicking} prefersReduced={prefersReduced} />
            </div>
            <CaptionBar
              step={1}
              title="Upload Resume & JD"
              description="Drop your resume and target job description to launch an instant gap scan."
              to="/evaluate"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
              <AnnotatedResumeStage phase={phase} prefersReduced={prefersReduced} />
            </div>
            <CaptionBar
              step={2}
              title="Visual Skill Match"
              description="See your exact ATS score with green verified skills and red missing gaps right on your resume."
              to="/evaluate"
            />
          </div>
        </div>
      </div>

      <div ref={row2Ref} className="relative border-b border-white/[0.07]">
        <CornerCrosshairs />
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <EnhancerCursorStage
              enhancerStep={enhancerStep}
              upgradedCount={enhancerUpgradedCount}
              clicking={enhancerClicking}
              prefersReduced={prefersReduced}
            />
          </div>

          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <EnhancerDiffFeed
              upgradedCount={enhancerUpgradedCount}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-[#111614]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-7 h-7 rounded-[4px] bg-[#3ECF8E]/12 border border-[#3ECF8E]/35 text-[#3ECF8E] flex items-center justify-center shrink-0">
              <AnimatedIcon icon={Sparkles} effect="spark" size={14} strokeWidth={1.65} />
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-[#8E9994]">
              <strong className="text-[#EDEDED] font-medium">Dual-Mode Enhancer</strong>{' '}
              Rewrite weak bullets with measurable impact in Normal mode or tailor directly to a target job description.
            </p>
          </div>

          <GridButton
            as={Link}
            to="/enhance"
            variant="secondary"
            size="sm"
            rightIcon={ArrowUpRight}
            rightIconEffect="external"
            className="shrink-0"
          >
            Open Enhancer
          </GridButton>
        </div>
      </div>

      <div ref={row3Ref} className="relative border-b border-white/[0.07]">
        <CornerCrosshairs />
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <RoasterCursorStage
              roastStep={roastStep}
              flaggedCount={roastFlaggedCount}
              clicking={roastClicking}
              prefersReduced={prefersReduced}
            />
          </div>

          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <RoasterCritiqueFeed
              flaggedCount={roastFlaggedCount}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-[#111614]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-7 h-7 rounded-[4px] bg-[#F43F5E]/12 border border-[#F43F5E]/35 text-[#F43F5E] flex items-center justify-center shrink-0">
              <AnimatedIcon icon={Flame} effect="spark" size={14} strokeWidth={1.65} />
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-[#8E9994]">
              <strong className="text-[#EDEDED] font-medium">Brutal Resume Roaster</strong>{' '}
              Get unfiltered recruiter-grade critiques that call out fluff, vague phrasing, and missing proof — with exact fixes.
            </p>
          </div>

          <GridButton
            as={Link}
            to="/roast"
            variant="secondary"
            size="sm"
            rightIcon={ArrowUpRight}
            rightIconEffect="external"
            className="shrink-0"
          >
            Roast Resume
          </GridButton>
        </div>
      </div>

      <div className="relative border-b border-white/[0.07]">
        <CornerCrosshairs />
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          <div className="bg-dot-matrix min-h-[380px] lg:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <LiveCursorEditorStage
              resume={resume}
              activeField={activeField}
              onSetActiveField={setActiveField}
              onChangeField={handleChangeField}
              onReset={handleReset}
              isDirty={isDirty}
            />
          </div>

          <div className="bg-dot-matrix min-h-[380px] lg:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <LiveResumePreviewStage
              resume={resume}
              activeField={activeField}
              isSyncing={isSyncing}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-[#111614]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-7 h-7 rounded-[4px] bg-[#3ECF8E]/12 border border-[#3ECF8E]/35 text-[#3ECF8E] flex items-center justify-center shrink-0">
              <AnimatedIcon icon={FileCode2} effect="file" size={14} strokeWidth={1.65} />
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-[#8E9994]">
              <strong className="text-[#EDEDED] font-medium">Live Cursor Editing</strong>{' '}
              Edit any line on the left and watch your formatted resume update instantaneously on the right.
            </p>
          </div>

          <GridButton
            as={Link}
            to="/latex"
            variant="secondary"
            size="sm"
            rightIcon={ArrowUpRight}
            rightIconEffect="external"
            className="shrink-0"
          >
            Open LaTeX Studio
          </GridButton>
        </div>
      </div>

      <div ref={row5Ref} className="relative border-b border-white/[0.07]">
        <CornerCrosshairs />
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <OpenSourceCursorStage
              ossStep={ossStep}
              matchedCount={ossMatchedCount}
              clicking={ossClicking}
              prefersReduced={prefersReduced}
            />
          </div>

          <div className="bg-dot-matrix h-[340px] sm:h-[380px] p-4 sm:p-6 bg-[#070A09] flex items-center justify-center">
            <OpenSourceMatchedFeed
              matchedCount={ossMatchedCount}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-[#111614]/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-7 h-7 rounded-[4px] bg-[#3ECF8E]/12 border border-[#3ECF8E]/35 text-[#3ECF8E] flex items-center justify-center shrink-0">
              <AnimatedIcon icon={GitPullRequest} effect="pulse" size={14} strokeWidth={1.65} />
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-[#8E9994]">
              <strong className="text-[#EDEDED] font-medium">Skill-Matched Open Source</strong>{' '}
              Turn your extracted resume skills into active, unassigned public GitHub issues — curated fresh daily.
            </p>
          </div>

          <GridButton
            as={Link}
            to="/open-source"
            variant="secondary"
            size="sm"
            rightIcon={ArrowUpRight}
            rightIconEffect="external"
            className="shrink-0"
          >
            Explore Open Source
          </GridButton>
        </div>
      </div>
    </div>
  );
}
