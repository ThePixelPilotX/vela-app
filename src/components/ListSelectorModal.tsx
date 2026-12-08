import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Folder, FolderPlus, Inbox } from 'lucide-react';
import type { TaskList } from '../types';

interface ListSelectorModalProps {
  open: boolean;
  lists: TaskList[];
  selectedListId: string | null;
  onSelect: (listId: string | null) => void;
  onRequestCreateList: () => void;
  onClose: () => void;
}

export function ListSelectorModal({
  open,
  lists,
  selectedListId,
  onSelect,
  onRequestCreateList,
  onClose,
}: ListSelectorModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="list-selector-title"
          className="absolute inset-0 z-50 flex items-center justify-center p-5"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040E10]/70 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="vela-glass-modal relative z-10 w-full max-w-[340px] overflow-hidden rounded-[28px] p-5"
          >
            <h2
              id="list-selector-title"
              className="px-1 text-[1.08rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]"
            >
              Add to List
            </h2>

            <div className="no-scrollbar mt-3 flex max-h-[260px] flex-col gap-1.5 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  onSelect(null);
                  onClose();
                }}
                className={`flex min-h-[46px] w-full items-center justify-between rounded-full px-4 text-left text-[0.9rem] font-medium transition-all active:scale-[0.98] ${
                  selectedListId === null
                    ? 'bg-[#F4F1EA] text-[#062326] font-semibold'
                    : 'bg-[#141E21]/90 text-[#D8D3C9] hover:bg-white/[0.08]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Inbox className="h-[17px] w-[17px] stroke-[1.9]" />
                  <span>None (Uncategorized)</span>
                </span>
                {selectedListId === null ? (
                  <Check className="h-4 w-4 text-[#062326] stroke-[2.5]" />
                ) : null}
              </button>

              {lists.map((list) => {
                const isSelected = selectedListId === list.id;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => {
                      onSelect(list.id);
                      onClose();
                    }}
                    className={`flex min-h-[46px] w-full items-center justify-between rounded-full px-4 text-left text-[0.9rem] font-medium transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'bg-[#F4F1EA] text-[#062326] font-semibold'
                        : 'bg-[#141E21]/90 text-[#D8D3C9] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
                      <Folder className="h-[17px] w-[17px] shrink-0 stroke-[1.9]" />
                      <span className="truncate">{list.name}</span>
                    </span>
                    {isSelected ? (
                      <Check className="h-4 w-4 shrink-0 text-[#062326] stroke-[2.5]" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 border-t border-white/[0.06] pt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestCreateList();
                }}
                className="flex min-h-[46px] w-full items-center gap-3 rounded-full px-4 text-left text-[0.9rem] font-semibold text-[#C8C3B9] transition-all hover:bg-white/[0.08] hover:text-[#F4F1EA] active:scale-[0.98]"
              >
                <FolderPlus className="h-[18px] w-[18px] stroke-[2]" />
                <span>Create New List</span>
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
