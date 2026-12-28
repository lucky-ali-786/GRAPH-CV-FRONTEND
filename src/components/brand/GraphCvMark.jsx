import React from 'react';
import GraphCVLogo from './GraphCVLogo';

export default function GraphCvMark({ size = 24, showWordmark = true, compact = false, className = '' }) {
  return <GraphCVLogo size={size} showWordmark={showWordmark} compact={compact} className={className} />;
}
