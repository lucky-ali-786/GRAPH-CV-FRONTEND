import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import GridButton from './GridButton';

const ToastContext = createContext(null);

const TONE_MAP = {
  success: {
    icon: CheckCircle2,
    border: 'border-[#3ECF8E]/35',
    text: 'text-[#3ECF8E]',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-[#F59E0B]/35',
    text: 'text-[#F59E0B]',
  },
  error: {
    icon: AlertCircle,
    border: 'border-[#F43F5E]/35',
    text: 'text-[#F43F5E]',
  },
  info: {
    icon: Info,
    border: 'border-white/[0.12]',
    text: 'text-[#8E9994]',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description = '', tone = 'info', duration = 3600 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((item) => {
            const cfg = TONE_MAP[item.tone] || TONE_MAP.info;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto glass-elevated rounded-xl p-3.5 flex items-start gap-2.5 border ${cfg.border}`}
              >
                <Icon size={15} strokeWidth={1.65} className={`${cfg.text} shrink-0 mt-0.5`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-[#EDEDED] leading-snug">{item.title}</p>
                  {item.description && (
                    <p className="text-xs text-[#8E9994] mt-0.5 leading-relaxed">{item.description}</p>
                  )}
                </div>
                <GridButton
                  variant="icon"
                  size="sm"
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                  leftIcon={X}
                  leftIconEffect="close"
                  className="w-6 h-6 border-transparent bg-transparent hover:bg-white/[0.06] shrink-0"
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { toast: () => {}, dismiss: () => {} };
  }
  return ctx;
}
