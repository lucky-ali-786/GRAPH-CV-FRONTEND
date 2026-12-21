import React, { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';
import { motion, useReducedMotion } from 'motion/react';
import { useTheme } from '../theme/PaperThemeTransition';
import { EASE_SILKY } from '../../lib/motion';

const INDIA_LAT = 23.3441;
const INDIA_LON = 85.3096;
const INITIAL_PHI = 3.06;
const INITIAL_THETA = 0.25;
const AUTO_ROTATE_SPEED = 0.0035;
const VELOCITY_DAMPING = 0.94;
const DRAG_SENSITIVITY = 0.0055;

function getGlobePalette(isDark) {
  if (isDark) {
    return {
      dark: 1,
      mapBrightness: 6,
      diffuse: 1.25,
      baseColor: [0.09, 0.12, 0.18],
      markerColor: [0.23, 0.51, 0.96],
      glowColor: [0.15, 0.39, 0.92],
    };
  }
  return {
    dark: 0,
    mapBrightness: 4.5,
    diffuse: 1.25,
    baseColor: [0.95, 0.96, 0.99],
    markerColor: [0.15, 0.39, 0.92],
    glowColor: [0.78, 0.86, 0.98],
  };
}

function GlobeFallback() {
  return (
    <div className="absolute inset-0 flex items-end justify-center overflow-hidden pointer-events-none">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        aria-hidden="true"
        className="w-[340px] h-[340px] translate-y-[26%] text-brand opacity-35"
      >
        <defs>
          <radialGradient id="globeFallbackGrad" cx="42%" cy="35%" r="62%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.04" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="160" r="142" fill="url(#globeFallbackGrad)" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        <ellipse cx="160" cy="160" rx="142" ry="52" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
        <ellipse cx="160" cy="160" rx="74" ry="142" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="188" cy="128" r="5" fill="currentColor" fillOpacity="0.9" />
      </svg>
    </div>
  );
}

export default function ContactGlobe() {
  const { theme } = useTheme();
  const isDark = theme !== 'light';
  const reduceMotion = useReducedMotion();

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const globeRef = useRef(null);
  const rafRef = useRef(null);
  const sizeRef = useRef(360);
  const motionRef = useRef({
    phi: INITIAL_PHI,
    theta: INITIAL_THETA,
    velocity: 0,
    isDragging: false,
    lastPointerX: 0,
    reduceMotion: Boolean(reduceMotion),
  });

  const [isReady, setIsReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    motionRef.current.reduceMotion = Boolean(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let isDisposed = false;
    setIsReady(false);
    setWebglFailed(false);

    const measureCanvas = () => {
      const rect = container.getBoundingClientRect();
      const target = Math.max(260, Math.min(480, Math.round(rect.width * 1.02)));
      sizeRef.current = target;
      return target;
    };

    const initialSize = measureCanvas();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const palette = getGlobePalette(isDark);

    let globe;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: initialSize,
        height: initialSize,
        phi: motionRef.current.phi,
        theta: motionRef.current.theta,
        dark: palette.dark,
        diffuse: palette.diffuse,
        mapSamples: 18000,
        mapBrightness: palette.mapBrightness,
        baseColor: palette.baseColor,
        markerColor: palette.markerColor,
        glowColor: palette.glowColor,
        markers: [{ location: [INDIA_LAT, INDIA_LON], size: 0.075 }],
      });
      globeRef.current = globe;
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed || !globeRef.current) return;
      const nextSize = measureCanvas();
      globeRef.current.update({
        width: nextSize,
        height: nextSize,
      });
    });
    resizeObserver.observe(container);

    const tick = () => {
      if (isDisposed || !globeRef.current) return;
      const state = motionRef.current;

      if (!state.isDragging) {
        if (Math.abs(state.velocity) > 0.0001) {
          state.phi += state.velocity;
          state.velocity *= VELOCITY_DAMPING;
        } else {
          state.velocity = 0;
          if (!state.reduceMotion) {
            state.phi += AUTO_ROTATE_SPEED;
          }
        }
      }

      globeRef.current.update({
        phi: state.phi,
        theta: state.theta,
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(() => {
      if (!isDisposed) {
        setIsReady(true);
        tick();
      }
    });

    return () => {
      isDisposed = true;
      resizeObserver.disconnect();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (globeRef.current) {
        globeRef.current.destroy();
        globeRef.current = null;
      }
    };
  }, [isDark]);

  const handlePointerDown = (e) => {
    if (webglFailed) return;
    motionRef.current.isDragging = true;
    motionRef.current.lastPointerX = e.clientX;
    motionRef.current.velocity = 0;
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        return;
      }
    }
  };

  const handlePointerMove = (e) => {
    if (!motionRef.current.isDragging) return;
    const deltaX = e.clientX - motionRef.current.lastPointerX;
    motionRef.current.lastPointerX = e.clientX;
    const deltaPhi = deltaX * DRAG_SENSITIVITY;
    motionRef.current.phi += deltaPhi;
    motionRef.current.velocity = deltaPhi;
  };

  const stopDragging = () => {
    motionRef.current.isDragging = false;
  };

  return (
    <div
      ref={containerRef}
      className="glass-surface rounded-2xl relative overflow-hidden h-64 sm:h-72 select-none"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(62%_62%_at_50%_76%,rgba(37,99,235,0.14)_0%,transparent_72%)]'
            : 'bg-[radial-gradient(62%_62%_at_50%_76%,rgba(59,130,246,0.10)_0%,transparent_72%)]'
        }`}
      />

      {webglFailed ? (
        <GlobeFallback />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="relative w-full max-w-[310px] sm:max-w-[340px] aspect-square translate-y-[4%] sm:translate-y-[6%] shrink-0">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={stopDragging}
              onPointerOut={stopDragging}
              onPointerCancel={stopDragging}
              aria-label="Interactive 3D globe showing Direct Support region"
              className={`block w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
                isReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-elevated">
        <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
          {!reduceMotion && (
            <motion.span
              className="absolute inline-flex h-full w-full rounded-full bg-brand"
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: [0.9, 2.2], opacity: [0.7, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: EASE_SILKY }}
            />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
        </span>
        <span className="font-sans text-xs font-medium text-ink">Direct Support</span>
      </div>
    </div>
  );
}
