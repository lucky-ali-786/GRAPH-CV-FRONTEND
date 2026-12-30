import React from 'react';

function CrosshairMark({ className = '' }) {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 9 9"
      fill="none"
      aria-hidden="true"
      className={`hidden sm:block pointer-events-none select-none text-white/[0.22] ${className}`}
    >
      <path d="M4.5 0V9M0 4.5H9" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function CornerCrosshairs({ bottom = false }) {
  return (
    <>
      <CrosshairMark className="absolute -top-[4.5px] -left-[4.5px] z-20" />
      <CrosshairMark className="absolute -top-[4.5px] -right-[4.5px] z-20" />
      {bottom && (
        <>
          <CrosshairMark className="absolute -bottom-[4.5px] -left-[4.5px] z-20" />
          <CrosshairMark className="absolute -bottom-[4.5px] -right-[4.5px] z-20" />
        </>
      )}
    </>
  );
}

export function GridContainer({ children, className = '' }) {
  return (
    <div
      className={`max-w-[1280px] w-full mx-auto sm:border-x sm:border-white/[0.07] ${className}`}
    >
      {children}
    </div>
  );
}

export function GridBand({
  children,
  className = '',
  crosshairs = false,
  bottomCrosshairs = false,
  borderTop = false,
  borderBottom = true,
  id,
  bandRef,
}) {
  return (
    <section
      id={id}
      ref={bandRef}
      className={`relative ${borderTop ? 'border-t border-white/[0.07]' : ''} ${
        borderBottom ? 'border-b border-white/[0.07]' : ''
      } ${className}`}
    >
      {crosshairs && <CornerCrosshairs bottom={bottomCrosshairs} />}
      {children}
    </section>
  );
}

export function HairlineGrid({ children, className = '', colsClass = 'grid-cols-1 md:grid-cols-2' }) {
  return (
    <div className={`grid gap-px bg-white/[0.07] ${colsClass} ${className}`}>
      {children}
    </div>
  );
}

export function WorkspaceHeaderBand({ eyebrow, title, description, right = null }) {
  return (
    <GridBand crosshairs className="bg-[#0A0D0C] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-arch-grid mask-radial-fade opacity-70"
      />
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0 flex flex-col gap-1.5">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#3ECF8E]">
              <span className="h-px w-4 bg-[#3ECF8E]/65" aria-hidden="true" />
              <span>{eyebrow}</span>
            </span>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#EDEDED]">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[#8E9994] max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </GridBand>
  );
}
