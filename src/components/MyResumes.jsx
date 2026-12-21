import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Search,
  ExternalLink,
  Calendar,
  Copy,
  Check,
  Maximize2,
  X,
  Download,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassButton from './ui/GlassButton';
import {
  AnimatedRoastIcon,
  AnimatedGraphNodesIcon,
  AnimatedScanJdIcon,
} from './icons/AnimatedIcons';
import { EASE_SILKY, DURATION } from '../lib/motion';

const EASE_OUT = EASE_SILKY;

export default function MyResumes() {
  const [resumes, setResumes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState(null);

  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/resume/api/v1/myresumes`, {
          credentials: 'include',
        });
        const result = await response.json();

        if (response.ok && result.data) {
          let normalized = [];

          if (result.data.resumeHistory && Array.isArray(result.data.resumeHistory)) {
            let index = 0;
            result.data.resumeHistory.forEach((historyItem) => {
              if (historyItem.links && Array.isArray(historyItem.links)) {
                historyItem.links.forEach((linkUrl) => {
                  normalized.push({
                    _id: historyItem._id ? `${historyItem._id}-${index}` : `res-${index}`,
                    resumeLinkUsed: linkUrl,
                    createdAt: historyItem.createdAt || new Date().toISOString(),
                    jobId: `P-${100 + index}`,
                    type: 'Saved Resume',
                  });
                  index++;
                });
              }
            });
          } else if (result.data.links && Array.isArray(result.data.links)) {
            normalized = result.data.links.map((linkUrl, index) => ({
              _id: `res-${index}`,
              resumeLinkUsed: linkUrl,
              createdAt: new Date().toISOString(),
              jobId: `P-${100 + index}`,
              type: 'Saved Resume',
            }));
          }

          setResumes(normalized.filter((item) => item.resumeLinkUsed));
        } else {
          setError(result.message || 'Failed to load saved resumes.');
        }
      } catch (err) {
        setError('Unable to load resumes. Please check your connection.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResumes();
  }, []);

  const handleCopyLink = (url, id) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredResumes = resumes.filter((res) => {
    const query = searchQuery.toLowerCase();
    return (
      res.jobId.toString().toLowerCase().includes(query) ||
      res.type.toLowerCase().includes(query) ||
      formatDate(res.createdAt).toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex flex-col gap-7 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-hairline pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-ink">
            My Resumes
          </h1>
          <p className="text-sm font-normal text-ink-secondary mt-1 leading-[1.6]">
            Browse saved resume images and send any version to Roast, Enhancer, or ATS Match.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={14}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="text"
            aria-label="Filter resumes"
            placeholder="Search saved resumes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input w-full h-10 rounded-[12px] pl-10 pr-3.5 text-sm placeholder:text-ink-muted"
          />
        </div>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-80 rounded-2xl glass-surface animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-danger-soft border border-danger/25 p-10 text-center">
          <h2 className="text-sm font-medium text-danger mb-1">Unable to load resumes</h2>
          <p className="text-sm text-ink-secondary">{error}</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-surface rounded-2xl p-16 text-center flex flex-col items-center gap-4">
          <FileText size={26} strokeWidth={1.4} className="text-ink-muted" />
          <p className="text-sm text-ink-secondary">Your resume library is empty.</p>
          <GlassButton variant="primary" size="sm" onClick={() => navigate('/resume-builder')}>
            Open LaTeX Editor
          </GlassButton>
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="glass-surface rounded-2xl p-12 text-center flex flex-col items-center gap-3">
          <p className="text-sm text-ink-secondary">No resumes match "{searchQuery}".</p>
          <GlassButton variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
            Clear search
          </GlassButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResumes.map((res, index) => (
            <motion.div
              key={res._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.ui, delay: Math.min(index * 0.04, 0.2), ease: EASE_OUT }}
              className="glass-surface-hover rounded-2xl overflow-hidden flex flex-col group"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-canvas/60 border-b border-hairline flex items-start justify-center">
                <img
                  src={res.resumeLinkUsed}
                  alt={`Saved resume ${index + 1}`}
                  className="w-full h-auto object-contain max-h-full opacity-95 group-hover:opacity-100 transition-opacity duration-200"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3.5">
                  <div className="flex justify-end">
                    <GlassButton
                      variant="secondary"
                      size="icon-sm"
                      onClick={() => setSelectedResumeUrl(res.resumeLinkUsed)}
                      aria-label="Preview resume"
                    >
                      <Maximize2 size={13} strokeWidth={1.6} />
                    </GlassButton>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <GlassButton
                      variant="secondary"
                      size="xs"
                      icon={AnimatedRoastIcon}
                      onClick={() => navigate('/roaster', { state: { initialImage: res.resumeLinkUsed } })}
                      className="!px-2 !text-[11.5px]"
                    >
                      Roast
                    </GlassButton>
                    <GlassButton
                      variant="secondary"
                      size="xs"
                      icon={AnimatedGraphNodesIcon}
                      onClick={() => navigate('/enhancer', { state: { initialImage: res.resumeLinkUsed } })}
                      className="!px-2 !text-[11.5px]"
                    >
                      Enhance
                    </GlassButton>
                    <GlassButton
                      variant="secondary"
                      size="xs"
                      icon={AnimatedScanJdIcon}
                      onClick={() => navigate('/ats-match', { state: { initialImage: res.resumeLinkUsed } })}
                      className="!px-2 !text-[11.5px]"
                    >
                      Match
                    </GlassButton>
                  </div>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink-muted">{res.type}</p>
                    <h2 className="text-sm font-medium text-ink mt-0.5">
                      Resume {index + 1}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <GlassButton
                      variant="secondary"
                      size="icon-sm"
                      onClick={() => handleCopyLink(res.resumeLinkUsed, res._id)}
                      aria-label="Copy resume link"
                    >
                      {copiedId === res._id ? (
                        <Check size={13} className="text-success" />
                      ) : (
                        <Copy size={13} strokeWidth={1.6} />
                      )}
                    </GlassButton>
                    <GlassButton
                      as="a"
                      href={res.resumeLinkUsed}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      size="icon-sm"
                      aria-label="Open resume in new tab"
                    >
                      <ExternalLink size={13} strokeWidth={1.6} />
                    </GlassButton>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-ink-muted pt-3 border-t border-hairline">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={12} strokeWidth={1.6} />
                    {formatDate(res.createdAt)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedResumeUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.ui, ease: EASE_OUT }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-[100] p-4 sm:p-8"
            onClick={() => setSelectedResumeUrl(null)}
          >
            <GlassButton
              variant="secondary"
              size="icon"
              onClick={() => setSelectedResumeUrl(null)}
              aria-label="Close preview"
              className="absolute top-5 right-5"
            >
              <X size={18} strokeWidth={1.75} />
            </GlassButton>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: DURATION.surface, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl glass-elevated p-2"
            >
              <img
                src={selectedResumeUrl}
                alt="Full resume preview"
                className="max-w-full h-auto object-contain rounded-xl"
                referrerPolicy="no-referrer"
              />
              <div className="sticky bottom-3 flex justify-end pr-2 pt-2">
                <GlassButton
                  as="a"
                  href={selectedResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="sm"
                >
                  <Download size={13} strokeWidth={1.8} />
                  <span>Download</span>
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}