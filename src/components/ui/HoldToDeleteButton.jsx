import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from 'motion/react';
import { AnimatedTrashIcon } from '../icons/AnimatedIcons';
import { SheetLoader } from './GraphCvLoaders';
import { EASE_SILKY, DURATION } from '../../lib/motion';
import {
  DEFAULT_HOLD_DURATION_MS,
  buildClipPathInset,
  isPrimaryHoldTrigger,
} from './holdToDeleteUtils';

const RETRACT_EASE = EASE_SILKY;
const PRESS_TRANSITION = { duration: DURATION.micro, ease: EASE_SILKY };

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-[13px] rounded-[12px] gap-2',
  md: 'h-11 px-5 text-[14.5px] rounded-[14px] gap-2.5',
};

export default function HoldToDeleteButton({
  onDelete,
  label = 'Hold to delete',
  holdDuration = DEFAULT_HOLD_DURATION_MS,
  size = 'md',
  compact = false,
  tooltip = 'Hold to remove',
  tooltipPlacement = 'top',
  deletingLabel = 'Deleting...',
  ariaLabel,
  disabled = false,
  isLoading = false,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const progress = useMotionValue(0);
  const clipPath = useTransform(progress, (val) =>
    buildClipPathInset(val, compact ? 'vertical' : 'horizontal')
  );

  const animationRef = useRef(null);
  const pulseTimerRef = useRef(null);
  const holdActiveRef = useRef(false);
  const completedRef = useRef(false);
  const mountedRef = useRef(true);

  const busy = isLoading || isExecuting;
  const isDisabled = disabled || busy;
  const iconSize = compact ? 13 : size === 'sm' ? 14 : 15;
  const resolvedAriaLabel = ariaLabel || (compact ? tooltip : label);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (animationRef.current) animationRef.current.stop();
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const stopActiveAnimation = useCallback(() => {
    if (animationRef.current) {
      animationRef.current.stop();
      animationRef.current = null;
    }
  }, []);

  const triggerDelete = useCallback(async () => {
    if (completedRef.current || !mountedRef.current) return;
    completedRef.current = true;
    holdActiveRef.current = false;
    setIsHolding(false);
    setJustCompleted(true);

    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setJustCompleted(false);
    }, 240);

    try {
      if (onDelete) {
        const result = onDelete();
        if (result && typeof result.then === 'function') {
          setIsExecuting(true);
          await result;
        }
      }
    } catch {
      if (mountedRef.current) {
        stopActiveAnimation();
        progress.set(0);
      }
    } finally {
      if (mountedRef.current) {
        setIsExecuting(false);
        completedRef.current = false;
        stopActiveAnimation();
        animate(progress, 0, { duration: DURATION.ui, ease: RETRACT_EASE });
      }
    }
  }, [onDelete, progress, stopActiveAnimation]);

  const cancelHold = useCallback(() => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    setIsHolding(false);
    stopActiveAnimation();
    animationRef.current = animate(progress, 0, {
      duration: shouldReduceMotion ? 0.08 : DURATION.ui,
      ease: RETRACT_EASE,
    });
  }, [progress, shouldReduceMotion, stopActiveAnimation]);

  const startHold = useCallback(() => {
    if (isDisabled || holdActiveRef.current || completedRef.current) return;
    holdActiveRef.current = true;
    setIsHolding(true);
    stopActiveAnimation();

    const durationSeconds = Math.max(0.1, holdDuration / 1000);
    animationRef.current = animate(progress, 100, {
      duration: durationSeconds,
      ease: 'linear',
      onComplete: () => {
        if (holdActiveRef.current && !completedRef.current) {
          triggerDelete();
        }
      },
    });
  }, [holdDuration, isDisabled, progress, stopActiveAnimation, triggerDelete]);

  const handlePointerDown = (e) => {
    if (!isPrimaryHoldTrigger(e.pointerType, e.button)) return;
    startHold();
  };

  const handleKeyDown = (e) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      cancelHold();
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    cancelHold();
  };

  const sizeClass = compact
    ? 'w-7 h-7 p-0 rounded-[9px]'
    : SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const animateScale = shouldReduceMotion
    ? 1
    : justCompleted
    ? [0.97, 1.01, 1]
    : isHolding
    ? 0.97
    : 1;

  const showTooltip = compact && (isHovered || isFocused || isHolding) && !busy;

  return (
    <span className="relative inline-flex shrink-0">
      <motion.button
        type="button"
        disabled={isDisabled}
        aria-label={resolvedAriaLabel}
        aria-busy={busy || undefined}
        data-holding={isHolding ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerUp={cancelHold}
        onPointerLeave={() => {
          setIsHovered(false);
          cancelHold();
        }}
        onPointerCancel={cancelHold}
        onPointerEnter={() => setIsHovered(true)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onContextMenu={(e) => e.preventDefault()}
        animate={{ scale: animateScale }}
        transition={justCompleted ? { duration: DURATION.ui, ease: RETRACT_EASE } : PRESS_TRANSITION}
        className={[
          'htd-shell relative overflow-hidden inline-flex items-center justify-center font-sans font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 select-none touch-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
          sizeClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {busy ? (
            <>
              <SheetLoader size={iconSize} />
              {!compact && <span>{deletingLabel}</span>}
            </>
          ) : (
            <>
              <AnimatedTrashIcon size={iconSize} hovered={isHovered || isHolding} />
              {!compact && <span>{label}</span>}
            </>
          )}
        </span>

        {!busy && (
          <motion.span
            aria-hidden="true"
            style={{ clipPath }}
            className="htd-fill pointer-events-none absolute inset-0 inline-flex items-center justify-center gap-2"
          >
            <AnimatedTrashIcon size={iconSize} hovered={isHovered || isHolding} />
            {!compact && <span>{label}</span>}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {showTooltip && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: tooltipPlacement === 'bottom' ? -4 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: tooltipPlacement === 'bottom' ? -2 : 2 }}
            transition={{ duration: DURATION.micro, ease: RETRACT_EASE }}
            className={`pointer-events-none absolute right-0 ${
              tooltipPlacement === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
            } px-2.5 py-1 rounded-[9px] glass-elevated text-[11.5px] font-sans font-medium text-ink whitespace-nowrap z-30`}
          >
            {tooltip}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
