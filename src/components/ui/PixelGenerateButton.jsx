import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useReducedMotion } from 'motion/react';
import { SheetLoader } from './GraphCvLoaders';
import {
  AnimatedRoastIcon,
  AnimatedEnhancerIcon,
  AnimatedAtsIcon,
} from '../icons/AnimatedIcons';
import {
  PIXEL_CELL_SIZE,
  PIXEL_IDLE_ALPHA,
  RIPPLE_DURATION_MS,
  getModeDefaults,
  buildPixelGrid,
  computeTargetPixelAlpha,
  formatPixelFillStyle,
} from './pixelGenerateUtils';

const MODE_ICON_MAP = {
  roast: AnimatedRoastIcon,
  enhancer: AnimatedEnhancerIcon,
  ats: AnimatedAtsIcon,
};

export default function PixelGenerateButton({
  mode = 'enhancer',
  label,
  loadingLabel,
  isLoading = false,
  disabled = false,
  onClick,
  type = 'button',
  fullWidth = false,
  className = '',
}) {
  const defaults = getModeDefaults(mode);
  const Icon = MODE_ICON_MAP[mode] || AnimatedEnhancerIcon;
  const resolvedLabel = label || defaults.label;
  const resolvedLoadingLabel = loadingLabel || defaults.loadingLabel;

  const buttonRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const kickRef = useRef(null);
  const stateRef = useRef({
    hovering: false,
    pointerX: -999,
    pointerY: -999,
    ripples: [],
    width: 0,
    height: 0,
    isLoading: false,
    disabled: false,
    cells: [],
  });

  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();

  const drawStaticIdleGrid = useCallback((ctx, cells) => {
    ctx.clearRect(0, 0, stateRef.current.width, stateRef.current.height);
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      ctx.fillStyle = formatPixelFillStyle(PIXEL_IDLE_ALPHA, false);
      ctx.fillRect(cell.x, cell.y, PIXEL_CELL_SIZE, PIXEL_CELL_SIZE);
    }
  }, []);

  const rebuildGrid = useCallback(() => {
    const btn = buttonRef.current;
    const canvas = canvasRef.current;
    if (!btn || !canvas) return;

    const rect = btn.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cells = buildPixelGrid(width, height);
    stateRef.current.width = width;
    stateRef.current.height = height;
    stateRef.current.cells = cells;

    if (ctx) drawStaticIdleGrid(ctx, cells);
  }, [drawStaticIdleGrid]);

  useEffect(() => {
    stateRef.current.isLoading = isLoading;
    stateRef.current.disabled = disabled;
    if (kickRef.current) kickRef.current();
  }, [isLoading, disabled]);

  useEffect(() => {
    rebuildGrid();
    const resizeObserver = new ResizeObserver(rebuildGrid);
    if (buttonRef.current) resizeObserver.observe(buttonRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, [rebuildGrid]);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const renderFrame = (now) => {
      const s = stateRef.current;
      if (s.disabled && !s.isLoading) {
        drawStaticIdleGrid(ctx, s.cells);
        rafRef.current = null;
        return;
      }

      const timeSec = now * 0.001;
      ctx.clearRect(0, 0, s.width, s.height);
      s.ripples = s.ripples.filter((rip) => now - rip.start < RIPPLE_DURATION_MS);

      let keepAnimating = s.hovering || s.isLoading || s.ripples.length > 0;

      for (let i = 0; i < s.cells.length; i += 1) {
        const cell = s.cells[i];
        const target = computeTargetPixelAlpha({
          cell,
          timeSec,
          nowMs: now,
          width: s.width,
          height: s.height,
          hovering: s.hovering,
          pointerX: s.pointerX,
          pointerY: s.pointerY,
          isLoading: s.isLoading,
          ripples: s.ripples,
        });

        cell.alpha += (target - cell.alpha) * 0.22;
        if (Math.abs(cell.alpha - PIXEL_IDLE_ALPHA) > 0.004) {
          keepAnimating = true;
        }

        const isIceCell = cell.isIce && cell.alpha > 0.14;
        ctx.fillStyle = formatPixelFillStyle(cell.alpha, isIceCell);
        ctx.fillRect(cell.x, cell.y, PIXEL_CELL_SIZE, PIXEL_CELL_SIZE);
      }

      if (keepAnimating) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        rafRef.current = null;
      }
    };

    const kick = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    };

    kickRef.current = kick;
    if (isLoading) kick();

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      kickRef.current = null;
    };
  }, [isLoading, reduceMotion, drawStaticIdleGrid]);

  const handlePointerEnter = (e) => {
    if (disabled || isLoading) return;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.hovering = true;
    stateRef.current.pointerX = e.clientX - rect.left;
    stateRef.current.pointerY = e.clientY - rect.top;
    setHovered(true);
    if (kickRef.current) kickRef.current();
  };

  const handlePointerMove = (e) => {
    if (disabled || isLoading) return;
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.pointerX = e.clientX - rect.left;
    stateRef.current.pointerY = e.clientY - rect.top;
    if (kickRef.current) kickRef.current();
  };

  const handlePointerLeave = () => {
    stateRef.current.hovering = false;
    setHovered(false);
    if (kickRef.current) kickRef.current();
  };

  const handleClick = (e) => {
    if (disabled || isLoading) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width * 0.5;
    const y = e.clientY ? e.clientY - rect.top : rect.height * 0.5;
    stateRef.current.ripples.push({ x, y, start: performance.now() });
    if (kickRef.current) kickRef.current();
    if (onClick) onClick(e);
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`pixel-generate-btn relative overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-[14px] px-6 h-12 select-none cursor-pointer font-sans font-medium text-[14.5px] tracking-[-0.01em] text-white whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {reduceMotion ? (
        <span
          aria-hidden="true"
          className="pixel-generate-static-dots pointer-events-none absolute inset-0 z-0"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}

      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {isLoading ? (
          <>
            <SheetLoader size={17} />
            <span>{resolvedLoadingLabel}</span>
          </>
        ) : (
          <>
            <Icon size={17} hovered={hovered} />
            <span>{resolvedLabel}</span>
          </>
        )}
      </span>
    </button>
  );
}
