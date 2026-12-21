import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_SILKY, DURATION } from '../../lib/motion';

const ICON_EASE = EASE_SILKY;

function useHoverState(controlledHovered) {
  const [selfHovered, setSelfHovered] = useState(false);
  const isHovered = typeof controlledHovered === 'boolean' ? controlledHovered : selfHovered;
  const handlers =
    typeof controlledHovered === 'boolean'
      ? {}
      : {
          onMouseEnter: () => setSelfHovered(true),
          onMouseLeave: () => setSelfHovered(false),
        };
  return { isHovered, handlers };
}

function baseProps(size, className, handlers) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: `shrink-0 ${className}`,
    'aria-hidden': true,
    ...handlers,
  };
}

export function AnimatedUploadIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M4 16.5v1.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5"
        animate={isHovered && !reduce ? { y: [0, 1.4, 0] } : { y: 0 }}
        transition={{ duration: 0.36, ease: ICON_EASE }}
      />
      <motion.g
        animate={isHovered && !reduce ? { y: [0, -3.2, 0] } : { y: 0 }}
        transition={{ duration: 0.42, ease: ICON_EASE }}
      >
        <path d="M12 15V4.5" />
        <path d="M7.5 9 12 4.5 16.5 9" />
      </motion.g>
    </svg>
  );
}

export function AnimatedResumeIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <motion.path
        d="M14 3v5h5"
        animate={isHovered && !reduce ? { scale: [1, 0.86, 1], x: [0, -0.5, 0], y: [0, 0.5, 0] } : { scale: 1 }}
        transition={{ duration: 0.36, ease: ICON_EASE }}
        style={{ transformOrigin: '16.5px 5.5px' }}
      />
      {[
        { d: 'M9 12h6', delay: 0 },
        { d: 'M9 15.5h6', delay: 0.06 },
        { d: 'M9 19h3.5', delay: 0.12 },
      ].map((line, i) => (
        <motion.path
          key={i}
          d={line.d}
          initial={{ pathLength: 1, opacity: 1 }}
          animate={
            isHovered && !reduce
              ? { pathLength: [0.1, 1], opacity: [0.4, 1] }
              : { pathLength: 1, opacity: 1 }
          }
          transition={{ duration: 0.34, delay: line.delay, ease: ICON_EASE }}
        />
      ))}
    </svg>
  );
}

export function AnimatedScanJdIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  const c = isHovered && !reduce ? 1.15 : 0;
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" animate={{ x: c, y: c }} transition={{ duration: 0.24, ease: ICON_EASE }} />
      <motion.path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" animate={{ x: -c, y: c }} transition={{ duration: 0.24, ease: ICON_EASE }} />
      <motion.path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16" animate={{ x: -c, y: -c }} transition={{ duration: 0.24, ease: ICON_EASE }} />
      <motion.path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" animate={{ x: c, y: -c }} transition={{ duration: 0.24, ease: ICON_EASE }} />
      <motion.line
        x1="6.5"
        x2="17.5"
        y1="12"
        y2="12"
        initial={{ y: 0, opacity: 0.9 }}
        animate={isHovered && !reduce ? { y: [-4.5, 4.5, 0], opacity: [0.3, 1, 0.9] } : { y: 0, opacity: 0.9 }}
        transition={{ duration: 0.56, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedGraphNodesIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      {[
        { d: 'M7.5 6.8 15.6 11', delay: 0 },
        { d: 'M7.8 12 15.2 12', delay: 0.06 },
        { d: 'M7.5 17.2 15.6 13', delay: 0.12 },
      ].map((edge, i) => (
        <motion.path
          key={i}
          d={edge.d}
          initial={{ pathLength: 1, opacity: 0.85 }}
          animate={isHovered && !reduce ? { pathLength: [0, 1], opacity: [0.3, 1] } : { pathLength: 1, opacity: 0.85 }}
          transition={{ duration: 0.36, delay: edge.delay, ease: ICON_EASE }}
        />
      ))}
      {[
        { cy: 6, delay: 0 },
        { cy: 12, delay: 0.07 },
        { cy: 18, delay: 0.14 },
      ].map((n, i) => (
        <motion.circle
          key={i}
          cx="5.8"
          cy={n.cy}
          r="1.7"
          animate={isHovered && !reduce ? { scale: [1, 1.32, 1] } : { scale: 1 }}
          transition={{ duration: 0.32, delay: n.delay, ease: ICON_EASE }}
          style={{ transformOrigin: `5.8px ${n.cy}px` }}
        />
      ))}
      <motion.circle
        cx="17.8"
        cy="12"
        r="2.4"
        fill="currentColor"
        animate={isHovered && !reduce ? { scale: [1, 1.2, 1] } : { scale: 1 }}
        transition={{ duration: 0.32, delay: 0.24, ease: ICON_EASE }}
        style={{ transformOrigin: '17.8px 12px' }}
      />
    </svg>
  );
}

export function AnimatedJudgeCheckIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M12 3.5 19 6v5.8c0 4.2-2.9 7.8-7 9-4.1-1.2-7-4.8-7-9V6l7-2.5Z"
        animate={isHovered && !reduce ? { scale: [1, 0.95, 1] } : { scale: 1 }}
        transition={{ duration: 0.32, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
      <motion.path
        d="m8.8 12.2 2.2 2.2 4.3-4.6"
        animate={isHovered && !reduce ? { pathLength: [0, 1] } : { pathLength: 1 }}
        transition={{ duration: 0.34, delay: 0.05, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedLatexIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M8.5 6C7 6 6.5 7 6.5 8.5V10c0 1-.8 2-2 2 1.2 0 2 1 2 2v1.5c0 1.5.5 2.5 2 2.5"
        animate={{ x: isHovered && !reduce ? -1.4 : 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M15.5 6c1.5 0 2 1 2 2.5V10c0 1 .8 2 2 2-1.2 0-2 1-2 2v1.5c0 1.5-.5 2.5-2 2.5"
        animate={{ x: isHovered && !reduce ? 1.4 : 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M13.2 7.5 10.8 16.5"
        initial={{ pathLength: 1, opacity: 1 }}
        animate={isHovered && !reduce ? { pathLength: [0, 1], opacity: [0.3, 1] } : { pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.32, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedExportIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"
        animate={isHovered && !reduce ? { y: [0, 1, 0] } : { y: 0 }}
        transition={{ duration: 0.34, ease: ICON_EASE }}
      />
      <motion.g
        animate={isHovered && !reduce ? { y: [0, 2.6, 0] } : { y: 0 }}
        transition={{ duration: 0.4, ease: ICON_EASE }}
      >
        <path d="M12 4.5V15" />
        <path d="m7.8 11 4.2 4 4.2-4" />
      </motion.g>
    </svg>
  );
}

export function AnimatedArrowRightIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M5 12h12.5"
        animate={isHovered && !reduce ? { x: 1.5 } : { x: 0 }}
        transition={{ duration: DURATION.micro, ease: ICON_EASE }}
      />
      <motion.path
        d="m13 7 5 5-5 5"
        animate={isHovered && !reduce ? { x: 2.2 } : { x: 0 }}
        transition={{ duration: DURATION.micro, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedThemeIcon({ size = 16, theme = 'dark', className = '' }) {
  const reduce = useReducedMotion();
  const isDark = theme === 'dark';

  const rays = [
    [12, 2.5, 12, 4.8],
    [12, 19.2, 12, 21.5],
    [2.5, 12, 4.8, 12],
    [19.2, 12, 21.5, 12],
    [5.3, 5.3, 6.9, 6.9],
    [17.1, 17.1, 18.7, 18.7],
    [5.3, 18.7, 6.9, 17.1],
    [17.1, 6.9, 18.7, 5.3],
  ];

  return (
    <svg {...baseProps(size, className, {})}>
      {isDark ? (
        <motion.g
          key="sun"
          initial={reduce ? false : { scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: DURATION.ui, ease: ICON_EASE }}
          style={{ transformOrigin: '12px 12px' }}
        >
          <circle cx="12" cy="12" r="4" />
          {rays.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </motion.g>
      ) : (
        <motion.g
          key="moon"
          initial={reduce ? false : { scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: DURATION.ui, ease: ICON_EASE }}
          style={{ transformOrigin: '12px 12px' }}
        >
          <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
          <circle cx="17.8" cy="6.6" r="0.8" fill="currentColor" stroke="none" opacity="0.85" />
        </motion.g>
      )}
    </svg>
  );
}

export function AnimatedCopyIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.rect
        x="9"
        y="9"
        width="10.5"
        height="10.5"
        rx="2"
        animate={isHovered && !reduce ? { x: 1.2, y: 1.2 } : { x: 0, y: 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M15 9V6.5A1.5 1.5 0 0 0 13.5 5h-7A1.5 1.5 0 0 0 5 6.5v7A1.5 1.5 0 0 0 6.5 15H9"
        animate={isHovered && !reduce ? { x: -1.1, y: -1.1 } : { x: 0, y: 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedTrashIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.g
        animate={isHovered && !reduce ? { rotate: -18, y: -1.2 } : { rotate: 0, y: 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
        style={{ transformOrigin: '5.5px 7px' }}
      >
        <path d="M4 7h16" />
        <path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
      </motion.g>
      <path d="M6.5 7 7.4 19a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7" />
      <path d="M10.2 11v5.5" />
      <path d="M13.8 11v5.5" />
    </svg>
  );
}

export function AnimatedHistoryIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M4.3 9.5A8 8 0 1 1 4 12.5"
        animate={isHovered && !reduce ? { rotate: -22 } : { rotate: 0 }}
        transition={{ duration: 0.36, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
      <path d="M4 5.5v4h4" />
      <motion.path
        d="M12 7.8V12l2.8 1.6"
        animate={isHovered && !reduce ? { rotate: -360 } : { rotate: 0 }}
        transition={{ duration: 0.55, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
    </svg>
  );
}

export function AnimatedUserIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.circle
        cx="12"
        cy="8.2"
        r="3.4"
        animate={isHovered && !reduce ? { y: -0.9 } : { y: 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M5.5 19.5a6.5 6.5 0 0 1 13 0"
        animate={isHovered && !reduce ? { scaleX: 1.05 } : { scaleX: 1 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 19.5px' }}
      />
    </svg>
  );
}

export function AnimatedMenuIcon({ size = 16, isOpen = false, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.line
        x1="4.5"
        x2="19.5"
        y1="7"
        y2="7"
        animate={
          isOpen
            ? { y: 5, rotate: 45 }
            : isHovered && !reduce
            ? { x: [0, 1.5, 0], rotate: 0, y: 0 }
            : { rotate: 0, y: 0, x: 0 }
        }
        transition={{ duration: 0.22, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 7px' }}
      />
      <motion.line
        x1="4.5"
        x2="19.5"
        y1="12"
        y2="12"
        initial={{ opacity: 1, scaleX: 1, x: 0 }}
        animate={
          isOpen
            ? { opacity: 0, scaleX: 0.2 }
            : isHovered && !reduce
            ? { x: [0, -1.5, 0], opacity: 1, scaleX: 1 }
            : { opacity: 1, scaleX: 1, x: 0 }
        }
        transition={{ duration: 0.2, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
      <motion.line
        x1="4.5"
        x2="19.5"
        y1="17"
        y2="17"
        animate={
          isOpen
            ? { y: -5, rotate: -45 }
            : isHovered && !reduce
            ? { x: [0, 1.5, 0], rotate: 0, y: 0 }
            : { rotate: 0, y: 0, x: 0 }
        }
        transition={{ duration: 0.22, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 17px' }}
      />
    </svg>
  );
}

export function AnimatedSparkIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="M12 4.5v15M4.5 12h15"
        animate={isHovered && !reduce ? { rotate: 45, scale: 1.06 } : { rotate: 0, scale: 1 }}
        transition={{ duration: DURATION.icon, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="2.2"
        fill="currentColor"
        animate={isHovered && !reduce ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.34, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
    </svg>
  );
}

export function AnimatedChevronDownIcon({ size = 14, open = false, className = '', hovered }) {
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="m6.5 9.5 5.5 5.5 5.5-5.5"
        animate={{ rotate: open ? 180 : 0, y: isHovered && !open ? 1.2 : 0 }}
        transition={{ duration: 0.2, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 12px' }}
      />
    </svg>
  );
}

export function AnimatedLogoutIcon({ size = 15, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <path d="M10 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h4" />
      <motion.g
        animate={isHovered && !reduce ? { x: 2.2 } : { x: 0 }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      >
        <path d="M10.5 12h9" />
        <path d="m16 8.5 3.5 3.5L16 15.5" />
      </motion.g>
    </svg>
  );
}

export function AnimatedCritiqueIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <path d="M6 20V5" />
      <motion.path
        d="M6 5h10.5L14.2 9.2 16.5 13H6"
        animate={isHovered && !reduce ? { scaleX: [1, 1.08, 1] } : { scaleX: 1 }}
        transition={{ duration: 0.34, ease: ICON_EASE }}
        style={{ transformOrigin: '6px 9px' }}
      />
    </svg>
  );
}

export function AnimatedRoastIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)} strokeWidth={1.7}>
      <motion.path
        d="M12.2 3.2c.4 2.4 2.1 4.1 3.5 5.8 1.2 1.5 2 3.1 2 5A5.7 5.7 0 0 1 6.3 14c0-2 .9-3.6 2.1-4.9.1 1.2.6 2 1.4 2.5-.2-2.2.7-4.5 2.4-6.4 0-.7 0-1.4 0-2Z"
        initial={{ scaleY: 1, scaleX: 1, rotate: 0 }}
        animate={
          isHovered && !reduce
            ? {
                rotate: [0, -5, 4, -2.5, 0],
                scaleY: [1, 1.09, 0.96, 1.05, 1],
                scaleX: [1, 0.95, 1.03, 0.98, 1],
              }
            : { scaleY: 1, scaleX: 1, rotate: 0 }
        }
        transition={{ duration: 0.62, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 19.5px' }}
      />
      <motion.path
        d="M12 19.6a2.3 2.3 0 0 0 2.3-2.4c0-1.3-.9-2.2-1.9-3.4-.5 1.1-1.3 1.7-1.9 2.3-.5.5-.8 1-.8 1.6a2 2 0 0 0 2.3 1.9Z"
        initial={{ pathLength: 1, opacity: 0.9, scaleY: 1, y: 0 }}
        animate={
          isHovered && !reduce
            ? {
                opacity: [0.82, 1, 0.78, 1],
                scaleY: [1, 1.24, 0.94, 1.12, 1],
                y: [0, -0.8, 0.2, -0.4, 0],
                pathLength: [0.85, 1],
              }
            : { pathLength: 1, opacity: 0.9, scaleY: 1, y: 0 }
        }
        transition={{ duration: DURATION.iconSweep, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 19.5px' }}
      />
    </svg>
  );
}

export function AnimatedEnhancerIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  const outerNodes = [
    { cx: 5, cy: 6.5, tx: 1.8, ty: 1.2, dx: 5, dy: 6.5, rx: 10.6, ry: 10.6, delay: 0 },
    { cx: 5, cy: 17.5, tx: 1.8, ty: -1.2, dx: 5, dy: 17.5, rx: 10.6, ry: 13.4, delay: 0.08 },
    { cx: 19, cy: 5.5, tx: -1.6, ty: 1.6, dx: 19, dy: 5.5, rx: 14.8, ry: 9.7, delay: 0.16 },
  ];

  return (
    <svg {...baseProps(size, className, handlers)} strokeWidth={1.7}>
      {outerNodes.map((node, i) => (
        <motion.path
          key={`ray-${i}`}
          d={`M${node.dx} ${node.dy} L${node.rx} ${node.ry}`}
          initial={{ pathLength: 0.35, opacity: 0.45 }}
          animate={
            isHovered && !reduce
              ? { pathLength: [0.15, 1, 0.45], opacity: [0.3, 1, 0.55] }
              : { pathLength: 0.35, opacity: 0.45 }
          }
          transition={{ duration: 0.48, delay: node.delay, ease: ICON_EASE }}
        />
      ))}
      {outerNodes.map((node, i) => (
        <motion.circle
          key={`dot-${i}`}
          cx={node.cx}
          cy={node.cy}
          r="1.35"
          fill="currentColor"
          stroke="none"
          initial={{ x: 0, y: 0, scale: 1, opacity: 0.85 }}
          animate={
            isHovered && !reduce
              ? {
                  x: [0, node.tx, 0],
                  y: [0, node.ty, 0],
                  scale: [1, 1.35, 1],
                  opacity: [0.75, 1, 0.85],
                }
              : { x: 0, y: 0, scale: 1, opacity: 0.85 }
          }
          transition={{ duration: 0.46, delay: node.delay, ease: ICON_EASE }}
          style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
        />
      ))}
      <motion.path
        d="M12.5 7.2c.45 2.75 1.85 4.15 4.6 4.6-2.75.45-4.15 1.85-4.6 4.6-.45-2.75-1.85-4.15-4.6-4.6 2.75-.45 4.15-1.85 4.6-4.6Z"
        initial={{ rotate: 0, scale: 1 }}
        animate={
          isHovered && !reduce
            ? { rotate: [0, 45, 0], scale: [1, 1.18, 1] }
            : { rotate: 0, scale: 1 }
        }
        transition={{ duration: 0.56, delay: 0.08, ease: ICON_EASE }}
        style={{ transformOrigin: '12.5px 11.8px' }}
      />
    </svg>
  );
}

export function AnimatedAtsIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  const inset = isHovered && !reduce ? 1.1 : 0;

  return (
    <svg {...baseProps(size, className, handlers)} strokeWidth={1.7}>
      <motion.path
        d="M4 8.5V6a2 2 0 0 1 2-2h2.5"
        animate={{ x: inset, y: inset }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M15.5 4H18a2 2 0 0 1 2 2v2.5"
        animate={{ x: -inset, y: inset }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M20 15.5V18a2 2 0 0 1-2 2h-2.5"
        animate={{ x: -inset, y: -inset }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.path
        d="M8.5 20H6a2 2 0 0 1-2-2v-2.5"
        animate={{ x: inset, y: -inset }}
        transition={{ duration: DURATION.ui, ease: ICON_EASE }}
      />
      <motion.line
        x1="6.8"
        x2="17.2"
        y1="8.2"
        y2="8.2"
        initial={{ y: 0, opacity: 0.45 }}
        animate={
          isHovered && !reduce
            ? { y: [0, 7.6, 0], opacity: [0.35, 1, 0.45] }
            : { y: 0, opacity: 0.45 }
        }
        transition={{ duration: 0.62, ease: ICON_EASE }}
      />
      <motion.path
        d="m8.6 12.6 2.3 2.3 4.7-4.8"
        initial={{ pathLength: 1, opacity: 1 }}
        animate={
          isHovered && !reduce
            ? { pathLength: [0, 1], opacity: [0.4, 1] }
            : { pathLength: 1, opacity: 1 }
        }
        transition={{ duration: 0.4, delay: 0.14, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedMailIcon({ size = 18, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.4"
        animate={isHovered && !reduce ? { y: [0, 0.7, 0] } : { y: 0 }}
        transition={{ duration: 0.36, ease: ICON_EASE }}
      />
      <motion.path
        d="M4.2 6.8 12 12.6l7.8-5.8"
        initial={{ y: 0, scaleY: 1 }}
        animate={
          isHovered && !reduce
            ? { y: [0, -1.6, 0], scaleY: [1, -0.55, 1] }
            : { y: 0, scaleY: 1 }
        }
        transition={{ duration: 0.46, ease: ICON_EASE }}
        style={{ transformOrigin: '12px 6.8px' }}
      />
      <motion.path
        d="M7.8 15.2h8.4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={
          isHovered && !reduce
            ? { pathLength: [0, 1], opacity: [0, 0.75, 0] }
            : { pathLength: 0, opacity: 0 }
        }
        transition={{ duration: 0.44, delay: 0.08, ease: ICON_EASE }}
      />
    </svg>
  );
}

export function AnimatedSendIcon({ size = 16, className = '', hovered }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.g
        animate={
          isHovered && !reduce
            ? { x: [0, 2.2, 0], y: [0, -2.0, 0] }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.44, ease: ICON_EASE }}
      >
        <path d="M20.5 3.5 9.8 14.2" />
        <motion.path
          d="M20.5 3.5 14 20.5l-4.2-6.3L3.5 10l17-6.5Z"
          initial={{ pathLength: 1, opacity: 1 }}
          animate={
            isHovered && !reduce
              ? { pathLength: [0.85, 1], opacity: [0.85, 1] }
              : { pathLength: 1, opacity: 1 }
          }
          transition={{ duration: 0.34, ease: ICON_EASE }}
        />
      </motion.g>
    </svg>
  );
}

export function AnimatedCheckIcon({ size = 16, className = '', hovered, drawOnMount = true }) {
  const reduce = useReducedMotion();
  const { isHovered, handlers } = useHoverState(hovered);
  return (
    <svg {...baseProps(size, className, handlers)}>
      <motion.path
        d="m5 12.6 4.4 4.4L19 7.4"
        initial={drawOnMount && !reduce ? { pathLength: 0, opacity: 0.4 } : { pathLength: 1, opacity: 1 }}
        animate={
          isHovered && !reduce
            ? { pathLength: [0, 1], opacity: [0.4, 1] }
            : { pathLength: 1, opacity: 1 }
        }
        transition={{ duration: 0.32, ease: ICON_EASE }}
      />
    </svg>
  );
}
