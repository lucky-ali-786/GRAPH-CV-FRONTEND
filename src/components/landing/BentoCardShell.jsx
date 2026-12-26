import React, { useState, useRef, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react';
import { EASE_SILKY, DURATION } from '../../lib/motion';

const LIFT_SPRING = { type: 'spring', stiffness: 320, damping: 28 };

export default function BentoCardShell({
  className = '',
  stageClassName = '',
  stage,
  title,
  description,
  delay = 0,
  ariaLabel,
  onActiveChange,
}) {
  const [isActive, setIsActive] = useState(false);
  const lastPointerTypeRef = useRef('mouse');
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const spotlightBg = useMotionTemplate`radial-gradient(260px circle at ${mouseX}px ${mouseY}px, color-mix(in srgb, var(--brand-500) 9%, transparent), transparent 80%)`;

  const setActive = useCallback(
    (next) => {
      setIsActive(next);
      if (onActiveChange) onActiveChange(next);
    },
    [onActiveChange]
  );

  const handlePointerDown = (e) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
  };

  const handlePointerMove = (e) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseEnter = (e) => {
    if (lastPointerTypeRef.current === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    setActive(true);
  };

  const handleMouseLeave = () => {
    if (lastPointerTypeRef.current === 'touch') return;
    setActive(false);
  };

  const handleFocus = (e) => {
    if (e.target === e.currentTarget) {
      setActive(true);
    }
  };

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setActive(false);
    }
  };

  const handleClick = () => {
    if (lastPointerTypeRef.current === 'touch') {
      setActive(!isActive);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActive(!isActive);
    }
  };

  const renderedStage = typeof stage === 'function' ? stage(isActive) : stage;

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      animate={reduceMotion ? undefined : { y: isActive ? -2 : 0 }}
      transition={{
        opacity: { duration: DURATION.reveal, delay, ease: EASE_SILKY },
        y: LIFT_SPRING,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label={ariaLabel || title}
      data-bento-active={isActive ? 'true' : 'false'}
      style={{
        borderColor: isActive
          ? 'color-mix(in srgb, var(--brand-500) 42%, var(--border-glass))'
          : undefined,
      }}
      className={`group relative glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 overflow-hidden cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 transition-[border-color,box-shadow] duration-200 ${className}`}
    >
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-2xl"
          style={{ background: spotlightBg }}
          animate={{ opacity: isActive ? 1 : 0 }}
          transition={{ duration: DURATION.ui, ease: EASE_SILKY }}
        />
      )}

      <div
        className={`relative z-10 w-full h-[216px] rounded-xl glass-input border border-hairline overflow-hidden ${stageClassName}`}
      >
        {renderedStage}
      </div>

      <div className="relative z-10 flex flex-col gap-1.5 min-h-[66px]">
        <h3 className="font-sans text-[15.5px] font-semibold tracking-tight text-ink leading-[1.3]">
          {title}
        </h3>
        <p className="text-[13.5px] font-normal text-ink-secondary leading-[1.55] line-clamp-2">
          {description}
        </p>
      </div>
    </motion.article>
  );
}
