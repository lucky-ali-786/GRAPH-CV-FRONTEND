import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Eye, MessageSquarePlus, Loader2 } from 'lucide-react';
import { getSharedJobReport, addMentorNote } from '../services/graphcvApi';
import { normalizeJobType, formatRelativeTime, JOB_TYPE_META } from '../lib/graphcvV2Utils';
import EvaluationReportView from '../components/shared/EvaluationReportView';
import EnhancementReportView from '../components/shared/EnhancementReportView';
import CritiqueReportView from '../components/shared/CritiqueReportView';
import { ProofAuditReportBody } from './ProofAuditorPage';
import { VersionCompareReportBody } from './VersionComparePage';
import { InterviewBriefReportBody } from './InterviewBriefPage';
import GlassButton from '../components/ui/GlassButton';

const NOTE_SECTIONS = ['General', 'Summary', 'Experience', 'Projects', 'Skills', 'Links & Proof', 'Formatting'];

export default function SharedReportPage() {
  const { token } = useParams();
  const [job, setJob] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [authorName, setAuthorName] = useState('');
  const [section, setSection] = useState('General');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [noteError, setNoteError] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = await getSharedJobReport(token);
        if (!active) return;
        const data = payload?.data || payload;
        setJob(data);
        setNotes(Array.isArray(data?.mentorNotes) ? data.mentorNotes : []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'This shared link is unavailable or has been disabled.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!authorName.trim() || !note.trim()) {
      setNoteError('Please enter your name and note.');
      return;
    }
    setSubmitting(true);
    setNoteError(null);
    try {
      const payload = await addMentorNote(token, {
        authorName: authorName.trim(),
        section,
        note: note.trim(),
      });
      const created = payload?.data?.note || payload?.note || {
        authorName: authorName.trim(),
        section,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      };
      setNotes((prev) => [...prev, created]);
      setNote('');
    } catch (err) {
      setNoteError(err.message || 'Could not save mentor note.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-ink-muted text-sm">
        <Loader2 size={22} className="animate-spin text-brand" />
        <span>Loading shared Graph CV audit...</span>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center flex flex-col items-center gap-4">
        <div className="glass-surface rounded-2xl p-8 flex flex-col items-center gap-4 w-full">
          <h1 className="text-xl font-semibold text-ink">Link unavailable</h1>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {error || 'This shared audit could not be found.'}
          </p>
          <GlassButton as={Link} to="/" variant="primary" size="sm">
            Go to Graph CV
          </GlassButton>
        </div>
      </div>
    );
  }

  const type = normalizeJobType(job.type);
  const meta = JOB_TYPE_META[type] || { label: 'Audit Report' };

  return (
    <div className="flex flex-col gap-7 pb-12">
      <div className="glass-elevated rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border border-brand-border/50">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-brand">
          <Eye size={13} />
          <span>Shared Graph CV Audit · Read-Only</span>
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          {meta.label}
        </span>
      </div>

      {type === 'EVALUATION' && <EvaluationReportView job={job} showActions={false} />}
      {type === 'ENHANCEMENT' && <EnhancementReportView job={job} showActions={false} />}
      {type === 'PROOF_AUDIT' && <ProofAuditReportBody job={job} showActions={false} />}
      {type === 'COMPARISON' && <VersionCompareReportBody job={job} showActions={false} />}
      {type === 'INTERVIEW_BRIEF' && <InterviewBriefReportBody job={job} showActions={false} />}
      {type === 'ROAST' && <CritiqueReportView job={job} showActions={false} />}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-hairline items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            <MessageSquarePlus size={13} />
            <span>Mentor Notes ({notes.length})</span>
          </div>
          {notes.length === 0 ? (
            <div className="glass-surface rounded-2xl p-6 text-sm text-ink-muted">
              No mentor notes yet. Add actionable feedback using the form.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {notes.map((n, idx) => (
                <div key={n._id || idx} className="glass-surface rounded-2xl p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink">{n.authorName || 'Mentor'}</span>
                      <span className="px-2 py-0.5 rounded-md glass-input font-mono text-[10.5px] text-ink-secondary">
                        {n.section || 'General'}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-ink-secondary leading-relaxed whitespace-pre-wrap">
                    {n.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleAddNote} className="lg:col-span-5 glass-surface rounded-2xl p-5 flex flex-col gap-3.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Leave a Mentor Note
          </span>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your Name"
            aria-label="Your Name"
            className="glass-input h-10 rounded-[10px] px-3 text-sm placeholder:text-ink-muted"
          />
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            aria-label="Note Section"
            className="glass-input h-10 rounded-[10px] px-3 text-sm text-ink bg-card"
          >
            {NOTE_SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <textarea
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write specific, constructive feedback..."
            aria-label="Note"
            className="glass-input rounded-[10px] p-3 text-sm placeholder:text-ink-muted resize-y"
          />
          {noteError && <p className="text-xs text-danger">{noteError}</p>}
          <GlassButton
            type="submit"
            variant="primary"
            size="sm"
            loading={submitting}
            loadingText="Saving..."
          >
            Submit Note
          </GlassButton>
        </form>
      </section>
    </div>
  );
}
