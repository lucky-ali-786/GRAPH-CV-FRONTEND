import React, { useState, useEffect } from 'react';
import { Share2, Copy, Check, Link2Off, Loader2 } from 'lucide-react';
import { toggleJobShareLink } from '../../services/graphcvApi';
import GlassButton from '../ui/GlassButton';

export default function ShareReportButton({
  jobId,
  initialShareEnabled = false,
  initialShareToken = null,
}) {
  const [shareEnabled, setShareEnabled] = useState(Boolean(initialShareEnabled));
  const [shareToken, setShareToken] = useState(initialShareToken || null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errMsg, setErrMsg] = useState(null);

  useEffect(() => {
    setShareEnabled(Boolean(initialShareEnabled));
    setShareToken(initialShareToken || null);
  }, [initialShareEnabled, initialShareToken, jobId]);

  if (!jobId) return null;

  const shareUrl =
    shareToken && typeof window !== 'undefined'
      ? `${window.location.origin}/share/${shareToken}`
      : '';

  const handleToggle = async () => {
    setLoading(true);
    setErrMsg(null);
    try {
      const payload = await toggleJobShareLink(jobId);
      const data = payload?.data || payload;
      const enabled = Boolean(data?.shareEnabled ?? !shareEnabled);
      setShareEnabled(enabled);
      setShareToken(data?.shareToken || (enabled ? shareToken : null));
      if (enabled) setOpen(true);
    } catch (err) {
      setErrMsg(err.message || 'Could not update share link.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrMsg('Copy failed.');
    }
  };

  return (
    <div className="relative inline-flex flex-col items-end">
      <GlassButton
        variant={shareEnabled ? 'secondary' : 'ghost'}
        size="xs"
        disabled={loading}
        onClick={() => {
          if (shareEnabled && shareToken) {
            setOpen((prev) => !prev);
          } else {
            handleToggle();
          }
        }}
      >
        {loading ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <Share2 size={13} strokeWidth={1.7} className={shareEnabled ? 'text-success' : ''} />
        )}
        <span>{shareEnabled ? 'Shared' : 'Share'}</span>
      </GlassButton>

      {open && shareEnabled && shareToken && (
        <div className="mt-2 sm:absolute sm:right-0 sm:top-full z-30 w-72 sm:w-80 rounded-2xl glass-elevated p-3.5 flex flex-col gap-2.5 border border-hairline">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
              Read-Only Mentor Link
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-ink-muted hover:text-ink cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable report URL"
              className="glass-input h-8 flex-1 min-w-0 rounded-lg px-2.5 font-mono text-[11px] text-ink"
            />
            <GlassButton
              variant="primary"
              size="xs"
              onClick={handleCopy}
              className="!h-8 !px-2.5"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy Share Link'}</span>
            </GlassButton>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-hairline">
            <span className="text-[11px] text-ink-muted">Anyone with this link can view & leave notes</span>
            <button
              type="button"
              disabled={loading}
              onClick={handleToggle}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-danger hover:opacity-80 cursor-pointer shrink-0 ml-2"
            >
              <Link2Off size={12} />
              <span>Disable Link</span>
            </button>
          </div>
          {errMsg && <p className="text-[11px] text-danger">{errMsg}</p>}
        </div>
      )}
    </div>
  );
}
