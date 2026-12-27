import React from 'react';
import { Download, Printer } from 'lucide-react';
import { buildReportMarkdown, normalizeJobType } from '../../lib/graphcvV2Utils';
import GlassButton from '../ui/GlassButton';

export default function ExportReportButton({ job }) {
  if (!job?.result) return null;

  const handleDownloadMarkdown = () => {
    const markdown = buildReportMarkdown(job);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const typeSlug = normalizeJobType(job.type).toLowerCase().replace(/_/g, '-');
    const a = document.createElement('a');
    a.href = url;
    a.download = `graphcv-${typeSlug}-report.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="inline-flex items-center gap-1.5 print:hidden">
      <GlassButton variant="secondary" size="xs" onClick={handleDownloadMarkdown}>
        <Download size={12} strokeWidth={1.8} />
        <span>Export .md</span>
      </GlassButton>
      <GlassButton variant="ghost" size="xs" onClick={handlePrint} aria-label="Print report">
        <Printer size={13} strokeWidth={1.7} />
        <span className="hidden sm:inline">Print</span>
      </GlassButton>
    </div>
  );
}
