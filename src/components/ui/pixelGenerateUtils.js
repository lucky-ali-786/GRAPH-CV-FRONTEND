export const PIXEL_CELL_SIZE = 4;
export const PIXEL_CELL_GAP = 2;
export const PIXEL_STEP = PIXEL_CELL_SIZE + PIXEL_CELL_GAP;
export const PIXEL_IDLE_ALPHA = 0.04;
export const RIPPLE_DURATION_MS = 620;

const MODE_DEFAULTS = {
  roast: {
    label: 'Generate Roast',
    loadingLabel: 'Roasting resume...',
  },
  enhancer: {
    label: 'Enhance Resume',
    loadingLabel: 'Enhancing resume...',
  },
  ats: {
    label: 'Evaluate ATS',
    loadingLabel: 'Evaluating ATS...',
  },
};

export function getModeDefaults(mode) {
  return MODE_DEFAULTS[mode] || MODE_DEFAULTS.enhancer;
}

export function buildPixelGrid(width, height) {
  const safeWidth = Math.max(0, width);
  const safeHeight = Math.max(0, height);
  const cols = Math.ceil(safeWidth / PIXEL_STEP);
  const rows = Math.ceil(safeHeight / PIXEL_STEP);
  const cells = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const hash = ((c * 37 + r * 91) % 100) / 100;
      cells.push({
        x: c * PIXEL_STEP,
        y: r * PIXEL_STEP,
        cx: c * PIXEL_STEP + PIXEL_CELL_SIZE * 0.5,
        cy: r * PIXEL_STEP + PIXEL_CELL_SIZE * 0.5,
        col: c,
        row: r,
        phase: hash * Math.PI * 2,
        isIce: hash > 0.62,
        alpha: PIXEL_IDLE_ALPHA,
      });
    }
  }

  return cells;
}

export function computeTargetPixelAlpha({
  cell,
  timeSec,
  nowMs,
  width,
  height,
  hovering,
  pointerX,
  pointerY,
  isLoading,
  ripples = [],
}) {
  let target = PIXEL_IDLE_ALPHA;

  if (hovering && !isLoading) {
    const dx = cell.cx - pointerX;
    const dy = cell.cy - pointerY;
    const dist = Math.hypot(dx, dy);
    const radius = 84;
    if (dist < radius) {
      const falloff = 1 - dist / radius;
      const shimmer = 0.68 + 0.32 * Math.sin(timeSec * 8 + cell.phase);
      const peak = cell.isIce ? 0.35 : 0.42;
      target = Math.max(target, 0.04 + falloff * falloff * (peak - 0.04) * shimmer);
    }
  }

  if (isLoading && width > 0) {
    const sweepCenter = ((timeSec * 1.15) % 1.4 - 0.2) * width;
    const distToWave = Math.abs(cell.cx - sweepCenter);
    const waveWidth = Math.max(48, width * 0.28);
    if (distToWave < waveWidth) {
      const falloff = 1 - distToWave / waveWidth;
      const twinkle = 0.68 + 0.32 * Math.sin(timeSec * 7 + cell.phase);
      target = Math.max(target, 0.04 + falloff * falloff * 0.34 * twinkle);
    }
  }

  if (ripples.length > 0) {
    const maxDim = Math.hypot(width, height);
    for (let i = 0; i < ripples.length; i += 1) {
      const rip = ripples[i];
      const elapsed = nowMs - rip.start;
      if (elapsed >= 0 && elapsed < RIPPLE_DURATION_MS) {
        const progress = elapsed / RIPPLE_DURATION_MS;
        const radius = progress * maxDim * 0.98;
        const dist = Math.hypot(cell.cx - rip.x, cell.cy - rip.y);
        const band = 1 - Math.abs(dist - radius) / 28;
        if (band > 0) {
          target = Math.max(target, band * (1 - progress) * 0.5);
        }
      }
    }
  }

  return Math.min(0.55, target);
}

export function formatPixelFillStyle(alpha, isIce) {
  const clamped = Math.max(0, Math.min(1, alpha)).toFixed(3);
  return isIce
    ? `rgba(191, 219, 254, ${clamped})`
    : `rgba(255, 255, 255, ${clamped})`;
}
