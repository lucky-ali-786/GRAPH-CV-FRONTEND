import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github, MessageSquare, Star } from 'lucide-react';
import AnimatedIcon from '../ui/AnimatedIcon';

export function getIssueKey(issue, index = 0) {
  if (!issue) return `issue-${index}`;
  if (issue.id !== undefined && issue.id !== null && String(issue.id).trim() !== '') {
    return String(issue.id);
  }
  if (issue.url) return String(issue.url);
  const ownerRepo = issue.repository?.nameWithOwner || issue.repo || 'repo';
  const num = issue.number ?? index;
  return `${ownerRepo}#${num}`;
}

export function formatCompactCount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return '0';
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(num >= 10000000 ? 0 : 1).replace(/\.0$/, '')}m`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(num >= 10000 ? 0 : 1).replace(/\.0$/, '')}k`;
  }
  return String(Math.round(num));
}

export function formatActiveAgo(dateInput) {
  if (!dateInput) return null;
  const parsed = new Date(dateInput).getTime();
  if (!Number.isFinite(parsed)) return null;
  const diffSeconds = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSeconds < 60) return 'Active just now';
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `Active ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Active ${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Active ${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `Active ${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `Active ${months}mo ago`;
  const years = Math.floor(days / 365);
  return `Active ${years}y ago`;
}

function normalizeLabelColor(rawColor) {
  const clean = String(rawColor || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(clean) || /^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean}`;
  }
  return '#3ECF8E';
}

export default function IssueCard({ issue, index = 0 }) {
  const prefersReduced = useReducedMotion();

  const repo = issue?.repository || {};
  const repoName = repo.nameWithOwner || issue?.repoName || 'Public repository';
  const repoUrl = repo.url || (repo.nameWithOwner ? `https://github.com/${repo.nameWithOwner}` : issue?.url || '#');
  const starCount = repo.stargazerCount ?? repo.stars ?? issue?.stargazerCount ?? 0;
  const repoDescription = typeof repo.description === 'string' ? repo.description.trim() : '';
  const primaryLanguage =
    typeof repo.primaryLanguage === 'string'
      ? repo.primaryLanguage.trim()
      : typeof repo.primaryLanguage?.name === 'string'
        ? repo.primaryLanguage.name.trim()
        : typeof issue?.language === 'string'
          ? issue.language.trim()
          : '';
  const labels = Array.isArray(issue?.labels) ? issue.labels.slice(0, 4) : [];
  const commentCount = Number.isFinite(Number(issue?.commentCount ?? issue?.comments))
    ? Number(issue?.commentCount ?? issue?.comments)
    : 0;
  const freshness = formatActiveAgo(issue?.updatedAt || repo.pushedAt || issue?.createdAt);
  const matchedSkill = typeof issue?.matchedSkill === 'string' ? issue.matchedSkill.trim() : '';
  const issueUrl = issue?.url || repoUrl;

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{
        duration: 0.28,
        delay: prefersReduced ? 0 : Math.min(index * 0.04, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group rounded-2xl bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/35 hover:bg-[#141A18] p-5 flex flex-col justify-between gap-4 transition-colors duration-200"
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2.5">
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[#8E9994] hover:text-[#3ECF8E] inline-flex items-center gap-1.5 min-w-0 transition-colors duration-200"
          >
            <AnimatedIcon
              icon={Github}
              effect="pop"
              size={13}
              strokeWidth={1.65}
              className="text-[#5C6963] group-hover:text-[#3ECF8E] transition-colors duration-200"
            />
            <span className="truncate">{repoName}</span>
          </a>

          <div className="font-mono text-xs tabular-nums flex items-center gap-2 shrink-0">
            <span
              aria-label={`${starCount} stars`}
              className="inline-flex items-center gap-1 text-[#8E9994]"
            >
              <AnimatedIcon
                icon={Star}
                effect="spark"
                size={12}
                strokeWidth={1.65}
                className="text-[#5C6963] group-hover:text-[#F59E0B] transition-colors duration-200"
              />
              <span>{formatCompactCount(starCount)}</span>
            </span>

            {matchedSkill && (
              <span className="bg-[#070A09] border border-[#3ECF8E]/25 text-[#3ECF8E] px-2 py-0.5 rounded-md text-[11px] max-w-[120px] truncate">
                {matchedSkill}
              </span>
            )}
          </div>
        </div>

        <h2 className="mt-3 font-sans text-[15px] font-semibold leading-snug text-[#EDEDED] group-hover:text-white line-clamp-2 transition-colors duration-200">
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3ECF8E]/60 rounded-sm"
          >
            {issue?.title || 'Untitled issue'}
            {issue?.number !== undefined && issue?.number !== null && (
              <span className="font-mono text-xs font-normal text-[#5C6963] ml-1.5 tabular-nums">
                #{issue.number}
              </span>
            )}
          </a>
        </h2>

        {repoDescription && (
          <p className="mt-1.5 text-xs leading-relaxed text-[#8E9994] line-clamp-2">
            {repoDescription}
          </p>
        )}

        {labels.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {labels.map((label, labelIndex) => {
              const labelName = typeof label === 'string' ? label : label?.name;
              if (!labelName) return null;
              const dotColor = normalizeLabelColor(typeof label === 'string' ? '' : label?.color);
              return (
                <span
                  key={`${labelName}-${labelIndex}`}
                  className="bg-[#070A09] border border-white/[0.08] text-[11px] font-mono text-[#8E9994] px-2 py-0.5 rounded-md inline-flex items-center gap-1.5 max-w-full"
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span className="truncate">{labelName}</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-3">
        <div className="font-mono text-[11px] text-[#5C6963] flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums min-w-0">
          {primaryLanguage && <span className="truncate max-w-[110px]">{primaryLanguage}</span>}

          <span
            aria-label={`${commentCount} comments`}
            className="inline-flex items-center gap-1 shrink-0"
          >
            <AnimatedIcon icon={MessageSquare} effect="pulse" size={11} strokeWidth={1.65} />
            <span>{formatCompactCount(commentCount)}</span>
          </span>

          {freshness && <span className="shrink-0">{freshness}</span>}
        </div>

        <a
          href={issueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3ECF8E] hover:text-[#4AD99A] shrink-0 transition-colors duration-200"
        >
          <span>View Issue</span>
          <AnimatedIcon icon={ArrowUpRight} effect="external" size={13} strokeWidth={1.65} />
        </a>
      </div>
    </motion.article>
  );
}
