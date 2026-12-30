import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import AnimatedIcon from './AnimatedIcon';
import GridButton from './GridButton';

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
              <div className="group w-11 h-11 rounded-xl bg-[#F43F5E]/12 border border-[#F43F5E]/25 flex items-center justify-center shrink-0">
                <AnimatedIcon icon={LogOut} effect="logout" size={19} strokeWidth={1.75} className="text-[#F43F5E]" />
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
              <GridButton
                variant="secondary"
                size="md"
                disabled={isLoading}
                onClick={onClose}
              >
                Stay Signed In
              </GridButton>
              <GridButton
                variant="danger"
                size="md"
                loading={isLoading}
                onClick={onConfirm}
                leftIcon={LogOut}
                leftIconEffect="logout"
              >
                {isLoading ? 'Signing out...' : 'Sign Out'}
              </GridButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
