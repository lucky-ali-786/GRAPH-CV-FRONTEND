import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import GridButton from './GridButton';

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

  return (
    <GridButton
      variant={copied ? 'glass' : 'secondary'}
      size="sm"
      onClick={handleCopy}
      leftIcon={copied ? Check : Copy}
      leftIconEffect="pop"
      className={`${size === 'xs' ? 'h-7 px-2.5 text-[11.5px]' : 'h-8 px-3 text-xs'} ${className}`}
    >
      {copied ? copiedLabel : label}
    </GridButton>
  );
}
