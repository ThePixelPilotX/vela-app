import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="absolute inset-0 z-50 flex items-center justify-center p-5"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCancel}
            className="absolute inset-0 bg-[#040E10]/70 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="vela-glass-modal relative z-10 w-full max-w-[330px] rounded-[28px] p-6"
          >
            <h2
              id="confirm-dialog-title"
              className="text-[1.08rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]"
            >
              {title}
            </h2>
            <p className="mt-2 text-[0.88rem] leading-relaxed text-[#A8A39A]">{message}</p>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex h-[46px] flex-1 items-center justify-center rounded-full border border-white/[0.1] bg-[#141E21] px-4 text-[0.88rem] font-semibold text-[#F4F1EA] transition-all hover:bg-[#1B282C] active:scale-[0.98]"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`flex h-[46px] flex-1 items-center justify-center rounded-full px-4 text-[0.88rem] font-semibold transition-all active:scale-[0.98] ${
                  destructive
                    ? 'bg-[#E11D48] text-[#F4F1EA] hover:bg-[#BE123C] shadow-[0_8px_20px_-4px_rgba(225,29,72,0.5)]'
                    : 'bg-[#F4F1EA] text-[#062326] hover:bg-[#EAE5DB]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
