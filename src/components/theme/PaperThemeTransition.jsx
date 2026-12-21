import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import { flushSync } from 'react-dom';
import { AnimatedThemeIcon } from '../icons/AnimatedIcons';
import {
  THEME_STORAGE_KEY,
  THEME_TRANSITION_MS,
  PAPER_BURST_MS,
  resolveInitialTheme,
  getNextTheme,
  buildPaperPeelKeyframes,
  getIncomingBurstPalette,
  createPaperParticles,
} from './paperThemeUtils';

const ThemeContext = createContext(null);

function applyThemeToDom(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return resolveInitialTheme(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'dark';
    }
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const burstTimerRef = useRef(null);
  const activeTransitionRef = useRef(false);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  const launchPaperBurst = useCallback((originX, originY, targetTheme) => {
    setBurstKey((prev) => prev + 1);
    setIsTransitioning(true);

    requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = getIncomingBurstPalette(targetTheme);
      const particles = createPaperParticles(originX, originY, 26);
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / PAPER_BURST_MS);
        const fade = t < 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);

        ctx.clearRect(0, 0, vw, vh);

        const dt = 0.016;
        for (const p of particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= p.drag;
          p.vy *= p.drag;
          p.vy += 28 * dt;
          p.rot += p.vRot * dt;
          const flipX = Math.cos(elapsed * 0.001 * p.flipSpeed + p.flipPhase);

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);

          if (p.kind === 'slip') {
            ctx.scale(Math.max(0.22, Math.abs(flipX)), 1);
            ctx.fillStyle = p.alt ? palette.sheetBg : palette.sheetAlt;
            ctx.strokeStyle = palette.border;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = palette.ink;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(-p.w / 2 + 2.5, -p.h / 2 + 4);
            ctx.lineTo(p.w / 2 - 4, -p.h / 2 + 4);
            ctx.moveTo(-p.w / 2 + 2.5, -p.h / 2 + 7.5);
            ctx.lineTo(p.w / 2 - 2.5, -p.h / 2 + 7.5);
            if (p.h > 16) {
              ctx.moveTo(-p.w / 2 + 2.5, -p.h / 2 + 11);
              ctx.lineTo(p.w / 2 - 3.5, -p.h / 2 + 11);
            }
            ctx.stroke();
          } else if (p.kind === 'brace') {
            ctx.font = '500 12px "Geist Mono", monospace';
            ctx.fillStyle = palette.ink;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.glyph, 0, 0);
          } else {
            ctx.fillStyle = palette.accent;
            ctx.beginPath();
            ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        if (elapsed < PAPER_BURST_MS) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, vw, vh);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    });

    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    burstTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, PAPER_BURST_MS + 30);
  }, []);

  const toggleTheme = useCallback(
    (originEvent) => {
      if (activeTransitionRef.current) return;

      const next = getNextTheme(theme);
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let originX = window.innerWidth - 48;
      let originY = 28;
      if (originEvent && originEvent.currentTarget) {
        const rect = originEvent.currentTarget.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }

      const canViewTransition =
        typeof document !== 'undefined' &&
        typeof document.startViewTransition === 'function' &&
        !prefersReduced;

      if (!canViewTransition) {
        document.documentElement.classList.add('paper-theme-fallback');
        applyThemeToDom(next);
        setTheme(next);
        setTimeout(() => {
          document.documentElement.classList.remove('paper-theme-fallback');
        }, 180);
        return;
      }

      activeTransitionRef.current = true;
      launchPaperBurst(originX, originY, next);

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          applyThemeToDom(next);
          setTheme(next);
        });
      });

      transition.ready
        .then(() => {
          const keyframes = buildPaperPeelKeyframes(
            originX,
            originY,
            window.innerWidth,
            window.innerHeight
          );
          document.documentElement.animate(keyframes, {
            duration: THEME_TRANSITION_MS,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          });
        })
        .catch(() => {});

      transition.finished.finally(() => {
        activeTransitionRef.current = false;
      });
    },
    [theme, launchPaperBurst]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isTransitioning }}>
      {children}

      {isTransitioning && (
        <canvas
          key={burstKey}
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 w-screen h-screen z-[9999] pointer-events-none"
        />
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}

export function PaperThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`theme-toggle-btn inline-flex items-center justify-center w-8 h-8 p-0 rounded-[10px] shrink-0 select-none cursor-pointer ${className}`}
    >
      <span className="relative z-10 inline-flex items-center justify-center">
        <AnimatedThemeIcon size={14} theme={theme} />
      </span>
    </button>
  );
}
