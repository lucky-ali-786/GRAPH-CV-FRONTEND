export const THEME_STORAGE_KEY = 'graphcv-theme';
export const THEME_TRANSITION_MS = 720;
export const PAPER_BURST_MS = 750;
export const PROGRESS_HIDE_DELAY_MS = 200;

export function resolveInitialTheme(storedValue) {
  return storedValue === 'light' || storedValue === 'dark' ? storedValue : 'dark';
}

export function getNextTheme(currentTheme) {
  return currentTheme === 'dark' ? 'light' : 'dark';
}

export function getTypesettingProgress(elapsedMs, durationMs = THEME_TRANSITION_MS) {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  if (!Number.isFinite(durationMs) || durationMs <= 0) return 100;
  const raw = Math.min(1, elapsedMs / durationMs);
  const eased = 1 - Math.pow(1 - raw, 3);
  return Math.round(eased * 100);
}

export function buildPaperPeelKeyframes(originX, originY, viewportW, viewportH) {
  const maxDist =
    Math.hypot(Math.max(originX, viewportW - originX), Math.max(originY, viewportH - originY)) * 1.48;

  const ox = Math.round(originX);
  const oy = Math.round(originY);

  const start = `polygon(${ox - 2}px ${oy - 2}px, ${ox + 2}px ${oy - 2}px, ${ox + 2}px ${oy + 2}px, ${ox - 2}px ${oy + 2}px)`;

  const dx = Math.round(maxDist);
  const dy = Math.round(maxDist * 0.92);
  const mid = `polygon(${ox - dx * 0.55}px ${oy - dy * 0.4}px, ${ox + dx * 0.45}px ${oy - dy * 0.55}px, ${ox + dx * 0.55}px ${oy + dy * 0.45}px, ${ox - dx * 0.45}px ${oy + dy * 0.55}px)`;
  const end = `polygon(${ox - dx}px ${oy - dy}px, ${ox + dx}px ${oy - dy}px, ${ox + dx}px ${oy + dy}px, ${ox - dx}px ${oy + dy}px)`;

  return [
    { clipPath: start },
    { clipPath: mid, offset: 0.48 },
    { clipPath: end },
  ];
}

export function getIncomingBurstPalette(targetTheme) {
  if (targetTheme === 'light') {
    return {
      sheetBg: '#FFFFFF',
      sheetAlt: '#F3F5F9',
      border: 'rgba(15, 23, 42, 0.18)',
      ink: 'rgba(15, 23, 42, 0.4)',
      accent: '#2563EB',
    };
  }
  return {
    sheetBg: '#141822',
    sheetAlt: '#0D1017',
    border: 'rgba(248, 250, 252, 0.22)',
    ink: 'rgba(248, 250, 252, 0.42)',
    accent: '#3B82F6',
  };
}

export function createPaperParticles(originX, originY, count = 26) {
  const clampedCount = Math.max(22, Math.min(28, count));
  const particles = [];

  for (let i = 0; i < clampedCount; i++) {
    const baseAngle = (Math.PI * 2 * i) / clampedCount;
    const angle = baseAngle + (Math.random() - 0.5) * 0.34;
    const speed = 170 + Math.random() * 290;
    const isGlyph = i % 6 === 0;
    const isDot = i % 8 === 3;

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 10 + Math.random() * 6,
      h: 14 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 7.5,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 4 + Math.random() * 6,
      kind: isGlyph ? 'brace' : isDot ? 'dot' : 'slip',
      alt: i % 2 === 0,
      drag: 0.92 + Math.random() * 0.035,
      glyph: i % 12 === 0 ? '{' : '}',
    });
  }

  return particles;
}
