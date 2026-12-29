import React from 'react';
import { useReducedMotion } from 'framer-motion';

export default function AnimatedIcon({
  icon: Icon,
  effect = 'pop',
  size = 15,
  strokeWidth = 1.75,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const prefersReduced = useReducedMotion();
  if (!Icon) return null;

  return (
    <span
      data-icon-effect={prefersReduced ? 'none' : effect}
      className={`ui-icon shrink-0 inline-flex items-center justify-center ${wrapperClassName}`}
      aria-hidden="true"
    >
      <Icon size={size} strokeWidth={strokeWidth} className={className} {...props} />
    </span>
  );
}
