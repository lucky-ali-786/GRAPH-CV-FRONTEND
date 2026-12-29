import React, { useState, useEffect, useRef } from 'react';
import { Upload, FolderOpen, Check, X, FileImage, AlertCircle } from 'lucide-react';
import { resumesApi } from '../../services/api';
import { getSkillCount } from '../../lib/formatters';
import SegmentedControl from './SegmentedControl';

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default function ResumePicker({
  value,
  onChange,
  preselectId = '',
  disabled = false,
  label = 'Resume Source',
  showUploadName = false,
}) {
  const [tab, setTab] = useState(value?.file ? 'upload' : 'profile');
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const data = await resumesApi.listResumes();
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.resumes || [];
        setResumes(list);
        if (preselectId && !value?.resumeId && !value?.file) {
          const found = list.find((item) => item._id === preselectId);
          if (found && onChange) {
            onChange({ resumeId: found._id, resume: found, file: null, name: found.name || '' });
          }
        }
      } catch (err) {
        if (!active || err?.isAuthExpired) return;
        setFetchError(err.message || 'Unable to load saved resumes.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [preselectId]);

  useEffect(() => {
    if (!value?.file) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(value.file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value?.file]);

  const validateAndPick = (file) => {
    setFileError('');
    if (!file || disabled) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setFileError('Use a JPEG, PNG, or WebP resume image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError('File exceeds the 8MB limit.');
      return;
    }
    onChange({ resumeId: null, resume: null, file, name: value?.name || file.name.replace(/\.[^.]+$/, '') });
  };

  const clearUpload = () => {
    setFileError('');
    if (inputRef.current) inputRef.current.value = '';
    onChange({ resumeId: null, resume: null, file: null, name: '' });
  };

  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#EDEDED]">{label}</span>
        <SegmentedControl
          size="sm"
          layoutId={`picker-tab-${label.replace(/\s+/g, '-').toLowerCase()}`}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'profile', label: 'From Profile', icon: FolderOpen, disabled },
            { value: 'upload', label: 'Upload New Image', icon: Upload, disabled },
          ]}
        />
      </div>

      {tab === 'profile' ? (
        loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2].map((k) => (
              <div key={k} className="glass-well rounded-xl p-3 flex gap-3">
                <div className="skeleton-block w-12 h-16 rounded-lg shrink-0" />
                <div className="flex-1 flex flex-col gap-2 justify-center">
                  <div className="skeleton-block h-3.5 w-24 rounded" />
                  <div className="skeleton-block h-3 w-16 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <div className="glass-well rounded-xl p-4 text-xs text-rose-400 flex items-center gap-2">
            <AlertCircle size={14} strokeWidth={1.65} className="shrink-0" />
            <span>{fetchError}</span>
          </div>
        ) : resumes.length === 0 ? (
          <div className="glass-well rounded-xl p-6 text-center flex flex-col items-center gap-2">
            <FileImage size={20} strokeWidth={1.65} className="text-[#5C6963]" />
            <p className="text-xs text-[#8E9994]">No resumes saved in your Profile yet.</p>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className="mt-1 h-8 px-3 rounded-lg bg-[#18201D] border border-white/[0.1] text-xs font-medium text-[#EDEDED] hover:border-[#3ECF8E]/30 cursor-pointer transition-colors"
            >
              Upload an image instead
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
            {resumes.map((resume) => {
              const selected = value?.resumeId === resume._id;
              const status = String(resume.extractionStatus || 'READY').toUpperCase();
              const skillCount = getSkillCount(resume);
              return (
                <button
                  key={resume._id}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange({ resumeId: resume._id, resume, file: null, name: resume.name || '' })
                  }
                  className={`group rounded-xl border p-2.5 flex items-center gap-3 text-left cursor-pointer transition-colors duration-150 ${
                    selected
                      ? 'bg-[#18201D] border-[#3ECF8E]/45'
                      : 'glass-well hover:border-[#3ECF8E]/28'
                  }`}
                >
                  <div className="w-12 h-16 rounded-lg bg-[#0A0D0C] border border-white/[0.06] overflow-hidden flex items-center justify-center shrink-0">
                    {resume.imageUrl || resume.url ? (
                      <img
                        src={resume.imageUrl || resume.url}
                        alt={resume.name || 'Resume'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <FileImage size={16} strokeWidth={1.65} className="text-[#5C6963]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#EDEDED] truncate">
                        {resume.name || 'Untitled Resume'}
                      </span>
                      {selected && (
                        <Check size={13} strokeWidth={2.2} className="text-[#3ECF8E] shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 rounded border ${
                          status === 'READY'
                            ? 'bg-[#3ECF8E]/12 border-[#3ECF8E]/30 text-[#3ECF8E]'
                            : status === 'FAILED'
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                            : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                        }`}
                      >
                        {status === 'READY' ? 'Skills Ready' : status === 'FAILED' ? 'Failed' : 'Extracting'}
                      </span>
                      <span className="text-[#5C6963] tabular-nums">{skillCount} skills</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : (
        <div className="flex flex-col gap-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled}
            className="hidden"
            onChange={(e) => validateAndPick(e.target.files?.[0])}
          />

          {previewUrl ? (
            <div className="glass-well rounded-xl p-3 flex flex-col gap-3">
              <div className="h-44 rounded-lg bg-[#0A0D0C] overflow-hidden flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Selected resume preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#EDEDED] truncate">{value.file.name}</p>
                  <p className="font-mono text-[10.5px] tabular-nums text-[#5C6963]">
                    {(value.file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={clearUpload}
                  aria-label="Remove selected image"
                  className="h-8 w-8 rounded-lg bg-[#111614] border border-white/[0.1] flex items-center justify-center text-[#8E9994] hover:text-rose-400 hover:border-rose-500/35 cursor-pointer transition-colors"
                >
                  <X size={14} strokeWidth={1.65} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                validateAndPick(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`min-h-[184px] rounded-xl border border-dashed p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors duration-150 ${
                dragging
                  ? 'border-[#3ECF8E]/50 bg-[#3ECF8E]/[0.06]'
                  : 'glass-well border-white/[0.12] hover:border-[#3ECF8E]/35'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#111614] border border-white/[0.08] flex items-center justify-center">
                <Upload size={17} strokeWidth={1.65} className="text-[#3ECF8E]" />
              </div>
              <p className="text-sm font-medium text-[#EDEDED]">Drop resume image or browse</p>
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#5C6963]">
                JPEG · PNG · WebP · MAX 8MB
              </p>
            </button>
          )}

          {showUploadName && (
            <input
              type="text"
              value={value?.name || ''}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, name: e.target.value })}
              placeholder="Optional resume name (e.g. resume-1)"
              className="glass-well h-9 rounded-lg px-3 text-xs text-[#EDEDED] placeholder:text-[#5C6963] focus:border-[#3ECF8E]/40"
            />
          )}

          {fileError && (
            <p className="text-xs text-rose-400 flex items-center gap-1.5">
              <AlertCircle size={13} strokeWidth={1.65} />
              {fileError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
