import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
  elevatedBottom?: boolean;
}

export function Toast({ toast, elevatedBottom = false }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={`pointer-events-none absolute left-4 right-4 z-50 flex justify-center transition-all ${
        elevatedBottom ? 'bottom-[138px]' : 'bottom-[94px]'
      }`}
    >
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-w-[340px] items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#141E21]/95 px-4 py-2.5 text-[0.84rem] font-medium text-[#F4F1EA] shadow-[0_14px_32px_-6px_rgba(2,12,14,0.65)] backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F4F1EA] stroke-[2.2]" />
            <span className="leading-snug">{toast.text}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
