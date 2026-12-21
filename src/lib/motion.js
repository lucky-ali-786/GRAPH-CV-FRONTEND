export const EASE_SILKY = [0.22, 1, 0.36, 1];
export const EASE_AMBIENT = [0.45, 0, 0.55, 1];

export const DURATION = {
  micro: 0.22,
  ui: 0.28,
  surface: 0.34,
  icon: 0.38,
  iconSweep: 0.56,
  reveal: 0.46,
  ambient: 1.9,
};

export const TRANSITION_MICRO = { duration: DURATION.micro, ease: EASE_SILKY };
export const TRANSITION_UI = { duration: DURATION.ui, ease: EASE_SILKY };
export const TRANSITION_SURFACE = { duration: DURATION.surface, ease: EASE_SILKY };
export const TRANSITION_ICON = { duration: DURATION.icon, ease: EASE_SILKY };
export const TRANSITION_ICON_SWEEP = { duration: DURATION.iconSweep, ease: EASE_SILKY };
export const TRANSITION_REVEAL = { duration: DURATION.reveal, ease: EASE_SILKY };
export const DEFAULT_MOTION_TRANSITION = TRANSITION_UI;
