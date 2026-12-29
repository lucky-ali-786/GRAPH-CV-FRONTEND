import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Loader2 } from 'lucide-react';
import AnimatedIcon from './AnimatedIcon';

export default function SignOutDialog({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isLoading, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!isLoading) onClose();
          }}
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="signout-dialog-title"
            aria-describedby="signout-dialog-desc"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111614] border border-white/[0.1] rounded-2xl p-6 shadow-2xl max-w-md w-full flex flex-col gap-5"
          >
            <div className="flex items-start gap-4">
              <div className="group w-11 h-11 rounded-xl bg-rose-500/12 border border-rose-500/25 flex items-center justify-center shrink-0">
                <AnimatedIcon icon={LogOut} effect="logout" size={19} strokeWidth={1.75} className="text-rose-400" />
              </div>
              <div className="flex flex-col gap-1.5 min-w-0">
                <h2
                  id="signout-dialog-title"
                  className="font-sans text-lg font-semibold tracking-[-0.02em] text-[#EDEDED]"
                >
                  Sign out of Graph CV?
                </h2>
                <p
                  id="signout-dialog-desc"
                  className="font-sans text-sm leading-relaxed text-[#8E9994]"
                >
                  You can sign back in anytime to access your saved resumes and workspace.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                disabled={isLoading}
                onClick={onClose}
                className="h-10 px-4 rounded-xl bg-[#070A09] border border-white/[0.1] hover:border-white/[0.2] hover:bg-[#18201D] text-sm font-medium text-[#EDEDED] cursor-pointer disabled:opacity-50 transition-colors duration-150"
              >
                Stay Signed In
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={onConfirm}
                className="group h-10 px-4 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors duration-150"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Signing out...</span>
                  </>
                ) : (
                  <>
                    <AnimatedIcon icon={LogOut} effect="logout" size={14} strokeWidth={1.85} />
                    <span>Sign Out</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
