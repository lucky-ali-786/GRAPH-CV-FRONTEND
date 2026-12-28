import React from 'react';
import { motion } from 'framer-motion';

export default function SegmentedControl({
  options = [],
  value,
  onChange,
  layoutId = 'segmented-pill',
  size = 'md',
  className = '',
}) {
  const padClass = size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-[13px]';

  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl glass-well ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={opt.disabled}
            onClick={() => onChange && onChange(opt.value)}
            className={`relative inline-flex items-center gap-1.5 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${padClass} ${
              active ? 'text-[#06130E] font-semibold' : 'text-[#8E9994] hover:text-[#EDEDED]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-lg bg-[#3ECF8E]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon size={13} strokeWidth={1.65} />}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
