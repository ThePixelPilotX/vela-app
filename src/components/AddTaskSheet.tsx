import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  Flag,
  Folder,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { NewTaskInput, Priority, Reminder, TaskList } from '../types';
import { createId, formatReminderDisplay } from '../utils/taskLogic';
import { ListSelectorModal } from './ListSelectorModal';
import { ReminderModal } from './ReminderModal';

interface AddTaskSheetProps {
  open: boolean;
  lists: TaskList[];
  defaultListId: string | null;
  newlyCreatedListId?: string | null;
  onClearNewlyCreatedListId?: () => void;
  onCreateTask: (input: NewTaskInput) => void;
  onRequestCreateList: () => void;
  onClose: () => void;
}

interface DraftSubtask {
  id: string;
  title: string;
}

const PRIORITY_OPTIONS: Array<{
  value: Exclude<Priority, null>;
  label: string;
  activeClass: string;
  iconClass: string;
}> = [
  {
    value: 'high',
    label: 'High',
    activeClass: 'border-[#FB7185]/70 bg-[#FB7185]/18 text-[#FFE4E8]',
    iconClass: 'text-[#FB7185]',
  },
  {
    value: 'medium',
    label: 'Medium',
    activeClass: 'border-[#FBBF24]/70 bg-[#FBBF24]/18 text-[#FEF3C7]',
    iconClass: 'text-[#FBBF24]',
  },
  {
    value: 'low',
    label: 'Low',
    activeClass: 'border-[#7DD3FC]/70 bg-[#7DD3FC]/18 text-[#E0F2FE]',
    iconClass: 'text-[#7DD3FC]',
  },
];

export function AddTaskSheet({
  open,
  lists,
  defaultListId,
  newlyCreatedListId,
  onClearNewlyCreatedListId,
  onCreateTask,
  onRequestCreateList,
  onClose,
}: AddTaskSheetProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subtasks, setSubtasks] = useState<DraftSubtask[]>([]);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [listId, setListId] = useState<string | null>(defaultListId);
  const [priority, setPriority] = useState<Priority>(null);

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setSubtasks([]);
      setSubtaskDraft('');
      setReminder(null);
      setListId(defaultListId);
      setPriority(null);
      setReminderModalOpen(false);
      setListModalOpen(false);
      const timer = window.setTimeout(() => {
        const active = document.activeElement;
        if (!active || active === document.body || active.tagName === 'BUTTON') {
          titleInputRef.current?.focus();
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [open, defaultListId]);

  useEffect(() => {
    if (open && newlyCreatedListId) {
      setListId(newlyCreatedListId);
      onClearNewlyCreatedListId?.();
    }
  }, [open, newlyCreatedListId, onClearNewlyCreatedListId]);

  const handleAddSubtask = () => {
    const trimmed = subtaskDraft.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [...prev, { id: createId('draft-sub'), title: trimmed }]);
    setSubtaskDraft('');
  };

  const handleUpdateSubtask = (id: string, nextTitle: string) => {
    setSubtasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, title: nextTitle } : item))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const pendingSubtask = subtaskDraft.trim();
    const finalSubtasks = pendingSubtask
      ? [...subtasks, { id: createId('sub'), title: pendingSubtask }]
      : subtasks;

    onCreateTask({
      title,
      description,
      priority,
      reminder,
      listId,
      subtasks: finalSubtasks,
    });
  };

  const selectedList = listId ? lists.find((l) => l.id === listId) ?? null : null;
  const canSubmit = title.trim().length > 0;

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-task-sheet-title"
          className="absolute inset-0 z-40 flex flex-col justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040E10]/70 backdrop-blur-[4px]"
          />

          {/* Bottom Sheet Panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="vela-glass-sheet relative z-10 flex max-h-[94%] w-full flex-col overflow-hidden rounded-t-[30px]"
          >
            {/* Drag Handle */}
            <div className="flex shrink-0 justify-center pt-2.5 pb-1">
              <div className="h-1 w-10 rounded-full bg-[#F4F1EA]/20" aria-hidden="true" />
            </div>

            {/* Sticky Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-5 pb-2.5 pt-0.5">
              <h2
                id="add-task-sheet-title"
                className="text-[1.12rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]"
              >
                New Task
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close new task sheet"
                className="vela-circle-btn flex h-[36px] w-[36px] items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA]/70"
              >
                <X className="h-4 w-4 stroke-[2.2]" />
              </button>
            </div>

            {/* Compact Form Content (fits one screen; scrolls gracefully if many subtasks added) */}
            <form
              id="add-task-form"
              onSubmit={handleCreate}
              className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-3.5"
            >
              {/* 1. Task Name */}
              <div>
                <label
                  htmlFor="task-name-input"
                  className="mb-1 block text-[0.76rem] font-medium text-[#A8A39A]"
                >
                  Task Name <span className="text-[#FB7185]">*</span>
                </label>
                <input
                  ref={titleInputRef}
                  id="task-name-input"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task name"
                  className="vela-glass-input h-[42px] w-full rounded-[15px] px-3.5 text-[0.92rem] font-medium placeholder:font-normal placeholder:text-[#7F8B8A] transition-all"
                />
              </div>

              {/* 2. Description */}
              <div>
                <label
                  htmlFor="task-description-input"
                  className="mb-1 block text-[0.76rem] font-medium text-[#A8A39A]"
                >
                  Description
                </label>
                <textarea
                  id="task-description-input"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add description"
                  className="vela-glass-input w-full resize-none rounded-[15px] px-3.5 py-2 text-[0.88rem] leading-snug placeholder:text-[#7F8B8A] transition-all"
                />
              </div>

              {/* 3. Subtasks */}
              <div>
                <span className="mb-1 block text-[0.76rem] font-medium text-[#A8A39A]">
                  Subtasks
                </span>

                {subtasks.length > 0 ? (
                  <div className="mb-2 space-y-1.5">
                    {subtasks.map((sub, index) => (
                      <div
                        key={sub.id}
                        className="flex items-center gap-2 rounded-[14px] border border-white/[0.06] bg-[#141E21]/85 pl-3 pr-1 py-0.5"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8A39A]"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          aria-label={`Edit subtask ${index + 1}`}
                          value={sub.title}
                          onChange={(e) => handleUpdateSubtask(sub.id, e.target.value)}
                          className="h-[34px] min-w-0 flex-1 bg-transparent text-[0.87rem] text-[#F4F1EA] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteSubtask(sub.id)}
                          aria-label={`Remove subtask "${sub.title}"`}
                          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#918C83] transition-all hover:bg-white/10 hover:text-[#FDA4AF] active:scale-[0.98]"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.9]" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label="New subtask"
                    value={subtaskDraft}
                    onChange={(e) => setSubtaskDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    placeholder="Add a subtask"
                    className="vela-glass-input h-[40px] min-w-0 flex-1 rounded-full px-3.5 text-[0.87rem] placeholder:text-[#7F8B8A] transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    disabled={!subtaskDraft.trim()}
                    aria-label="Add subtask"
                    className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#F4F1EA] text-[#062326] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#F4F1EA]/30"
                  >
                    <Plus className="h-4.5 w-4.5 stroke-[2.2]" />
                  </button>
                </div>
              </div>

              {/* 4. Reminder & 5. Add to List grouped in dark luxury capsule card */}
              <div className="overflow-hidden rounded-[20px] border border-white/[0.06] bg-[#141E21]/92 divide-y divide-white/[0.06]">
                {/* Reminder Row */}
                <div className={`flex items-center justify-between ${reminder ? 'pr-2' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setReminderModalOpen(true)}
                    className="flex min-h-[46px] min-w-0 flex-1 items-center justify-between gap-2.5 px-3.5 text-left transition-all hover:bg-white/[0.05] active:scale-[0.98]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05]">
                        <Bell
                          className={`h-[14px] w-[14px] stroke-[1.9] ${
                            reminder ? 'text-[#F4F1EA]' : 'text-[#A8A39A]'
                          }`}
                        />
                      </span>
                      <span
                        className={`min-w-0 truncate text-[0.87rem] font-medium ${
                          reminder ? 'text-[#F4F1EA]' : 'text-[#C2BEB5]'
                        }`}
                      >
                        {reminder ? formatReminderDisplay(reminder) : 'Reminder'}
                      </span>
                    </span>
                    {!reminder ? (
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#918C83]" />
                    ) : null}
                  </button>

                  {reminder ? (
                    <button
                      type="button"
                      onClick={() => setReminder(null)}
                      aria-label="Clear reminder"
                      className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full text-[#A8A39A] transition-all hover:bg-white/10 hover:text-[#F4F1EA] active:scale-[0.98]"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2]" />
                    </button>
                  ) : null}
                </div>

                {/* Add to List Row */}
                <button
                  type="button"
                  onClick={() => setListModalOpen(true)}
                  className="flex min-h-[46px] w-full items-center justify-between gap-2.5 px-3.5 text-left transition-all hover:bg-white/[0.05] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05]">
                      <Folder
                        className={`h-[14px] w-[14px] stroke-[1.9] ${
                          selectedList ? 'text-[#F4F1EA]' : 'text-[#A8A39A]'
                        }`}
                      />
                    </span>
                    <span
                      className={`min-w-0 truncate text-[0.87rem] font-medium ${
                        selectedList ? 'text-[#F4F1EA]' : 'text-[#C2BEB5]'
                      }`}
                    >
                      {selectedList ? selectedList.name : 'Add to List'}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#918C83]" />
                </button>
              </div>

              {/* 6. Priority Segmented Pill Selector */}
              <div>
                <span className="mb-1.5 block text-[0.76rem] font-medium text-[#A8A39A]">
                  Priority
                </span>
                <div
                  role="group"
                  aria-label="Task priority"
                  className="grid grid-cols-3 gap-2"
                >
                  {PRIORITY_OPTIONS.map((option) => {
                    const isSelected = priority === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setPriority(isSelected ? null : option.value)
                        }
                        className={`flex h-[40px] items-center justify-center gap-1.5 rounded-full border text-[0.84rem] font-semibold transition-all active:scale-[0.98] ${
                          isSelected
                            ? option.activeClass
                            : 'border-white/[0.08] bg-[#141E21]/90 text-[#C2BEB5] hover:bg-white/[0.08]'
                        }`}
                      >
                        <Flag
                          className={`h-3.5 w-3.5 stroke-[2.1] ${
                            isSelected ? option.iconClass : 'text-[#918C83]'
                          }`}
                        />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>

            {/* Sticky Bottom Actions */}
            <div className="flex shrink-0 items-center gap-2.5 border-t border-white/[0.06] bg-[#081214]/95 px-5 py-3 backdrop-blur-md">
              <button
                type="button"
                onClick={onClose}
                className="flex h-[44px] flex-1 items-center justify-center rounded-full border border-white/[0.1] bg-[#141E21] px-4 text-[0.88rem] font-semibold text-[#F4F1EA] transition-all hover:bg-[#1B282C] active:scale-[0.98]"
              >
                Discard
              </button>
              <button
                type="submit"
                form="add-task-form"
                disabled={!canSubmit}
                className="flex h-[44px] flex-[1.5] items-center justify-center rounded-full bg-[#F4F1EA] px-5 text-[0.88rem] font-semibold text-[#062326] shadow-[0_10px_24px_-6px_rgba(2,14,16,0.55)] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#F4F1EA]/35 disabled:shadow-none"
              >
                Create Task
              </button>
            </div>
          </motion.div>

          {/* Nested Popups */}
          <ReminderModal
            open={reminderModalOpen}
            initialReminder={reminder}
            onSave={(nextReminder) => {
              setReminder(nextReminder);
              setReminderModalOpen(false);
            }}
            onRemove={() => {
              setReminder(null);
              setReminderModalOpen(false);
            }}
            onCancel={() => setReminderModalOpen(false)}
          />

          <ListSelectorModal
            open={listModalOpen}
            lists={lists}
            selectedListId={listId}
            onSelect={(nextId) => setListId(nextId)}
            onRequestCreateList={onRequestCreateList}
            onClose={() => setListModalOpen(false)}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
