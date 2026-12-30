import React from 'react';
import { RotateCcw } from 'lucide-react';
import GridButton from '../../ui/GridButton';

export default function LiveCursorEditorStage({
  resume,
  activeField,
  onSetActiveField,
  onChangeField,
  onReset,
  isDirty,
}) {
  return (
    <div className="bg-[#111614] border border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl h-full w-full p-3.5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3ECF8E] shrink-0" />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E9994]">
            EDITOR
          </span>
          <span className="font-mono text-[10px] text-[#5C6963] truncate">
            resume.tex
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isDirty && (
            <GridButton
              variant="secondary"
              size="sm"
              corners={false}
              onClick={onReset}
              leftIcon={RotateCcw}
              leftIconEffect="spin"
              className="h-6 px-2 text-[10px] font-mono bg-[#070A09]"
            >
              Reset
            </GridButton>
          )}
          <span className="font-mono text-[10px] tracking-[0.03em] text-[#3ECF8E] bg-white/[0.025] border border-white/[0.08] px-2 py-0.5 rounded-[4px] whitespace-nowrap">
            <span className="sm:hidden">Click to edit</span>
            <span className="hidden sm:inline">Click any line to edit</span>
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label
            onMouseEnter={() => onSetActiveField('name')}
            onMouseLeave={() => onSetActiveField((prev) => (prev === 'name' ? null : prev))}
            className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 border border-l-2 transition-colors duration-150 cursor-text ${
              activeField === 'name'
                ? 'border-[#3ECF8E]/60 border-l-[#3ECF8E] bg-[#070A09]'
                : 'bg-[#0A0D0C] border-white/[0.07] border-l-transparent hover:border-white/[0.15] hover:border-l-[#3ECF8E] focus-within:border-[#3ECF8E]/60 focus-within:border-l-[#3ECF8E] focus-within:bg-[#070A09]'
            }`}
          >
            <span className="font-mono text-[9px] text-[#3ECF8E]/80 uppercase tracking-[0.08em]">
              NAME
            </span>
            <input
              type="text"
              value={resume.name}
              onChange={(event) => onChangeField('name', event.target.value)}
              onFocus={() => onSetActiveField('name')}
              onBlur={() => onSetActiveField(null)}
              aria-label="Edit resume name"
              className="w-full bg-transparent font-sans text-xs font-medium text-[#EDEDED] cursor-text caret-[#3ECF8E] focus:outline-none"
            />
          </label>

          <label
            onMouseEnter={() => onSetActiveField('role')}
            onMouseLeave={() => onSetActiveField((prev) => (prev === 'role' ? null : prev))}
            className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 border border-l-2 transition-colors duration-150 cursor-text ${
              activeField === 'role'
                ? 'border-[#3ECF8E]/60 border-l-[#3ECF8E] bg-[#070A09]'
                : 'bg-[#0A0D0C] border-white/[0.07] border-l-transparent hover:border-white/[0.15] hover:border-l-[#3ECF8E] focus-within:border-[#3ECF8E]/60 focus-within:border-l-[#3ECF8E] focus-within:bg-[#070A09]'
            }`}
          >
            <span className="font-mono text-[9px] text-[#3ECF8E]/80 uppercase tracking-[0.08em]">
              ROLE
            </span>
            <input
              type="text"
              value={resume.role}
              onChange={(event) => onChangeField('role', event.target.value)}
              onFocus={() => onSetActiveField('role')}
              onBlur={() => onSetActiveField(null)}
              aria-label="Edit resume role"
              className="w-full bg-transparent font-sans text-xs font-medium text-[#EDEDED] cursor-text caret-[#3ECF8E] focus:outline-none"
            />
          </label>
        </div>

        <label
          onMouseEnter={() => onSetActiveField('bullet1')}
          onMouseLeave={() => onSetActiveField((prev) => (prev === 'bullet1' ? null : prev))}
          className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 border border-l-2 transition-colors duration-150 cursor-text ${
            activeField === 'bullet1'
              ? 'border-[#3ECF8E]/60 border-l-[#3ECF8E] bg-[#070A09]'
              : 'bg-[#0A0D0C] border-white/[0.07] border-l-transparent hover:border-white/[0.15] hover:border-l-[#3ECF8E] focus-within:border-[#3ECF8E]/60 focus-within:border-l-[#3ECF8E] focus-within:bg-[#070A09]'
          }`}
        >
          <span className="font-mono text-[9.5px] text-[#3ECF8E]/75">
            \resumeItem
          </span>
          <textarea
            rows={2}
            value={resume.bullet1}
            onChange={(event) => onChangeField('bullet1', event.target.value)}
            onFocus={() => onSetActiveField('bullet1')}
            onBlur={() => onSetActiveField(null)}
            aria-label="Edit bullet 1"
            className="w-full resize-none bg-transparent font-sans text-xs leading-[1.4] text-[#EDEDED] cursor-text caret-[#3ECF8E] focus:outline-none"
          />
        </label>

        <label
          onMouseEnter={() => onSetActiveField('bullet2')}
          onMouseLeave={() => onSetActiveField((prev) => (prev === 'bullet2' ? null : prev))}
          className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 border border-l-2 transition-colors duration-150 cursor-text ${
            activeField === 'bullet2'
              ? 'border-[#3ECF8E]/60 border-l-[#3ECF8E] bg-[#070A09]'
              : 'bg-[#0A0D0C] border-white/[0.07] border-l-transparent hover:border-white/[0.15] hover:border-l-[#3ECF8E] focus-within:border-[#3ECF8E]/60 focus-within:border-l-[#3ECF8E] focus-within:bg-[#070A09]'
          }`}
        >
          <span className="font-mono text-[9.5px] text-[#3ECF8E]/75">
            \resumeItem
          </span>
          <textarea
            rows={2}
            value={resume.bullet2}
            onChange={(event) => onChangeField('bullet2', event.target.value)}
            onFocus={() => onSetActiveField('bullet2')}
            onBlur={() => onSetActiveField(null)}
            aria-label="Edit bullet 2"
            className="w-full resize-none bg-transparent font-sans text-xs leading-[1.4] text-[#EDEDED] cursor-text caret-[#3ECF8E] focus:outline-none"
          />
        </label>

        <label
          onMouseEnter={() => onSetActiveField('skills')}
          onMouseLeave={() => onSetActiveField((prev) => (prev === 'skills' ? null : prev))}
          className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 border border-l-2 transition-colors duration-150 cursor-text ${
            activeField === 'skills'
              ? 'border-[#3ECF8E]/60 border-l-[#3ECF8E] bg-[#070A09]'
              : 'bg-[#0A0D0C] border-white/[0.07] border-l-transparent hover:border-white/[0.15] hover:border-l-[#3ECF8E] focus-within:border-[#3ECF8E]/60 focus-within:border-l-[#3ECF8E] focus-within:bg-[#070A09]'
          }`}
        >
          <span className="font-mono text-[9.5px] text-[#3ECF8E]/75">
            \skills
          </span>
          <input
            type="text"
            value={resume.skills}
            onChange={(event) => onChangeField('skills', event.target.value)}
            onFocus={() => onSetActiveField('skills')}
            onBlur={() => onSetActiveField(null)}
            aria-label="Edit skills list"
            className="w-full bg-transparent font-mono text-[11px] text-[#EDEDED] cursor-text caret-[#3ECF8E] focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
}
