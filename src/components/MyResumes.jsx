import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Loader2, Search, ExternalLink, Calendar, Copy, Check, Flame, Sparkles, Scale, Maximize2, X, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MyResumes() {
  const [resumes, setResumes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState(null);
  
  const navigate = useNavigate();

  // Get the base API URL from Vite environment variables
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/resume/api/v1/myresumes`, {
          credentials: 'include'
        });
        const result = await response.json();
        
        if (response.ok && result.data) {
          // Normalize resumes data based on getMyResumeLinks controller response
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
                    type: 'Resume Blueprint'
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
              type: 'Resume Blueprint'
            }));
          }

          setResumes(normalized.filter(item => item.resumeLinkUsed));
        } else {
          setError(result.message || "Failed to load resume database.");
        }
      } catch (err) {
        setError("Network sync error. Verify system status.");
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

  // Filter resumes by Job ID, Type or Date
  const filteredResumes = resumes.filter(res => {
    const query = searchQuery.toLowerCase();
    return (
      res.jobId.toString().toLowerCase().includes(query) ||
      res.type.toLowerCase().includes(query) ||
      formatDate(res.createdAt).toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex flex-col gap-10 min-h-screen pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-primary/20 bg-primary/10 rounded-lg">
              <FileText className="text-primary" size={24} />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">My Resumes</h1>
          </div>
          <p className="text-lg text-on-surface-variant max-w-2xl font-medium">
            Manage your synchronized portfolio of professional blueprints. Instantly dispatch any blueprint 
            to active evaluation grids.
          </p>
        </div>

        {/* Search Filter */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Filter by Job ID, type, date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-low border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/40 transition-all font-medium placeholder-on-surface-variant/40"
          />
          <Search className="absolute left-4 top-3.5 text-on-surface-variant/40" size={16} />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6">
          <Loader2 size={40} className="text-primary animate-spin" />
          <p className="text-xs font-black uppercase tracking-[0.3em] text-on-surface-variant animate-pulse">Scanning Blueprint Archives...</p>
        </div>
      ) : error ? (
        <div className="glass-panel p-12 rounded-2xl border border-error/20 bg-error/5 flex flex-col items-center gap-4 text-center">
          <h3 className="text-error font-black uppercase tracking-widest italic">Vault Disconnected</h3>
          <p className="text-sm text-on-surface-variant max-w-xs">{error}</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-panel p-20 rounded-3xl border border-white/5 flex flex-col items-center gap-6 text-center bg-surface-low/30">
          <FileText size={48} className="text-on-surface-variant opacity-10" />
          <p className="text-on-surface-variant font-bold max-w-xs">Your portfolio database is currently empty.</p>
          <button 
            onClick={() => navigate('/resume-builder')}
            className="px-6 py-3 bg-primary text-on-primary font-black uppercase text-[10px] tracking-widest rounded-xl hover:brightness-110 transition-all"
          >
            Construct Resume
          </button>
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl border border-white/5 flex flex-col items-center gap-4 text-center">
          <p className="text-on-surface-variant font-bold">No blueprints match your filter criteria.</p>
          <button onClick={() => setSearchQuery('')} className="text-xs font-black uppercase text-primary hover:underline">Clear Filter</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredResumes.map((res, index) => (
            <motion.div
              key={res._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="glass-panel rounded-3xl border border-white/5 hover:border-primary/30 transition-all duration-500 group flex flex-col overflow-hidden bg-surface-lowest/40 relative"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] -mr-16 -mt-16 rounded-full pointer-events-none" />

              {/* Preview Image Stage */}
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/60 border-b border-white/5 flex items-start justify-center group-hover:bg-black/40 transition-colors">
                <img
                  src={res.resumeLinkUsed}
                  alt="Resume Map"
                  className="w-full h-auto object-contain max-h-full opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-750 origin-top"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                
                {/* Visual Utilities Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-10">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setSelectedResumeUrl(res.resumeLinkUsed)}
                      className="p-2 bg-surface-high/90 hover:bg-white text-on-surface hover:text-black rounded-lg transition-colors border border-white/10"
                      title="Zoom Pattern"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] uppercase font-bold text-on-surface/50 tracking-wider">Quick Dispatch</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => navigate('/roaster', { state: { initialImage: res.resumeLinkUsed } })}
                        className="flex items-center justify-center gap-1 py-1.5 bg-error/95 hover:bg-error text-[9px] font-black uppercase text-white rounded-lg transition-all"
                      >
                        <Flame size={10} />
                        Roast
                      </button>
                      <button
                        onClick={() => navigate('/enhancer', { state: { initialImage: res.resumeLinkUsed } })}
                        className="flex items-center justify-center gap-1 py-1.5 bg-tertiary/95 hover:bg-tertiary text-[9px] font-black uppercase text-black rounded-lg transition-all"
                      >
                        <Sparkles size={10} />
                        Enhance
                      </button>
                      <button
                        onClick={() => navigate('/ats-match', { state: { initialImage: res.resumeLinkUsed } })}
                        className="flex items-center justify-center gap-1 py-1.5 bg-secondary/95 hover:bg-secondary text-[9px] font-black uppercase text-black rounded-lg transition-all"
                      >
                        <Scale size={10} />
                        Align
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details & Actions Footer */}
              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">{res.type}</span>
                    <h3 className="font-bold text-white text-base tracking-tight mt-0.5">Job: {res.jobId}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyLink(res.resumeLinkUsed, res._id)}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-on-surface-variant hover:text-white transition-colors border border-white/5"
                      title="Copy URL"
                    >
                      {copiedId === res._id ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                    </button>
                    <a
                      href={res.resumeLinkUsed}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-on-surface-variant hover:text-white transition-colors border border-white/5 flex items-center justify-center"
                      title="Open Original"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-4 text-[10px] text-on-surface-variant font-medium">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} className="opacity-60" />
                    <span>{formatDate(res.createdAt)}</span>
                  </div>
                  <span className="font-mono text-white/30">REF_{res._id.substring(0, 6)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Full-Screen Image Modal Preview */}
      <AnimatePresence>
        {selectedResumeUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[100] p-4 sm:p-10"
            onClick={() => setSelectedResumeUrl(null)}
          >
            <button
              onClick={() => setSelectedResumeUrl(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/10 z-[110]"
            >
              <X size={20} />
            </button>
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-full max-h-[85vh] overflow-y-auto custom-scrollbar border border-white/10 rounded-2xl bg-[#0b0f10]/80 p-2 shadow-2xl"
            >
              <img
                src={selectedResumeUrl}
                alt="Full Resume Pattern"
                className="max-w-full h-auto object-contain rounded-lg shadow-inner"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-4 right-4 flex items-center gap-3">
                 <a 
                   href={selectedResumeUrl}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="bg-primary hover:brightness-110 text-on-primary px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-xl transition-all"
                 >
                   <Download size={12} />
                   Download Image
                 </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}