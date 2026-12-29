import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import AnimatedIcon from './AnimatedIcon';

export default function CopyButton({
  text = '',
  label = 'Copy',
  copiedLabel = 'Copied',
  size = 'sm',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      return;
    }
  };

  const sizeClass =
    size === 'xs'
      ? 'h-7 px-2.5 text-[11.5px] rounded-lg gap-1.5'
      : 'h-8 px-3 text-xs rounded-lg gap-1.5';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`group inline-flex items-center justify-center font-medium border cursor-pointer transition-colors duration-150 ${sizeClass} ${
        copied
          ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
          : 'bg-[#111614] border-white/[0.09] text-[#8E9994] hover:text-[#EDEDED] hover:border-[#3ECF8E]/30'
      } ${className}`}
    >
      {copied ? (
        <AnimatedIcon icon={Check} effect="pop" size={12} strokeWidth={2} className="text-[#3ECF8E]" />
      ) : (
        <AnimatedIcon icon={Copy} effect="pop" size={12} strokeWidth={1.65} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
