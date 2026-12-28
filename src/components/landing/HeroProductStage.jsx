import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  ScanSearch,
  Sparkles,
  FileCode2,
  Check,
  Download,
  Save,
} from 'lucide-react';

const STAGE_TABS = [
  { id: 'vault', label: 'Profile Vault', icon: FileText },
  { id: 'ats', label: 'ATS Evaluator', icon: ScanSearch },
  { id: 'enhance', label: 'Resume Enhancer', icon: Sparkles },
  { id: 'latex', label: 'LaTeX Editor', icon: FileCode2 },
];

const VAULT_GROUPS = [
  { group: 'Languages', items: ['Python', 'TypeScript', 'SQL'] },
  { group: 'Frameworks', items: ['Next.js', 'Tailwind', 'FastAPI'] },
  { group: 'Tools', items: ['Git', 'Figma', 'Linux'] },
];

const JD_ITEMS = [
  { label: 'Frontend engineering & UI systems', priority: 'Required' },
  { label: 'Database modeling & SQL tuning', priority: 'Required' },
  { label: 'Cloud deployment workflows', priority: 'Preferred' },
  { label: 'Cross-functional product delivery', priority: 'Preferred' },
];

const MATCH_ROWS = [
  { term: 'TypeScript', status: 'Matched', tone: 'emerald' },
  { term: 'SQL', status: 'Matched', tone: 'emerald' },
  { term: 'System Design', status: 'Needs Proof', tone: 'amber' },
  { term: 'CI/CD', status: 'Missing', tone: 'rose' },
];

function toneClass(tone) {
  if (tone === 'emerald') return 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]';
  if (tone === 'amber') return 'bg-amber-500/12 border-amber-500/30 text-amber-400';
  return 'bg-rose-500/12 border-rose-500/30 text-rose-400';
}

export default function HeroProductStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState(['System Design', 'CI/CD']);
  const frameRef = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGE_TABS.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused]);

  const handleMouseMove = (event) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    frameRef.current.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    frameRef.current.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  const toggleSkill = (name) => {
    setSelectedSkills((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const activeTab = STAGE_TABS[activeIndex].id;

  return (
    <motion.div
      ref={frameRef}
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative max-w-5xl mx-auto mt-12 sm:mt-14 glass-elevated glass-spotlight rounded-2xl overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-[#3ECF8E]/40 to-transparent z-20"
      />

      <div className="relative z-10 px-3 sm:px-5 py-3 border-b border-white/[0.08] bg-[#0D1210] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-1 shrink-0">
          <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3ECF8E]/45" />
          <span className="ml-2 font-mono text-[11px] text-[#5C6963]">Graph CV Workspace</span>
        </div>

        <div
          role="tablist"
          aria-label="Workspace preview"
          className="grid grid-cols-2 sm:flex sm:items-center gap-1 p-1 rounded-xl bg-[#070A09] border border-white/[0.07] max-w-full"
        >
          {STAGE_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveIndex(idx);
                  setPaused(true);
                }}
                className={`relative px-2.5 sm:px-3 py-1.5 rounded-lg text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap inline-flex items-center justify-center sm:justify-start gap-1.5 cursor-pointer transition-colors duration-150 shrink-0 ${
                  active
                    ? 'bg-[#3ECF8E] sm:bg-transparent text-[#06130E] font-semibold'
                    : 'text-[#8E9994] hover:text-[#EDEDED]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-product-stage-tab"
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="hidden sm:block absolute inset-0 rounded-lg bg-[#3ECF8E]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon size={12.5} strokeWidth={1.65} />
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 p-4 sm:p-6 min-h-[268px] sm:min-h-[286px] flex flex-col justify-center bg-[#0A0D0C]/75">
        <AnimatePresence mode="wait">
          {activeTab === 'vault' && (
            <motion.div
              key="vault"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch"
            >
              <div className="md:col-span-5 glass-well rounded-xl p-4 flex flex-col justify-between gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                  Saved Resumes
                </span>
                <div className="flex flex-col gap-2">
                  {[
                    { name: 'resume-1', tag: 'Default', active: true },
                    { name: 'SDE-Intern-v2', tag: 'Ready', active: false },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className={`rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 ${
                        item.active
                          ? 'bg-[#18201D] border-[#3ECF8E]/30'
                          : 'bg-[#111614] border-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText size={14} strokeWidth={1.65} className="text-[#8E9994] shrink-0" />
                        <span className="font-mono text-xs text-[#EDEDED] truncate">{item.name}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                          item.active
                            ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                            : 'bg-[#070A09] border-white/[0.08] text-[#8E9994]'
                        }`}
                      >
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#5C6963]">
                  Skills are filled in automatically after each upload.
                </p>
              </div>

              <div className="md:col-span-7 glass-well rounded-xl p-4 flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    Organized Skills
                  </span>
                  <span className="font-mono text-[11px] text-[#3ECF8E] tabular-nums">
                    9 Saved
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {VAULT_GROUPS.map((bucket) => (
                    <div
                      key={bucket.group}
                      className="rounded-lg bg-[#111614] border border-white/[0.06] p-3 flex flex-col gap-2"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C6963]">
                        {bucket.group}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {bucket.items.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-md bg-[#18201D] border border-white/[0.07] font-mono text-[11px] text-[#EDEDED]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'ats' && (
            <motion.div
              key="ats"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="md:col-span-5 glass-well rounded-xl p-4 flex flex-col gap-2.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                  Job Description
                </span>
                {JD_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-[#111614] border border-white/[0.06] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs text-[#EDEDED] truncate">{item.label}</span>
                    <span className="font-mono text-[10px] text-[#5C6963] shrink-0">{item.priority}</span>
                  </div>
                ))}
              </div>

              <div className="md:col-span-7 glass-well rounded-xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-lg font-semibold text-[#3ECF8E] tabular-nums">
                      86 / 100
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] text-[#3ECF8E]">
                      Strong Fit
                    </span>
                  </div>
                  <span className="text-xs text-[#5C6963]">ATS Score Breakdown</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MATCH_ROWS.map((row) => (
                    <div
                      key={row.term}
                      className="rounded-lg bg-[#111614] border border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-xs text-[#EDEDED]">{row.term}</span>
                      <span className={`px-2 py-0.5 rounded-md border font-mono text-[10px] whitespace-nowrap ${toneClass(row.tone)}`}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'enhance' && (
            <motion.div
              key="enhance"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="md:col-span-7 glass-well rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    Impact Rewrite
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 font-mono text-[10.5px] text-[#3ECF8E] tabular-nums">
                    +22 Score Lift
                  </span>
                </div>

                <div className="rounded-lg border border-white/[0.06] bg-[#111614] px-3.5 py-2.5">
                  <span className="font-mono text-[10px] uppercase text-[#5C6963] block mb-1">Before</span>
                  <p className="text-xs text-[#5C6963] line-through font-mono">
                    Built backend features
                  </p>
                </div>

                <div className="rounded-lg border border-[#3ECF8E]/28 bg-[#3ECF8E]/[0.07] px-3.5 py-2.5">
                  <span className="font-mono text-[10px] uppercase text-[#3ECF8E] block mb-1">After</span>
                  <p className="text-[13px] text-[#EDEDED] leading-relaxed">
                    Engineered order processing workflows, cutting response time by <strong className="font-semibold text-[#3ECF8E]">42%</strong> across peak checkout traffic.
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 glass-well rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                    Skills to Add
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {['System Design', 'CI/CD', 'Testing'].map((skill) => {
                      const active = selectedSkills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                            active
                              ? 'bg-[#3ECF8E] text-[#06130E] border-[#3ECF8E] font-semibold'
                              : 'bg-[#111614] border-white/[0.09] text-[#8E9994] hover:border-[#3ECF8E]/30 hover:text-[#EDEDED]'
                          }`}
                        >
                          <Check size={11} strokeWidth={2.2} className={active ? 'opacity-100' : 'opacity-30'} />
                          <span>{skill}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="text-xs text-[#5C6963]">
                  Selected skills transfer straight into your LaTeX resume.
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'latex' && (
            <motion.div
              key="latex"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-well rounded-xl overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-white/[0.06] bg-[#0D1210] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[#EDEDED]">
                  <FileCode2 size={13} strokeWidth={1.65} className="text-[#3ECF8E]" />
                  <span>resume-1.tex</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#3ECF8E]/12 border border-[#3ECF8E]/30 text-[#3ECF8E] text-[10px]">
                    Ready to Edit
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-7 px-2.5 rounded-lg bg-[#111614] border border-white/[0.09] text-[11px] font-medium text-[#EDEDED] inline-flex items-center gap-1">
                    <Save size={11} strokeWidth={1.65} />
                    Save
                  </span>
                  <span className="h-7 px-2.5 rounded-lg bg-[#3ECF8E] text-[#06130E] text-[11px] font-semibold inline-flex items-center gap-1">
                    <Download size={11} strokeWidth={1.8} />
                    Export PDF
                  </span>
                </div>
              </div>

              <pre className="p-4 font-mono text-[12px] leading-[1.9] text-[#EDEDED] overflow-x-auto bg-[#070A09]">
                <code>
                  <span className="text-[#4C5953]">{'1  '}</span>
                  <span className="text-[#3ECF8E] font-semibold">{'\\section'}</span>
                  <span className="text-[#A7F3D0]">{'{'}</span>
                  <span>Technical Skills</span>
                  <span className="text-[#A7F3D0]">{'}'}</span>
                  {'\n'}
                  <span className="text-[#4C5953]">{'2  '}</span>
                  <span className="text-[#3ECF8E]">{'\\textbf'}</span>
                  <span>{'{Core}{: Python, TypeScript, SQL'}</span>
                  <motion.span
                    initial={{ opacity: 0, maxWidth: 0 }}
                    animate={{ opacity: 1, maxWidth: 220 }}
                    transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block align-bottom overflow-hidden whitespace-nowrap ml-1 px-1.5 rounded bg-[#3ECF8E]/15 border border-[#3ECF8E]/35 text-[#A7F3D0]"
                  >
                    {', System Design, CI/CD'}
                  </motion.span>
                  <span>{'}'}</span>
                  {'\n'}
                  <span className="text-[#4C5953]">{'3  '}</span>
                  <span className="text-[#3ECF8E]">{'\\textbf'}</span>
                  <span>{'{Tools}{: Git, Figma, Linux}'}</span>
                </code>
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
