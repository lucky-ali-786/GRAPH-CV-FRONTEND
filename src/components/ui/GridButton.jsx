import React, { createContext, useContext } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import AnimatedIcon from './AnimatedIcon';

export const GridButtonGroupContext = createContext(false);

const SIZE_STYLES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

const ICON_SIZE_STYLES = {
  sm: 'w-8 h-8 p-0',
  md: 'w-9 h-9 p-0',
  lg: 'w-10 h-10 p-0',
};

const ICON_PIXEL_SIZES = {
  sm: 13.5,
  md: 15,
  lg: 16,
};

const VARIANT_STYLES = {
  primary:
    'bg-[#3ECF8E] text-[#06130E] font-semibold border border-[#3ECF8E] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28)] hover:bg-[#4AD99A] hover:border-[#4AD99A] hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_0_24px_-8px_rgba(62,207,142,0.55)]',
  glass:
    'bg-[#3ECF8E]/[0.12] hover:bg-[#3ECF8E]/[0.2] backdrop-blur-md text-[#E8FFF5] font-semibold border border-[#3ECF8E]/45 hover:border-[#3ECF8E]/85 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_0_28px_-10px_rgba(62,207,142,0.45)] hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_0_30px_-8px_rgba(62,207,142,0.55)]',
  secondary:
    'bg-[#111614] hover:bg-[#161D1A] text-[#EDEDED] font-medium border border-white/[0.1] hover:border-white/[0.22] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]',
  cell:
    'rounded-none w-full h-full bg-[#0A0D0C] hover:bg-[#131A17] text-[#EDEDED] font-medium border-0',
  danger:
    'bg-[#F43F5E]/[0.1] hover:bg-[#F43F5E]/[0.18] text-[#F43F5E] font-medium border border-[#F43F5E]/40 hover:border-[#F43F5E]/75 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]',
  icon:
    'bg-[#111614] hover:bg-[#161D1A] text-[#8E9994] hover:text-[#EDEDED] border border-white/[0.08] hover:border-[#3ECF8E]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]',
};

const GROUPED_VARIANT_OVERRIDES = {
  primary: 'border-0 rounded-none hover:shadow-none',
  glass: 'border-0 rounded-none hover:shadow-none',
  secondary: 'border-0 rounded-none bg-[#0A0D0C] hover:bg-[#131A17]',
  cell: 'border-0 rounded-none',
  danger: 'border-0 rounded-none',
  icon: 'border-0 rounded-none bg-[#0A0D0C] hover:bg-[#131A17]',
};

const CORNER_COLOR_MAP = {
  primary: 'border-[#3ECF8E]/70 group-hover:border-[#E8FFF5]',
  glass: 'border-[#3ECF8E]/65 group-hover:border-[#3ECF8E]',
  secondary: 'border-white/25 group-hover:border-[#3ECF8E]',
  danger: 'border-[#F43F5E]/55 group-hover:border-[#F43F5E]',
};

const DEFAULT_LEFT_EFFECTS = {
  Upload: 'upload',
  FileUp: 'upload',
  Download: 'download',
  FileDown: 'download',
  Sparkles: 'spark',
  Flame: 'spark',
  RefreshCw: 'spin',
  RotateCw: 'spin',
  RotateCcw: 'spin',
  FileCode2: 'file',
  Save: 'file',
  LogOut: 'logout',
  Trash2: 'wiggle',
  X: 'close',
  Send: 'external',
  ArrowUpRight: 'external',
  ArrowRight: 'nudge-right',
  ArrowLeft: 'nudge-left',
  ChevronLeft: 'nudge-left',
  ChevronRight: 'nudge-right',
};

function inferEffect(Icon, explicit, fallback = 'pop') {
  if (explicit) return explicit;
  const name = Icon?.displayName || Icon?.name || '';
  return DEFAULT_LEFT_EFFECTS[name] || fallback;
}

function renderIconNode(icon, iconSize, effect, extraClass = '') {
  if (!icon) return null;
  if (React.isValidElement(icon)) {
    return (
      <span className={`shrink-0 inline-flex items-center justify-center ${extraClass}`} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <AnimatedIcon
      icon={icon}
      effect={inferEffect(icon, effect)}
      size={iconSize}
      strokeWidth={1.65}
      className={extraClass}
    />
  );
}

function CornerBrackets({ variant }) {
  const tone = CORNER_COLOR_MAP[variant] || CORNER_COLOR_MAP.secondary;
  const base = `pointer-events-none absolute w-[5px] h-[5px] transition-[transform,border-color,opacity] duration-150 ${tone}`;
  return (
    <>
      <span
        aria-hidden="true"
        className={`${base} -top-px -left-px border-t border-l group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]`}
      />
      <span
        aria-hidden="true"
        className={`${base} -top-px -right-px border-t border-r group-hover:translate-x-[1px] group-hover:-translate-y-[1px]`}
      />
      <span
        aria-hidden="true"
        className={`${base} -bottom-px -left-px border-b border-l group-hover:-translate-x-[1px] group-hover:translate-y-[1px]`}
      />
      <span
        aria-hidden="true"
        className={`${base} -bottom-px -right-px border-b border-r group-hover:translate-x-[1px] group-hover:translate-y-[1px]`}
      />
    </>
  );
}

const GridButton = React.forwardRef(function GridButton(
  {
    as: Component = 'button',
    variant = 'secondary',
    size = 'md',
    leftIcon = null,
    rightIcon = null,
    leftIconEffect,
    rightIconEffect,
    metaSlot = null,
    loading = false,
    disabled = false,
    corners = true,
    fullWidth = false,
    className = '',
    type = 'button',
    children,
    onClick,
    ...rest
  },
  ref
) {
  const inGroup = useContext(GridButtonGroupContext);
  const prefersReduced = useReducedMotion();
  const isDisabled = Boolean(disabled || loading);
  const isNativeButton = Component === 'button';
  const isIconVariant = variant === 'icon';
  const isCellVariant = variant === 'cell';

  const supportsCorners =
    !inGroup &&
    corners &&
    (variant === 'primary' || variant === 'glass' || variant === 'secondary' || variant === 'danger');

  const showTopSheen = (variant === 'primary' || variant === 'glass') && !isDisabled;
  const showBottomHairline = isCellVariant && !isDisabled;

  const geometryClass = inGroup || isCellVariant ? 'rounded-none' : 'rounded-[4px]';
  const sizeClass = isIconVariant ? ICON_SIZE_STYLES[size] || ICON_SIZE_STYLES.md : SIZE_STYLES[size] || SIZE_STYLES.md;
  const variantClass = VARIANT_STYLES[variant] || VARIANT_STYLES.secondary;
  const groupOverrideClass = inGroup ? GROUPED_VARIANT_OVERRIDES[variant] || '' : '';
  const pressClass = prefersReduced || isDisabled ? '' : 'active:scale-[0.985]';
  const stateCursorClass = loading
    ? 'cursor-wait'
    : disabled
    ? 'cursor-not-allowed'
    : 'cursor-pointer';
  const disabledOpacityClass = disabled && !loading ? 'opacity-45' : loading ? 'opacity-80' : '';

  const iconPx = ICON_PIXEL_SIZES[size] || 15;

  const handleClick = (event) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (onClick) onClick(event);
  };

  return (
    <Component
      ref={ref}
      type={isNativeButton ? type : undefined}
      disabled={isNativeButton ? isDisabled : undefined}
      aria-disabled={!isNativeButton && isDisabled ? true : undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={`group relative inline-flex items-center ${
        isCellVariant ? 'justify-between' : 'justify-center'
      } whitespace-nowrap select-none font-sans transition-[transform,opacity,background-color,border-color,color,box-shadow] duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#3ECF8E] focus-visible:outline-offset-2 ${geometryClass} ${sizeClass} ${variantClass} ${groupOverrideClass} ${
        fullWidth ? 'w-full' : ''
      } ${pressClass} ${stateCursorClass} ${disabledOpacityClass} ${className}`}
      {...rest}
    >
      {supportsCorners && <CornerBrackets variant={variant} />}

      {showTopSheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"
        />
      )}

      {showBottomHairline && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#3ECF8E] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-200"
        />
      )}

      {isCellVariant ? (
        <>
          <span className="relative z-10 inline-flex items-center gap-3 min-w-0">
            {loading ? (
              <Loader2 size={iconPx} strokeWidth={1.85} className="shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              renderIconNode(leftIcon, iconPx, leftIconEffect)
            )}
            {children != null && children !== false && (
              <span className="inline-flex items-center gap-1.5 min-w-0">
                {children}
              </span>
            )}
          </span>
          {(metaSlot != null && metaSlot !== false) || (!loading && rightIcon) ? (
            <span className="relative z-10 inline-flex items-center gap-3 shrink-0 ml-4">
              {metaSlot != null && metaSlot !== false && (
                <span className="border-l border-current/15 pl-3 font-mono text-[11px] opacity-80 tabular-nums leading-none inline-flex items-center">
                  {metaSlot}
                </span>
              )}
              {!loading && renderIconNode(rightIcon, iconPx, rightIconEffect)}
            </span>
          ) : null}
        </>
      ) : (
        <>
          {loading ? (
            <Loader2 size={iconPx} strokeWidth={1.85} className="shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            renderIconNode(leftIcon, iconPx, leftIconEffect)
          )}

          {children != null && children !== false && (
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {children}
            </span>
          )}

          {metaSlot != null && metaSlot !== false && (
            <span className="relative z-10 border-l border-current/15 pl-3 ml-1 font-mono text-[11px] opacity-80 tabular-nums leading-none inline-flex items-center">
              {metaSlot}
            </span>
          )}

          {!loading && renderIconNode(rightIcon, iconPx, rightIconEffect)}
        </>
      )}
    </Component>
  );
});

export default GridButton;
