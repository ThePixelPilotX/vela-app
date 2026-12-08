import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, Search, X } from 'lucide-react';
import type { Task, TaskList } from '../types';
import { searchTasks } from '../utils/taskLogic';
import { TaskCard } from './TaskCard';

interface SearchOverlayProps {
  open: boolean;
  tasks: Task[];
  lists: TaskList[];
  onClose: () => void;
  onSelectTask: (taskId: string) => void;
  onToggleTaskComplete: (taskId: string) => void;
}

export function SearchOverlay({
  open,
  tasks,
  lists,
  onClose,
  onSelectTask,
  onToggleTaskComplete,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const listNameById = new Map(lists.map((l) => [l.id, l.name]));
  const trimmedQuery = query.trim();
  const results = trimmedQuery ? searchTasks(tasks, lists, trimmedQuery) : [];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search tasks"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="vela-app-canvas absolute inset-0 z-30 flex flex-col"
        >
          {/* Top Search Header */}
          <header className="flex h-[68px] shrink-0 items-center gap-2.5 border-b border-white/[0.06] px-4 pt-1">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="vela-circle-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA]/70"
            >
              <ChevronLeft className="h-5 w-5 stroke-[2]" />
            </button>

            <div className="relative flex flex-1 items-center">
              <span className="pointer-events-none absolute left-1.5 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#F4F1EA] text-[#062326]">
                <Search className="h-[16px] w-[16px] stroke-[2.2]" />
              </span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks"
                aria-label="Search tasks"
                className="vela-glass-input h-[44px] w-full rounded-full pl-12 pr-10 text-[0.92rem] placeholder:text-[#8E8980] transition-all"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-1.5 flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#A8A39A] transition-all hover:bg-white/10 hover:text-[#F4F1EA] active:scale-[0.98]"
                >
                  <X className="h-4 w-4 stroke-[2.2]" />
                </button>
              ) : null}
            </div>
          </header>

          {/* Live Results */}
          <main className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
            {!trimmedQuery ? (
              <div className="flex flex-col items-center justify-center pt-20 text-center">
                <div className="vela-circle-btn mb-3.5 flex h-13 w-13 items-center justify-center rounded-full text-[#D8D3C9]">
                  <Search className="h-5 w-5 stroke-[1.9]" />
                </div>
                <p className="text-[0.94rem] font-medium text-[#F4F1EA]">
                  Find any task instantly
                </p>
                <p className="mt-1 max-w-[240px] text-[0.82rem] text-[#A8A39A]">
                  Search by task title, description, list name, or subtasks.
                </p>
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center pt-20 text-center">
                <div className="vela-circle-btn mb-3.5 flex h-13 w-13 items-center justify-center rounded-full text-[#D8D3C9]">
                  <Search className="h-5 w-5 stroke-[1.9]" />
                </div>
                <h2 className="text-[1.04rem] font-semibold text-[#F4F1EA]">
                  No matching tasks
                </h2>
                <p className="mt-1 max-w-[240px] text-[0.85rem] text-[#A8A39A]">
                  We couldn’t find anything matching “{trimmedQuery}”.
                </p>
              </div>
            ) : (
              <div>
                <p className="mb-3 px-1 text-[0.78rem] font-medium text-[#A8A39A] tabular-nums">
                  {results.length} {results.length === 1 ? 'result' : 'results'}
                </p>
                <div className="flex flex-col gap-3">
                  {results.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      listName={task.listId ? listNameById.get(task.listId) : null}
                      showListName
                      onSelect={(id) => {
                        onClose();
                        onSelectTask(id);
                      }}
                      onToggleComplete={onToggleTaskComplete}
                    />
                  ))}
                </div>
              </div>
            )}
          </main>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
