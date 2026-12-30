import React, { useMemo } from 'react';

export default function LiveResumePreviewStage({
  resume,
  activeField,
  isSyncing,
  prefersReduced,
}) {
  const skillPills = useMemo(() => {
    return String(resume.skills || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 8);
  }, [resume.skills]);

  const headerActive = activeField === 'name' || activeField === 'role';
  const bullet1Active = activeField === 'bullet1';
  const bullet2Active = activeField === 'bullet2';
  const skillsActive = activeField === 'skills';

  return (
    <div className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-3.5 flex flex-col justify-between relative cursor-default select-none">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/[0.07] shrink-0">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E9994]">
          LIVE OUTPUT
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] text-[#3ECF8E]">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#3ECF8E] ${
              prefersReduced ? '' : 'animate-pulse'
            }`}
          />
          <span>{isSyncing ? 'Updating...' : 'Synced'}</span>
        </span>
      </div>

      <div className="bg-[#0A0D0C] border border-white/[0.07] rounded-lg p-3.5 flex-1 flex flex-col justify-between gap-2.5 min-h-0">
        <div
          className={`rounded-md px-2 py-1.5 -mx-2 transition-colors duration-200 ${
            headerActive
              ? 'ring-1 ring-[#3ECF8E]/50 bg-[#3ECF8E]/[0.04]'
              : 'ring-1 ring-transparent'
          }`}
        >
          <p className="font-sans text-base font-semibold tracking-[-0.02em] text-[#EDEDED] break-words">
            {resume.name || 'Your Name'}
            {activeField === 'name' && !prefersReduced && (
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[14px] bg-[#3ECF8E] align-middle ml-1 animate-pulse"
              />
            )}
          </p>
          <p className="font-sans text-xs text-[#8E9994] mt-0.5 break-words">
            {resume.role || 'Your Title'}
            {activeField === 'role' && !prefersReduced && (
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[11px] bg-[#3ECF8E] align-middle ml-1 animate-pulse"
              />
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C6963] border-b border-white/[0.06] pb-1">
            EXPERIENCE
          </div>

          <div
            className={`rounded-md px-2 py-1 -mx-2 flex items-start gap-2 transition-colors duration-200 ${
              bullet1Active
                ? 'ring-1 ring-[#3ECF8E]/50 bg-[#3ECF8E]/[0.05]'
                : 'ring-1 ring-transparent'
            }`}
          >
            <span
              aria-hidden="true"
              className="mt-1.5 w-1 h-1 rounded-full bg-[#3ECF8E] shrink-0"
            />
            <p className="font-sans text-[11.5px] leading-[1.45] text-[#EDEDED] break-words">
              {resume.bullet1 || 'Describe your key achievement...'}
              {bullet1Active && !prefersReduced && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[11px] bg-[#3ECF8E] align-middle ml-1 animate-pulse"
                />
              )}
            </p>
          </div>

          <div
            className={`rounded-md px-2 py-1 -mx-2 flex items-start gap-2 transition-colors duration-200 ${
              bullet2Active
                ? 'ring-1 ring-[#3ECF8E]/50 bg-[#3ECF8E]/[0.05]'
                : 'ring-1 ring-transparent'
            }`}
          >
            <span
              aria-hidden="true"
              className="mt-1.5 w-1 h-1 rounded-full bg-[#3ECF8E] shrink-0"
            />
            <p className="font-sans text-[11.5px] leading-[1.45] text-[#EDEDED] break-words">
              {resume.bullet2 || 'Add quantified impact metrics...'}
              {bullet2Active && !prefersReduced && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[11px] bg-[#3ECF8E] align-middle ml-1 animate-pulse"
                />
              )}
            </p>
          </div>
        </div>

        <div
          className={`rounded-md px-2 py-1.5 -mx-2 transition-colors duration-200 ${
            skillsActive
              ? 'ring-1 ring-[#3ECF8E]/50 bg-[#3ECF8E]/[0.04]'
              : 'ring-1 ring-transparent'
          }`}
        >
          <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C6963] border-b border-white/[0.06] pb-1 mb-2">
            TECHNICAL SKILLS
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[24px]">
            {skillPills.length > 0 ? (
              skillPills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="bg-[#111614] border border-white/[0.08] text-[#EDEDED] font-mono text-[11px] px-2 py-0.5 rounded-[5px]"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="font-mono text-[10px] text-[#5C6963]">
                Add comma-separated skills on the left
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
