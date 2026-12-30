import React from 'react';
import { GridButtonGroupContext } from './GridButton';

export default function GridButtonGroup({
  children,
  fullWidth = false,
  className = '',
  ariaLabel,
}) {
  return (
    <GridButtonGroupContext.Provider value={true}>
      <div
        role="group"
        aria-label={ariaLabel}
        className={`${
          fullWidth ? 'flex w-full' : 'inline-flex'
        } flex-wrap sm:flex-nowrap items-stretch border border-white/[0.1] bg-[#0A0D0C] rounded-[4px] overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-white/[0.09] ${className}`}
      >
        {children}
      </div>
    </GridButtonGroupContext.Provider>
  );
}
