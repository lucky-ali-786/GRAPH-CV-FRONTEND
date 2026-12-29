import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, FileUp, GitPullRequest, Loader2, RotateCw, Sparkles } from 'lucide-react';
import { ossApi } from '../services/api';
import { useToast } from '../components/ui/ToastProvider';
import AnimatedIcon from '../components/ui/AnimatedIcon';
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
    <section className="max-w-5xl mx-auto px-0 sm:px-2 py-2 lg:py-4">
      <motion.header
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#3ECF8E]">
            OPEN-SOURCE MATCHER
          </p>
          <h1 className="mt-1.5 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#EDEDED]">
            Issues matched to your skills
          </h1>
          <p className="mt-1.5 text-sm text-[#8E9994] max-w-xl">
            Active, unassigned public GitHub issues curated from your saved resume stack.
          </p>
        </div>

        <div className="group bg-[#111614] border border-white/[0.08] rounded-xl px-4 py-2.5 flex items-center gap-3 shrink-0 self-start sm:self-auto">
          <div className="w-8 h-8 rounded-lg bg-[#070A09] border border-[#3ECF8E]/20 flex items-center justify-center text-[#3ECF8E]">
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
      </motion.header>

      {loading && <OpenSourceLoader />}

      {!loading && error && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#111614] border border-white/[0.08] rounded-2xl p-8 text-center max-w-md mx-auto mt-10"
        >
          <div className="w-11 h-11 rounded-xl bg-[#070A09] border border-[#F43F5E]/25 text-[#F43F5E] flex items-center justify-center mx-auto">
            <AnimatedIcon icon={AlertCircle} effect="wiggle" size={19} strokeWidth={1.65} />
          </div>
          <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
            Couldn&apos;t load open-source issues right now.
          </h2>
          <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
            Give it a quick retry to fetch your latest skill matches.
          </p>
          <button
            type="button"
            onClick={fetchInitialIssues}
            className="group mt-5 bg-[#3ECF8E] text-[#06130E] font-semibold text-sm h-10 px-5 rounded-lg hover:bg-[#4AD99A] inline-flex items-center gap-2 cursor-pointer transition-colors duration-200"
          >
            <AnimatedIcon icon={RotateCw} effect="spin" size={15} strokeWidth={1.65} />
            <span>Try Again</span>
          </button>
        </motion.div>
      )}

      {showEmptySkills && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#111614] border border-white/[0.08] rounded-2xl p-8 text-center max-w-md mx-auto mt-10"
        >
          <div className="w-11 h-11 rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 text-[#3ECF8E] flex items-center justify-center mx-auto">
            <AnimatedIcon icon={FileUp} effect="upload" size={19} strokeWidth={1.65} />
          </div>
          <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
            No matched skills yet
          </h2>
          <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
            Upload your resume in Profile &amp; Vault so Graph CV can extract your stack and surface active issues.
          </p>
          <Link
            to="/profile"
            className="group mt-5 bg-[#3ECF8E] text-[#06130E] font-semibold text-sm h-10 px-5 rounded-lg hover:bg-[#4AD99A] inline-flex items-center gap-2 transition-colors duration-200"
          >
            <AnimatedIcon icon={FileUp} effect="upload" size={15} strokeWidth={1.65} />
            <span>Go to Profile &amp; Vault</span>
          </Link>
        </motion.div>
      )}

      {showEmptyMatches && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#111614] border border-white/[0.08] rounded-2xl p-8 text-center max-w-md mx-auto mt-10"
        >
          <div className="w-11 h-11 rounded-xl bg-[#070A09] border border-[#3ECF8E]/25 text-[#3ECF8E] flex items-center justify-center mx-auto">
            <AnimatedIcon icon={GitPullRequest} effect="pulse" size={19} strokeWidth={1.65} />
          </div>
          <h2 className="mt-4 font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED]">
            No matching issues right now
          </h2>
          <p className="mt-1.5 text-sm text-[#8E9994] leading-relaxed">
            We couldn&apos;t find active unassigned issues for your saved skills just yet. Check back soon or refresh.
          </p>
          <button
            type="button"
            onClick={fetchInitialIssues}
            className="group mt-5 bg-[#3ECF8E] text-[#06130E] font-semibold text-sm h-10 px-5 rounded-lg hover:bg-[#4AD99A] inline-flex items-center gap-2 cursor-pointer transition-colors duration-200"
          >
            <AnimatedIcon icon={RotateCw} effect="spin" size={15} strokeWidth={1.65} />
            <span>Refresh Matches</span>
          </button>
        </motion.div>
      )}

      {!loading && !error && issues.length > 0 && (
        <>
          <nav
            aria-label="Filter issues by matched skill"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedSkill('ALL')}
              className={`relative px-3 py-1.5 rounded-lg font-mono text-xs tabular-nums cursor-pointer transition-colors duration-200 ${
                selectedSkill === 'ALL'
                  ? 'text-[#06130E] font-semibold'
                  : 'bg-[#111614] border border-white/[0.08] text-[#8E9994] hover:text-[#EDEDED] hover:border-white/[0.16]'
              }`}
            >
              {selectedSkill === 'ALL' && (
                <motion.span
                  layoutId="oss-skill-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#3ECF8E]"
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
                  className={`relative px-3 py-1.5 rounded-lg font-mono text-xs tabular-nums cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? 'text-[#06130E] font-semibold'
                      : 'bg-[#111614] border border-white/[0.08] text-[#8E9994] hover:text-[#EDEDED] hover:border-white/[0.16]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="oss-skill-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#3ECF8E]"
                    />
                  )}
                  <span className="relative z-10">
                    {skill} ({count})
                  </span>
                </button>
              );
            })}
          </nav>

          <motion.div
            layout={!prefersReduced}
            className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredIssues.map((issue, index) => (
                <IssueCard key={getIssueKey(issue, index)} issue={issue} index={index} />
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="mt-8 flex flex-col items-center gap-2">
            {!limitReached ? (
              <>
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="group bg-[#3ECF8E] text-[#06130E] font-semibold text-sm h-10 px-5 rounded-lg hover:bg-[#4AD99A] disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2 cursor-pointer transition-colors duration-200"
                >
                  {loadingMore ? (
                    <Loader2 size={15} strokeWidth={1.65} className="animate-spin" />
                  ) : (
                    <AnimatedIcon icon={Sparkles} effect="spark" size={15} strokeWidth={1.65} />
                  )}
                  <span>{loadingMore ? 'Finding More Issues...' : 'Load More Issues'}</span>
                </button>
                <p className="font-mono text-xs text-[#5C6963] tabular-nums">
                  {remainingToday} left today
                </p>
              </>
            ) : (
              <div className="bg-[#111614] border border-white/[0.08] px-4 py-2.5 rounded-xl font-mono text-xs text-[#8E9994] tabular-nums text-center">
                Daily limit reached ({dailyLimit}/{dailyLimit}) — fresh issues unlock tomorrow.
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
