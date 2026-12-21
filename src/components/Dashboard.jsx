import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import HeroStagePreview from './landing/HeroStagePreview';
import DualImageTile from './landing/DualImageTile';
import ThreeNodeJudgeTile from './landing/ThreeNodeJudgeTile';
import LatexEditorTile from './landing/LatexEditorTile';
import JudgeVerdictTile from './landing/JudgeVerdictTile';
import GlassButton from './ui/GlassButton';
import { EASE_SILKY, DURATION } from '../lib/motion';
import {
  AnimatedScanJdIcon,
  AnimatedGraphNodesIcon,
  AnimatedRoastIcon,
  AnimatedLatexIcon,
  AnimatedArrowRightIcon,
} from './icons/AnimatedIcons';

const WORKSPACE_TOOLS = [
  {
    id: 'ats-match',
    path: '/ats-match',
    name: 'ATS Match',
    summary: 'Upload your resume and target job description to score alignment and uncover missing skills.',
    icon: AnimatedScanJdIcon,
  },
  {
    id: 'enhancer',
    path: '/enhancer',
    name: 'Enhancer',
    summary: 'Turn vague bullet points into concise, quantified achievements reviewed by specialized evaluators.',
    icon: AnimatedGraphNodesIcon,
  },
  {
    id: 'roaster',
    path: '/roaster',
    name: 'Roaster',
    summary: 'Get candid, practical feedback on weak verbs, unclear ownership, and missing metrics.',
    icon: AnimatedRoastIcon,
  },
  {
    id: 'resume-builder',
    path: '/resume-builder',
    name: 'LaTeX Editor',
    summary: 'Write your resume with live preview and export a clean, print-ready PDF.',
    icon: AnimatedLatexIcon,
  },
];

const EASE_OUT = EASE_SILKY;

function ToolCard({ tool, user, onOpen }) {
  const [hovered, setHovered] = useState(false);
  const Icon = tool.icon;

  return (
    <button
      type="button"
      onClick={() => onOpen(tool.path)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group glass-surface-hover text-left p-6 rounded-2xl flex flex-col justify-between gap-6 cursor-pointer hover:-translate-y-0.5"
    >
      <div className="flex flex-col gap-3.5">
        <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center">
          <Icon
            size={18}
            hovered={hovered}
            className="text-ink-secondary group-hover:text-brand transition-colors duration-200"
          />
        </div>
        <div>
          <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-ink">
            {tool.name}
          </h3>
          <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.6] mt-1.5">
            {tool.summary}
          </p>
        </div>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-ink-secondary group-hover:text-ink transition-colors duration-200">
        <span>{user ? 'Open' : 'Sign in'}</span>
        <AnimatedArrowRightIcon size={13} hovered={hovered} />
      </span>
    </button>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleScrollToWorkflow = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col gap-24 md:gap-28 pb-16">
      <section className="relative pt-10 sm:pt-16 pb-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
          className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.03em] leading-[1.08] text-ink">
            Evaluate, refine, and typeset your resume for every role.
          </h1>

          <p className="text-[15.5px] sm:text-base font-normal text-ink-secondary leading-[1.6] max-w-2xl">
            Graph CV reads screenshots of your resume and target job description to deliver candid
            roasts, ATS alignment scores, and quantified bullet rewrites synthesized by three
            focused reviewers and a Final Verdict. When your edits are ready, write, preview, and
            export your final PDF in the built-in LaTeX editor.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <GlassButton
              as={Link}
              to={user ? '/ats-match' : '/signup'}
              variant="primary"
              size="lg"
              iconRight={AnimatedArrowRightIcon}
            >
              {user ? 'Open ATS Match' : 'Get started'}
            </GlassButton>

            {user ? (
              <GlassButton
                as={Link}
                to="/resume-builder"
                variant="secondary"
                size="lg"
              >
                Open LaTeX Editor
              </GlassButton>
            ) : (
              <GlassButton
                variant="secondary"
                size="lg"
                onClick={handleScrollToWorkflow}
              >
                <span>How it works</span>
                <ArrowDown size={15} strokeWidth={1.8} />
              </GlassButton>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.reveal + 0.06, delay: 0.08, ease: EASE_OUT }}
          className="mt-14 sm:mt-16"
        >
          <HeroStagePreview />
        </motion.div>
      </section>

      <section id="how-it-works" className="flex flex-col gap-8 scroll-mt-24">
        <div className="flex flex-col gap-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            Built around how you actually apply
          </h2>
          <p className="text-sm sm:text-[15px] font-normal text-ink-secondary leading-[1.6]">
            Explore how your resume and job description move from intake to actionable feedback
            and clean PDF export.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <DualImageTile />
          <ThreeNodeJudgeTile />
          <LatexEditorTile />
          <JudgeVerdictTile />
        </div>
      </section>

      <section id="tools" className="flex flex-col gap-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
              Workspace tools
            </h2>
            <p className="text-sm font-normal text-ink-secondary mt-1.5 leading-[1.6]">
              {user
                ? 'Jump straight into any review workflow or open the LaTeX editor.'
                : 'Sign in to upload documents, review results, and keep your history saved.'}
            </p>
          </div>
          {!user && (
            <GlassButton as={Link} to="/login" variant="ghost" size="sm">
              Sign in to workspace
            </GlassButton>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORKSPACE_TOOLS.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              user={user}
              onOpen={(path) => navigate(path)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
