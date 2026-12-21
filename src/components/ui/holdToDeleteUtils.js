export const DEFAULT_HOLD_DURATION_MS = 1200;

export function computeHoldProgress(elapsedMs, holdDurationMs = DEFAULT_HOLD_DURATION_MS) {
  if (!Number.isFinite(holdDurationMs) || holdDurationMs <= 0) return 100;
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  const ratio = (elapsedMs / holdDurationMs) * 100;
  return Math.max(0, Math.min(100, ratio));
}

export function buildClipPathInset(progress, direction = 'horizontal') {
  const safe = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  const remaining = Math.max(0, 100 - safe);
  if (direction === 'vertical') {
    return `inset(${remaining}% 0 0 0)`;
  }
  return `inset(0 ${remaining}% 0 0)`;
}

export function isPrimaryHoldTrigger(pointerType, button) {
  if (pointerType === 'mouse') {
    return button === 0;
  }
  return true;
}
