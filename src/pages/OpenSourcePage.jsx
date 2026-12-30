import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, FileUp, GitPullRequest, RotateCw, Sparkles } from 'lucide-react';
import { ossApi } from '../services/api';
import { useToast } from '../components/ui/ToastProvider';
import AnimatedIcon from '../components/ui/AnimatedIcon';
import { GridBand, HairlineGrid, WorkspaceHeaderBand } from '../components/ui/GridLayout';
import GridButton from '../components/ui/GridButton';
import OpenSourceLoader from '../components/oss/OpenSourceLoader';
import IssueCard, { getIssueKey } from '../components/oss/IssueCard';

const DEFAULT_DAILY_LIMIT = 12;

function normalizeOssPayload(data) {
  const rawIssues = Array.isArray(data?.issues)
    ? data.issues
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.recommendations)
        ? data.recommendations
        : [];
  const dailyLimit =
    Number.isFinite(Number(data?.dailyLimit)) && Number(data?.dailyLimit) > 0
      ? Number(data.dailyLimit)
      : DEFAULT_DAILY_LIMIT;
  const unlockedToday = Number.isFinite(Number(data?.unlockedToday))
    ? Math.max(0, Number(data.unlockedToday))
    : rawIssues.length;
  const remainingToday = Number.isFinite(Number(data?.remainingToday))
    ? Math.max(0, Number(data.remainingToday))
    : Math.max(0, dailyLimit - unlockedToday);
  const limitReached =
    Boolean(data?.limitReached) || (remainingToday === 0 && unlockedToday >= dailyLimit);
  const hasSkills = typeof data?.hasSkills === 'boolean' ? data.hasSkills : null;

  return {
    issues: rawIssues,
    dailyLimit,
    unlockedToday,
    remainingToday,
    limitReached,
    hasSkills,
  };
}

function deduplicateIssues(existing, incoming) {
  const seen = new Set();
  const merged = [];
  let addedCount = 0;

  existing.forEach((item, index) => {
    const key = getIssueKey(item, index);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  });

  incoming.forEach((item, index) => {
    const key = getIssueKey(item, existing.length + index);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
      addedCount += 1;
    }
  });

  return { merged, addedCount };
}

export default function OpenSourcePage() {
  const prefersReduced = useReducedMotion();
  const { toast } = useToast();
  const mountedRef = useRef(true);
  const issuesRef = useRef([]);

  const [issues, setIssues] = useState([]);
  const [dailyLimit, setDailyLimit] = useState(DEFAULT_DAILY_LIMIT);
  const [unlockedToday, setUnlockedToday] = useState(0);
  const [remainingToday, setRemainingToday] = useState(DEFAULT_DAILY_LIMIT);
  const [limitReached, setLimitReached] = useState(false);
  const [hasSkills, setHasSkills] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    issuesRef.current = issues;
  }, [issues]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchInitialIssues = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const data = await ossApi.getRecommendedIssues();
      if (!mountedRef.current) return;
      const parsed = normalizeOssPayload(data);
      const { merged } = deduplicateIssues([], parsed.issues);
      issuesRef.current = merged;
      setIssues(merged);
      setDailyLimit(parsed.dailyLimit);
      setUnlockedToday(parsed.unlockedToday);
      setRemainingToday(parsed.remainingToday);
      setLimitReached(parsed.limitReached);
      setHasSkills(parsed.hasSkills);
      setSelectedSkill('ALL');
    } catch (err) {
      if (!mountedRef.current || err?.isAuthExpired) return;
      setError(true);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchInitialIssues();
  }, [fetchInitialIssues]);

  const skillFilters = useMemo(() => {
    const counts = new Map();
    issues.forEach((issue) => {
      const skill = typeof issue?.matchedSkill === 'string' ? issue.matchedSkill.trim() : '';
      if (!skill) return;
      counts.set(skill, (counts.get(skill) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([skill, count]) => ({ skill, count }));
  }, [issues]);

  useEffect(() => {
    if (selectedSkill !== 'ALL' && !skillFilters.some((item) => item.skill === selectedSkill)) {
      setSelectedSkill('ALL');
    }
  }, [selectedSkill, skillFilters]);

  const filteredIssues = useMemo(() => {
    if (selectedSkill === 'ALL') return issues;
    return issues.filter(
      (issue) => (typeof issue?.matchedSkill === 'string' ? issue.matchedSkill.trim() : '') === selectedSkill
    );
  }, [issues, selectedSkill]);

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || limitReached) return;
    setLoadingMore(true);

    try {
      const data = await ossApi.loadMoreIssues();
      if (!mountedRef.current) return;
      const parsed = normalizeOssPayload(data);
      const { merged, addedCount } = deduplicateIssues(issuesRef.current, parsed.issues);
      issuesRef.current = merged;
      setIssues(merged);

      setDailyLimit(parsed.dailyLimit);
      setUnlockedToday(parsed.unlockedToday);
      setRemainingToday(parsed.remainingToday);
      setLimitReached(parsed.limitReached);
      if (parsed.hasSkills !== null) {
        setHasSkills(parsed.hasSkills);
      }

      if (addedCount === 0) {
        toast({
          title: parsed.limitReached ? 'Daily limit reached' : 'No new issues right now',
          description: parsed.limitReached
            ? `You've unlocked all ${parsed.dailyLimit} issues for today. Fresh matches unlock tomorrow.`
            : 'No additional unseen matches are currently available for your skills.',
          tone: 'info',
        });
      }
    } catch (err) {
      if (!mountedRef.current || err?.isAuthExpired) return;
      toast({
        title: "Couldn't load more issues",
        description: 'Please try again in a moment.',
        tone: 'error',
      });
    } finally {
      if (mountedRef.current) {
        setLoadingMore(false);
      }
    }
  }, [limitReached, loadingMore, toast]);

  const showEmptySkills = !loading && !error && issues.length === 0 && hasSkills !== true;
  const showEmptyMatches = !loading && !error && issues.length === 0 && hasSkills === true;

  return (
    <div className="flex flex-col flex-1">
      <WorkspaceHeaderBand
        eyebrow="Open-Source Matcher"
        title="Issues matched to your skills"
        description="Active, unassigned public GitHub issues curated from your saved resume stack."
        right={
          <div className="group bg-[#111614] border border-white/[0.08] rounded-lg px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-[#070A09] border border-[#3ECF8E]/20 flex items-center justify-center text-[#3ECF8E]">
              <AnimatedIcon icon={GitPullRequest} effect="pulse" size={16} strokeWidth={1.65} />
            </div>
            <div className="leading-tight">
              <p className="font-mono text-sm font-semibold text-[#EDEDED] tabular-nums">
                {unlockedToday} / {dailyLimit}
              </p>
              <p
                className={`font-mono text-[11px] ${
                  limitReached ? 'text-[#F59E0B]' : 'text-[#5C6963]'
                }`}
              >
                unlocked today
              </p>
            </div>
          </div>
        }
      />

      {loading && (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <OpenSourceLoader />
        </div>
      )}

      {!loading && error && (
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#111614] border border-white/[0.08] rounded-xl p-8 text-center max-w-md w-full"
          >
            <div className="w-11 h-11 rounded-lg bg-[#070A09] border border-[#F43F5E]/25 text-[#F43F5E] flex items-center justify-center mx-auto">
              <AnimatedIcon icon={AlertCircle} effect="wiggle" size={19} strokeWidth={1.65} />
            </div>
            <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
              Couldn&apos;t load open-source issues right now.
            </h2>
            <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
              Give it a quick retry to fetch your latest skill matches.
            </p>
            <GridButton
              variant="primary"
              size="md"
              onClick={fetchInitialIssues}
              leftIcon={RotateCw}
              leftIconEffect="spin"
              className="mt-5"
            >
              Try Again
            </GridButton>
          </motion.div>
        </div>
      )}

      {showEmptySkills && (
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#111614] border border-white/[0.08] rounded-xl p-8 text-center max-w-md w-full"
          >
            <div className="w-11 h-11 rounded-lg bg-[#070A09] border border-[#3ECF8E]/25 text-[#3ECF8E] flex items-center justify-center mx-auto">
              <AnimatedIcon icon={FileUp} effect="upload" size={19} strokeWidth={1.65} />
            </div>
            <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
              No matched skills yet
            </h2>
            <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
              Upload your resume in Profile &amp; Vault so Graph CV can extract your stack and surface active issues.
            </p>
            <GridButton
              as={Link}
              to="/profile"
              variant="primary"
              size="md"
              leftIcon={FileUp}
              leftIconEffect="upload"
              className="mt-5"
            >
              Upload Resume
            </GridButton>
          </motion.div>
        </div>
      )}

      {showEmptyMatches && (
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#111614] border border-white/[0.08] rounded-xl p-8 text-center max-w-md w-full"
          >
            <div className="w-11 h-11 rounded-lg bg-[#070A09] border border-[#3ECF8E]/25 text-[#3ECF8E] flex items-center justify-center mx-auto">
              <AnimatedIcon icon={GitPullRequest} effect="pulse" size={19} strokeWidth={1.65} />
            </div>
            <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
              No matching issues right now
            </h2>
            <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
              We couldn&apos;t find active unassigned issues for your saved skills just yet. Check back soon or refresh.
            </p>
            <GridButton
              variant="primary"
              size="md"
              onClick={fetchInitialIssues}
              leftIcon={RotateCw}
              leftIconEffect="spin"
              className="mt-5"
            >
              Refresh Matches
            </GridButton>
          </motion.div>
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <>
          <GridBand className="bg-[#070A09]">
            <nav
              aria-label="Filter issues by matched skill"
              className="px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setSelectedSkill('ALL')}
                className={`relative px-3 py-1.5 rounded-md font-mono text-xs tabular-nums cursor-pointer transition-colors duration-200 ${
                  selectedSkill === 'ALL'
                    ? 'text-[#06130E] font-semibold'
                    : 'text-[#8E9994] hover:text-[#EDEDED] hover:bg-white/[0.03]'
                }`}
              >
                {selectedSkill === 'ALL' && (
                  <motion.span
                    layoutId="oss-skill-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[#3ECF8E] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)]"
                  />
                )}
                <span className="relative z-10">All ({issues.length})</span>
              </button>

              {skillFilters.map(({ skill, count }) => {
                const isActive = selectedSkill === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setSelectedSkill(skill)}
                    className={`relative px-3 py-1.5 rounded-md font-mono text-xs tabular-nums cursor-pointer transition-colors duration-200 ${
                      isActive
                        ? 'text-[#06130E] font-semibold'
                        : 'text-[#8E9994] hover:text-[#EDEDED] hover:bg-white/[0.03]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="oss-skill-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#3ECF8E] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)]"
                      />
                    )}
                    <span className="relative z-10">
                      {skill} ({count})
                    </span>
                  </button>
                );
              })}
            </nav>
          </GridBand>

          <GridBand crosshairs>
            <HairlineGrid colsClass="grid-cols-1 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {filteredIssues.map((issue, index) => (
                  <IssueCard key={getIssueKey(issue, index)} issue={issue} index={index} />
                ))}
              </AnimatePresence>
            </HairlineGrid>
          </GridBand>

          <GridBand borderBottom={false} className="bg-[#0A0D0C] px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center gap-2">
            {!limitReached ? (
              <GridButton
                variant="glass"
                size="md"
                onClick={handleLoadMore}
                loading={loadingMore}
                leftIcon={Sparkles}
                leftIconEffect="spark"
                metaSlot={`${remainingToday} left`}
              >
                {loadingMore ? 'Finding More Issues...' : 'Load More Issues'}
              </GridButton>
            ) : (
              <div className="bg-[#111614] border border-white/[0.08] px-4 py-2.5 rounded-lg font-mono text-xs text-[#8E9994] tabular-nums text-center">
                Daily limit reached ({dailyLimit}/{dailyLimit}) — fresh issues unlock tomorrow.
              </div>
            )}
          </GridBand>
        </>
      )}
    </div>
  );
}
