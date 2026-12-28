import React, { useRef } from 'react';

export default function GlassCard({
  as: Component = 'div',
  interactive = false,
  elevated = false,
  className = '',
  children,
  onMouseMove,
  ...rest
}) {
  const ref = useRef(null);

  const handleMouseMove = (event) => {
    if (interactive && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      ref.current.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      ref.current.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }
    if (onMouseMove) onMouseMove(event);
  };

  const baseClass = elevated ? 'glass-elevated' : 'glass-card';
  const interactiveClass = interactive
    ? 'glass-spotlight hover:border-[#3ECF8E]/30 active:scale-[0.99] transition-[border-color,transform] duration-200'
    : '';

  return (
    <Component
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`${baseClass} ${interactiveClass} rounded-2xl ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
