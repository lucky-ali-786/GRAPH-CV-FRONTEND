import React, { useRef, useState, useId } from 'react';

const VIEW_W = 920;
const VIEW_H = 175;

export default function TextHoverEffect({ text = 'GRAPH CV', className = '' }) {
  const svgRef = useRef(null);
  const uid = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState(false);
  const [cursor, setCursor] = useState({ x: VIEW_W / 2, y: VIEW_H / 2 });

  const handleMouseMove = (event) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nextX = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const nextY = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    setCursor({
      x: Math.max(0, Math.min(VIEW_W, nextX)),
      y: Math.max(0, Math.min(VIEW_H, nextY)),
    });
    if (!hovered) setHovered(true);
  };

  const strokeGradId = `text-stroke-grad-${uid}`;
  const revealGradId = `text-reveal-grad-${uid}`;
  const revealMaskId = `text-reveal-mask-${uid}`;
  const fadeGradId = `text-fade-grad-${uid}`;
  const fadeMaskId = `text-fade-mask-${uid}`;

  return (
    <div
      className={`w-full select-none overflow-hidden ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        width="100%"
        className="block w-full h-auto max-h-[190px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EDEDED" />
            <stop offset="50%" stopColor="#3ECF8E" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>

          <linearGradient id={fadeGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EDEDED" stopOpacity="1" />
            <stop offset="72%" stopColor="#EDEDED" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#EDEDED" stopOpacity="0.08" />
          </linearGradient>

          <mask id={fadeMaskId}>
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill={`url(#${fadeGradId})`} />
          </mask>

          <radialGradient
            id={revealGradId}
            gradientUnits="userSpaceOnUse"
            r="230"
            cx={cursor.x}
            cy={cursor.y}
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <mask id={revealMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width={VIEW_W} height={VIEW_H}>
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill={`url(#${revealGradId})`} />
          </mask>
        </defs>

        <g mask={`url(#${fadeMaskId})`}>
          <text
            x="50%"
            y="54%"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="transparent"
            stroke="rgba(237, 237, 237, 0.08)"
            strokeWidth="0.9"
            className="font-sans font-bold tracking-[-0.04em]"
            style={{ fontSize: '152px' }}
          >
            {text}
          </text>

          <text
            x="50%"
            y="54%"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="transparent"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="2.1"
            mask={`url(#${revealMaskId})`}
            className="font-sans font-bold tracking-[-0.04em] transition-opacity duration-200"
            style={{ fontSize: '152px', opacity: hovered ? 1 : 0 }}
          >
            {text}
          </text>
        </g>
      </svg>
    </div>
  );
}
