import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Clock, Repeat } from 'lucide-react';
import type { Reminder } from '../types';
import { formatLocalDateISO } from '../utils/taskLogic';

interface ReminderModalProps {
  open: boolean;
  initialReminder: Reminder | null;
  onSave: (reminder: Reminder) => void;
  onRemove?: () => void;
  onCancel: () => void;
}

export function ReminderModal({
  open,
  initialReminder,
  onSave,
  onRemove,
  onCancel,
}: ReminderModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:00');
  const [repeatEveryday, setRepeatEveryday] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialReminder) {
        setDate(initialReminder.date);
        setTime(initialReminder.time);
        setRepeatEveryday(initialReminder.repeatEveryday);
      } else {
        setDate(formatLocalDateISO(new Date()));
        setTime('18:00');
        setRepeatEveryday(false);
      }
    }
  }, [open, initialReminder]);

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
    if (!date || !time) return;
    onSave({ date, time, repeatEveryday });
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reminder-modal-title"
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
              id="reminder-modal-title"
              className="text-[1.1rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]"
            >
              Set Reminder
            </h2>

            <div className="mt-4 flex flex-col gap-3.5">
              <div>
                <label
                  htmlFor="reminder-date-input"
                  className="mb-1.5 flex items-center gap-1.5 text-[0.8rem] font-medium text-[#A8A39A]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#918C83]" />
                  <span>Date</span>
                </label>
                <input
                  id="reminder-date-input"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="vela-glass-input h-[46px] w-full rounded-2xl px-3.5 text-[0.9rem] tabular-nums transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="reminder-time-input"
                  className="mb-1.5 flex items-center gap-1.5 text-[0.8rem] font-medium text-[#A8A39A]"
                >
                  <Clock className="h-3.5 w-3.5 text-[#918C83]" />
                  <span>Time</span>
                </label>
                <input
                  id="reminder-time-input"
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="vela-glass-input h-[46px] w-full rounded-2xl px-3.5 text-[0.9rem] tabular-nums transition-all"
                />
              </div>

              {/* Repeat Everyday Toggle */}
              <div className="flex min-h-[52px] items-center justify-between rounded-full border border-white/[0.06] bg-[#141E21]/90 px-4 py-2">
                <div className="flex items-center gap-2.5">
                  <Repeat className="h-4 w-4 text-[#A8A39A] stroke-[1.9]" />
                  <span
                    id="repeat-everyday-label"
                    className="text-[0.88rem] font-medium text-[#F4F1EA]"
                  >
                    Repeat Everyday
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={repeatEveryday}
                  aria-labelledby="repeat-everyday-label"
                  onClick={() => setRepeatEveryday((prev) => !prev)}
                  className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA] ${
                    repeatEveryday
                      ? 'bg-[#F4F1EA]'
                      : 'border border-white/15 bg-white/[0.08]'
                  }`}
                >
                  <span
                    className={`inline-block h-[22px] w-[22px] rounded-full shadow-xs transition-transform duration-150 ${
                      repeatEveryday
                        ? 'translate-x-[23px] bg-[#062326]'
                        : 'translate-x-[2px] bg-[#C2BEB5]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {initialReminder && onRemove ? (
              <button
                type="button"
                onClick={onRemove}
                className="mt-3 flex h-[38px] w-full items-center justify-center rounded-full text-[0.84rem] font-medium text-[#FDA4AF] transition-all hover:bg-white/[0.06] active:scale-[0.98]"
              >
                Remove reminder
              </button>
            ) : null}

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex h-[46px] flex-1 items-center justify-center rounded-full border border-white/[0.1] bg-[#141E21] px-4 text-[0.88rem] font-semibold text-[#F4F1EA] transition-all hover:bg-[#1B282C] active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!date || !time}
                className="flex h-[46px] flex-1 items-center justify-center rounded-full bg-[#F4F1EA] px-4 text-[0.88rem] font-semibold text-[#062326] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] disabled:bg-white/15 disabled:text-[#F4F1EA]/35"
              >
                Save
              </button>
            </div>
          </motion.form>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
