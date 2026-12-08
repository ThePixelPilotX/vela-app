import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { TaskList } from '../types';
import { validateListName } from '../utils/taskLogic';

interface CreateListModalProps {
  open: boolean;
  existingLists: TaskList[];
  onCreate: (name: string) => void;
  onCancel: () => void;
}

export function CreateListModal({
  open,
  existingLists,
  onCreate,
  onCancel,
}: CreateListModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setError(null);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateListName(name, existingLists);
    if (!check.valid) {
      setError(check.error ?? 'Invalid list name.');
      return;
    }
    onCreate(check.trimmed);
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-list-title"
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

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="vela-glass-modal relative z-10 w-full max-w-[340px] rounded-[28px] p-6"
          >
            <h2
              id="create-list-title"
              className="text-[1.1rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]"
            >
              Create New List
            </h2>

            <div className="mt-4">
              <label
                htmlFor="new-list-name-input"
                className="mb-1.5 block text-[0.8rem] font-medium text-[#A8A39A]"
              >
                List Name
              </label>
              <input
                ref={inputRef}
                id="new-list-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Fitness, Errands, Study"
                maxLength={40}
                className="vela-glass-input h-[48px] w-full rounded-2xl px-4 text-[0.93rem] placeholder:text-[#7F8B8A] transition-all"
              />
              {error ? (
                <p role="alert" className="mt-1.5 text-[0.8rem] font-medium text-[#FDA4AF]">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex h-[46px] flex-1 items-center justify-center rounded-full border border-white/[0.1] bg-[#141E21] px-4 text-[0.88rem] font-semibold text-[#F4F1EA] transition-all hover:bg-[#1B282C] active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="flex h-[46px] flex-1 items-center justify-center rounded-full bg-[#F4F1EA] px-4 text-[0.88rem] font-semibold text-[#062326] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#F4F1EA]/35"
              >
                Create List
              </button>
            </div>
          </motion.form>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
