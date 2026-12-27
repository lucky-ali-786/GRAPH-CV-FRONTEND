import React, { useState, useEffect, useRef } from 'react';
import { Upload, FolderOpen, Check, Loader2, RefreshCw } from 'lucide-react';
import { getMyResumes } from '../../services/graphcvApi';
import { normalizeVaultResumes } from '../../lib/graphcvV2Utils';
import GlassButton from '../ui/GlassButton';
import HoldToDeleteButton from '../ui/HoldToDeleteButton';

function formatBytes(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResumeSourcePicker({
  label = 'Resume Image',
  value,
  onChange,
  showTrackName = false,
  trackName = '',
  onTrackNameChange,
  disabled = false,
  accept = 'image/jpeg,image/png,image/webp',
}) {
  const [mode, setMode] = useState(value?.url && !value?.file ? 'vault' : 'upload');
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dimensions, setDimensions] = useState(null);
  const [vaultItems, setVaultItems] = useState([]);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultError, setVaultError] = useState(null);
  const [vaultFetched, setVaultFetched] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value?.file && value.file.type?.startsWith('image/')) {
      const objectUrl = URL.createObjectURL(value.file);
      setPreviewUrl(objectUrl);
      const img = new Image();
      img.onload = () => setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
      img.src = objectUrl;
      return () => URL.revokeObjectURL(objectUrl);
    }
    if (value?.url) {
      setPreviewUrl(value.url);
      setDimensions(null);
      return undefined;
    }
    setPreviewUrl(null);
    setDimensions(null);
    return undefined;
  }, [value]);

  useEffect(() => {
    if (mode !== 'vault' || vaultFetched) return;
    let active = true;
    const loadVault = async () => {
      setVaultLoading(true);
      setVaultError(null);
      try {
        const payload = await getMyResumes();
        if (!active) return;
        const normalized = normalizeVaultResumes(payload?.data || payload);
        setVaultItems(normalized);
        setVaultFetched(true);
      } catch (err) {
        if (!active) return;
        setVaultError(err.message || 'Unable to load vault resumes.');
      } finally {
        if (active) setVaultLoading(false);
      }
    };
    loadVault();
    return () => {
      active = false;
    };
  }, [mode, vaultFetched]);

  const selectFile = (file) => {
    if (!file || disabled) return;
    if (onChange) onChange({ file, url: null, name: file.name, size: file.size });
  };

  const selectVaultItem = (item) => {
    if (disabled) return;
    if (onChange) onChange({ file: null, url: item.url, name: item.label, size: null });
    if (onTrackNameChange && item.trackName && !trackName) {
      onTrackNameChange(item.trackName);
    }
  };

  const handleClear = () => {
    if (onChange) onChange({ file: null, url: null, name: '', size: null });
    if (inputRef.current) inputRef.current.value = '';
  };

  const hasSelection = Boolean(value?.file || value?.url);

  return (
    <div
      className={`glass-surface rounded-2xl overflow-hidden flex flex-col transition-[border-color] duration-200 ${
        hasSelection ? 'border-brand-border/70' : ''
      }`}
    >
      <div className="min-h-12 px-4 py-2 border-b border-hairline glass-elevated flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
          {label}
        </span>

        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-[10px] glass-input">
          <button
            type="button"
            onClick={() => setMode('upload')}
            disabled={disabled}
            className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              mode === 'upload'
                ? 'glass-elevated text-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Upload New Image
          </button>
          <button
            type="button"
            onClick={() => setMode('vault')}
            disabled={disabled}
            className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              mode === 'vault'
                ? 'glass-elevated text-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Select from Vault
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        aria-label={`Upload ${label}`}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) selectFile(file);
        }}
      />

      <div className="p-4 flex flex-col gap-3 flex-1">
        {mode === 'upload' ? (
          hasSelection && previewUrl ? (
            <div className="flex flex-col gap-3">
              <div className="relative h-52 rounded-xl glass-input overflow-hidden flex items-center justify-center p-2">
                <img
                  src={previewUrl}
                  alt={`${label} preview`}
                  className="w-full h-full object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-ink truncate">
                    {value?.name || value?.file?.name || 'Selected resume'}
                  </span>
                  <span className="font-mono text-[10.5px] tabular-nums text-ink-muted">
                    {[
                      dimensions ? `${dimensions.w}×${dimensions.h}` : null,
                      value?.size ? formatBytes(value.size) : value?.url ? 'From Vault' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <GlassButton
                    variant="secondary"
                    size="xs"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                    className="!h-7 !px-2.5 !text-xs !rounded-[9px]"
                  >
                    <RefreshCw size={11} strokeWidth={1.7} />
                    <span>Replace</span>
                  </GlassButton>
                  <HoldToDeleteButton
                    compact
                    tooltip="Hold to remove"
                    tooltipPlacement="bottom"
                    ariaLabel={`Hold to remove ${label}`}
                    onDelete={handleClear}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) selectFile(dropped);
              }}
              className={`min-h-[228px] rounded-xl border border-dashed p-6 flex flex-col items-center justify-center text-center gap-2.5 transition-colors duration-150 ${
                isDragging
                  ? 'border-brand bg-brand-soft'
                  : 'border-hairline-hover glass-input'
              }`}
            >
              <div className="w-10 h-10 rounded-xl glass-elevated flex items-center justify-center">
                <Upload size={17} strokeWidth={1.6} className="text-ink-secondary" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-medium text-ink">Drop resume image here</p>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                  JPEG · PNG · WebP
                </p>
              </div>
              <GlassButton
                variant="secondary"
                size="xs"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="mt-1"
              >
                Choose image
              </GlassButton>
            </div>
          )
        ) : (
          <div className="min-h-[228px] flex flex-col">
            {vaultLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-ink-muted text-xs">
                <Loader2 size={18} className="animate-spin text-brand" />
                <span>Loading saved resumes...</span>
              </div>
            ) : vaultError ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 p-4">
                <p className="text-xs text-danger">{vaultError}</p>
                <GlassButton
                  variant="secondary"
                  size="xs"
                  onClick={() => setVaultFetched(false)}
                >
                  Retry
                </GlassButton>
              </div>
            ) : vaultItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 p-4 text-ink-muted">
                <FolderOpen size={20} strokeWidth={1.5} />
                <p className="text-xs">No saved resumes found in your Vault yet.</p>
                <GlassButton variant="secondary" size="xs" onClick={() => setMode('upload')}>
                  Upload an image instead
                </GlassButton>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[244px] overflow-y-auto pr-1">
                {vaultItems.map((item) => {
                  const selected = value?.url === item.url;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectVaultItem(item)}
                      className={`group relative rounded-xl border overflow-hidden text-left transition-[border-color,background-color] duration-150 cursor-pointer ${
                        selected
                          ? 'border-brand bg-brand-soft'
                          : 'border-hairline glass-input hover:border-hairline-hover'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full bg-canvas/60 overflow-hidden flex items-center justify-center p-1">
                        <img
                          src={item.url}
                          alt={item.label}
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      </div>
                      <div className="px-2 py-1.5 flex items-center justify-between gap-1 border-t border-hairline">
                        <span className="text-[11px] font-medium text-ink truncate">
                          {item.label}
                        </span>
                        {selected && (
                          <Check size={12} strokeWidth={2.4} className="text-brand shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {showTrackName && (
          <div className="flex flex-col gap-1.5 pt-2 border-t border-hairline">
            <label className="font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
              Track Name (Optional)
            </label>
            <input
              type="text"
              value={trackName}
              disabled={disabled}
              onChange={(e) => onTrackNameChange && onTrackNameChange(e.target.value)}
              placeholder="e.g., SDE Intern Resume"
              className="glass-input h-9 rounded-[10px] px-3 text-sm placeholder:text-ink-muted"
            />
          </div>
        )}
      </div>
    </div>
  );
}
