import React, { useState } from 'react';
import { SheetLoader } from './GraphCvLoaders';

const VARIANT_CLASSES = {
  primary: 'glass-btn-primary',
  secondary: 'glass-btn-secondary',
  ghost: 'glass-btn-ghost',
};

const SIZE_CLASSES = {
  xs: 'h-8 px-3 text-[13px] rounded-[11px] gap-1.5',
  sm: 'h-9 px-4 text-[13.5px] rounded-[12px] gap-2',
  md: 'h-11 px-5 text-[14.5px] rounded-[14px] gap-2.5',
  lg: 'h-12 px-6 text-[15px] rounded-2xl gap-2.5',
  icon: 'w-9 h-9 p-0 rounded-[12px]',
  'icon-sm': 'w-8 h-8 p-0 rounded-[10px]',
};

export default function GlassButton({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  iconSize,
  loading = false,
  loadingText,
  fullWidth = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}) {
  const [hovered, setHovered] = useState(false);
  const resolvedIconSize =
    iconSize ?? (size === 'lg' ? 16 : size === 'sm' || size === 'xs' || size === 'icon-sm' ? 14 : 15);

  const isButton = Component === 'button';
  const isDisabled = disabled || loading;

  const handleEnter = (e) => {
    setHovered(true);
    if (onMouseEnter) onMouseEnter(e);
  };

  const handleLeave = (e) => {
    setHovered(false);
    if (onMouseLeave) onMouseLeave(e);
  };

  const handleFocus = (e) => {
    setHovered(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e) => {
    setHovered(false);
    if (onBlur) onBlur(e);
  };

  const classes = [
    'inline-flex items-center justify-center font-sans font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      type={isButton ? type : undefined}
      disabled={isButton ? isDisabled : undefined}
      aria-disabled={!isButton && isDisabled ? true : undefined}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={classes}
      {...rest}
    >
      {loading ? (
        <>
          <SheetLoader size={resolvedIconSize} />
          {loadingText ? <span>{loadingText}</span> : children}
        </>
      ) : (
        <>
          {Icon && <Icon size={resolvedIconSize} hovered={hovered} />}
          {children}
          {IconRight && <IconRight size={resolvedIconSize} hovered={hovered} />}
        </>
      )}
    </Component>
  );
}
