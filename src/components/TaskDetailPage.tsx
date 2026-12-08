import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Folder,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Priority, Reminder, Task, TaskList } from '../types';
import { createId, formatCreatedDate, formatReminderDisplay } from '../utils/taskLogic';
import { ListSelectorModal } from './ListSelectorModal';
import { ReminderModal } from './ReminderModal';

interface TaskDetailPageProps {
  task: Task;
  lists: TaskList[];
  newlyCreatedListId?: string | null;
  onClearNewlyCreatedListId?: () => void;
  onBack: () => void;
  onUpdateTask: (taskId: string, updater: (task: Task) => Task) => void;
  onRequestDeleteTask: (taskId: string) => void;
  onRequestCreateList: () => void;
  onShowToast: (message: string) => void;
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

export function TaskDetailPage({
  task,
  lists,
  newlyCreatedListId,
  onClearNewlyCreatedListId,
  onBack,
  onUpdateTask,
  onRequestDeleteTask,
  onRequestCreateList,
  onShowToast,
}: TaskDetailPageProps) {
  const [titleDraft, setTitleDraft] = useState(task.title);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);

  useEffect(() => {
    setTitleDraft(task.title);
  }, [task.id, task.title]);

  useEffect(() => {
    if (newlyCreatedListId) {
      onUpdateTask(task.id, (prev) => ({ ...prev, listId: newlyCreatedListId }));
      onClearNewlyCreatedListId?.();
    }
  }, [newlyCreatedListId, task.id, onUpdateTask, onClearNewlyCreatedListId]);

  const currentList = task.listId
    ? lists.find((l) => l.id === task.listId) ?? null
    : null;

  const completedSubtasksCount = task.subtasks.filter((s) => s.completed).length;

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleDraft(task.title);
      return;
    }
    if (trimmed !== task.title) {
      onUpdateTask(task.id, (prev) => ({ ...prev, title: trimmed }));
    }
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    onUpdateTask(task.id, (prev) => ({
      ...prev,
      subtasks: [
        ...prev.subtasks,
        { id: createId('sub'), title: trimmed, completed: false },
      ],
    }));
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (subtaskId: string) => {
    onUpdateTask(task.id, (prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s) =>
        s.id === subtaskId ? { ...s, completed: !s.completed } : s
      ),
    }));
  };

  const handleEditSubtask = (subtaskId: string, value: string) => {
    onUpdateTask(task.id, (prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s) =>
        s.id === subtaskId ? { ...s, title: value } : s
      ),
    }));
  };

  const handleSubtaskBlur = (subtaskId: string, value: string) => {
    if (!value.trim()) {
      onUpdateTask(task.id, (prev) => ({
        ...prev,
        subtasks: prev.subtasks.filter((s) => s.id !== subtaskId),
      }));
    }
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    onUpdateTask(task.id, (prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((s) => s.id !== subtaskId),
    }));
  };

  const handleSaveReminder = (nextReminder: Reminder) => {
    onUpdateTask(task.id, (prev) => ({ ...prev, reminder: nextReminder }));
    setReminderModalOpen(false);
    onShowToast('Reminder updated');
  };

  const handleRemoveReminder = () => {
    onUpdateTask(task.id, (prev) => ({ ...prev, reminder: null }));
    setReminderModalOpen(false);
    onShowToast('Reminder removed');
  };

  const handleToggleComplete = () => {
    const nextState = !task.completed;
    onUpdateTask(task.id, (prev) => ({ ...prev, completed: nextState }));
    onShowToast(nextState ? 'Task marked as done' : 'Task marked as active');
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="vela-app-canvas absolute inset-0 z-30 flex flex-col"
    >
      {/* Top App Bar with circular glass icon buttons */}
      <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.06] px-4 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to tasks"
          className="vela-circle-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA]/70"
        >
          <ChevronLeft className="h-5 w-5 stroke-[2]" />
        </button>

        <h1 className="min-w-0 flex-1 truncate px-3 text-center text-[1rem] font-semibold tracking-[-0.015em] text-[#F4F1EA]">
          {task.title}
        </h1>

        <button
          type="button"
          onClick={() => onRequestDeleteTask(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="vela-circle-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-[#FDA4AF] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FB7185]"
        >
          <Trash2 className="h-[18px] w-[18px] stroke-[1.9]" />
        </button>
      </header>

      {/* Spacious Scrollable Detail Content */}
      <main className="no-scrollbar flex-1 overflow-y-auto px-5 py-6">
        {/* 1. Task Name */}
        <div>
          <label htmlFor="detail-task-name" className="sr-only">
            Task Name
          </label>
          <input
            id="detail-task-name"
            type="text"
            value={titleDraft}
            onChange={(e) => {
              setTitleDraft(e.target.value);
              if (e.target.value.trim()) {
                onUpdateTask(task.id, (prev) => ({
                  ...prev,
                  title: e.target.value,
                }));
              }
            }}
            onBlur={commitTitle}
            className={`w-full rounded-2xl bg-transparent px-1 py-1 text-[1.4rem] font-semibold leading-snug tracking-[-0.025em] transition-colors focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#F4F1EA]/20 ${
              task.completed ? 'text-[#F4F1EA]/55' : 'text-[#F4F1EA]'
            }`}
          />
          <p className="mt-1 px-1 text-[0.8rem] text-[#A8A39A]">
            {formatCreatedDate(task.createdAt)}
            {task.completed ? ' · Completed' : ''}
          </p>
        </div>

        {/* 2. List Assignment */}
        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <span className="mb-2 block text-[0.8rem] font-medium text-[#A8A39A]">
            List
          </span>
          <div
            className={`vela-glass-card flex items-center justify-between gap-2 rounded-full ${
              currentList ? 'pr-2' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => setListModalOpen(true)}
              className="flex min-h-[50px] min-w-0 flex-1 items-center justify-between gap-3 rounded-full px-4 text-left transition-all hover:bg-white/[0.05] active:scale-[0.98]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05]">
                  <Folder
                    className={`h-[16px] w-[16px] stroke-[1.9] ${
                      currentList ? 'text-[#F4F1EA]' : 'text-[#A8A39A]'
                    }`}
                  />
                </span>
                <span
                  className={`truncate text-[0.91rem] font-medium ${
                    currentList ? 'text-[#F4F1EA]' : 'text-[#C2BEB5]'
                  }`}
                >
                  {currentList ? currentList.name : 'Add to List'}
                </span>
              </span>
              {!currentList ? (
                <ChevronRight className="h-4 w-4 shrink-0 text-[#918C83]" />
              ) : null}
            </button>

            {currentList ? (
              <button
                type="button"
                onClick={() => {
                  onUpdateTask(task.id, (prev) => ({ ...prev, listId: null }));
                  onShowToast('Removed from list');
                }}
                aria-label="Remove from list"
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#A8A39A] transition-all hover:bg-white/10 hover:text-[#F4F1EA] active:scale-[0.98]"
              >
                <X className="h-4 w-4 stroke-[2]" />
              </button>
            ) : null}
          </div>
        </div>

        {/* 3. Description (plain text only) */}
        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="detail-task-description"
              className="text-[0.8rem] font-medium text-[#A8A39A]"
            >
              Description
            </label>
            {task.description ? (
              <button
                type="button"
                onClick={() =>
                  onUpdateTask(task.id, (prev) => ({ ...prev, description: '' }))
                }
                className="text-[0.78rem] font-medium text-[#A8A39A] transition-colors hover:text-[#FDA4AF]"
              >
                Remove
              </button>
            ) : null}
          </div>
          <textarea
            id="detail-task-description"
            rows={3}
            value={task.description}
            onChange={(e) =>
              onUpdateTask(task.id, (prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
            placeholder="Add plain-text notes or details..."
            className="vela-glass-input w-full resize-none rounded-[22px] px-4 py-3 text-[0.91rem] leading-relaxed placeholder:text-[#7F8B8A] transition-all"
          />
        </div>

        {/* 4. Subtasks Section */}
        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[0.8rem] font-medium text-[#A8A39A]">
              Subtasks
            </span>
            {task.subtasks.length > 0 ? (
              <span className="text-[0.78rem] font-medium text-[#A8A39A] tabular-nums">
                {completedSubtasksCount} of {task.subtasks.length}
              </span>
            ) : null}
          </div>

          {task.subtasks.length > 0 ? (
            <div className="vela-glass-card mb-3 divide-y divide-white/[0.06] rounded-[24px]">
              {task.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex min-h-[50px] items-center gap-1.5 pl-1.5 pr-1.5"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={sub.completed}
                    aria-label={
                      sub.completed
                        ? `Uncheck subtask "${sub.title}"`
                        : `Complete subtask "${sub.title}"`
                    }
                    onClick={() => handleToggleSubtask(sub.id)}
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full active:scale-90"
                  >
                    <span
                      className={`flex h-[20px] w-[20px] items-center justify-center rounded-full border-2 transition-colors ${
                        sub.completed
                          ? 'border-[#F4F1EA] bg-[#F4F1EA] text-[#062326]'
                          : 'border-[#F4F1EA]/30 bg-white/[0.04]'
                      }`}
                    >
                      {sub.completed ? (
                        <Check className="h-3 w-3 stroke-[2.8]" />
                      ) : null}
                    </span>
                  </button>

                  <input
                    type="text"
                    aria-label={`Subtask "${sub.title}"`}
                    value={sub.title}
                    onChange={(e) => handleEditSubtask(sub.id, e.target.value)}
                    onBlur={(e) => handleSubtaskBlur(sub.id, e.target.value)}
                    className={`h-[40px] min-w-0 flex-1 bg-transparent text-[0.9rem] focus:outline-none ${
                      sub.completed ? 'text-[#F4F1EA]/50' : 'text-[#F4F1EA]'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => handleDeleteSubtask(sub.id)}
                    aria-label={`Delete subtask "${sub.title}"`}
                    className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-[#918C83] transition-all hover:bg-white/10 hover:text-[#FDA4AF] active:scale-[0.98]"
                  >
                    <Trash2 className="h-4 w-4 stroke-[1.85]" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {/* Add new subtask inline */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Add new subtask"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add a subtask"
              className="vela-glass-input h-[44px] min-w-0 flex-1 rounded-full px-4 text-[0.89rem] placeholder:text-[#7F8B8A] transition-all"
            />
            <button
              type="button"
              onClick={handleAddSubtask}
              disabled={!newSubtaskTitle.trim()}
              aria-label="Add subtask"
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#F4F1EA] text-[#062326] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#F4F1EA]/30"
            >
              <Plus className="h-5 w-5 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* 5. Reminder */}
        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <span className="mb-2 block text-[0.8rem] font-medium text-[#A8A39A]">
            Reminder
          </span>
          <div
            className={`vela-glass-card flex items-center justify-between gap-2 rounded-full ${
              task.reminder ? 'pr-2' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => setReminderModalOpen(true)}
              className="flex min-h-[50px] min-w-0 flex-1 items-center justify-between gap-3 rounded-full px-4 text-left transition-all hover:bg-white/[0.05] active:scale-[0.98]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05]">
                  <Bell
                    className={`h-[16px] w-[16px] stroke-[1.9] ${
                      task.reminder ? 'text-[#F4F1EA]' : 'text-[#A8A39A]'
                    }`}
                  />
                </span>
                <span
                  className={`truncate text-[0.91rem] font-medium ${
                    task.reminder ? 'text-[#F4F1EA]' : 'text-[#C2BEB5]'
                  }`}
                >
                  {task.reminder ? formatReminderDisplay(task.reminder) : 'Add reminder'}
                </span>
              </span>
              {!task.reminder ? (
                <ChevronRight className="h-4 w-4 shrink-0 text-[#918C83]" />
              ) : null}
            </button>

            {task.reminder ? (
              <button
                type="button"
                onClick={handleRemoveReminder}
                aria-label="Remove reminder"
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#A8A39A] transition-all hover:bg-white/10 hover:text-[#F4F1EA] active:scale-[0.98]"
              >
                <X className="h-4 w-4 stroke-[2]" />
              </button>
            ) : null}
          </div>
        </div>

        {/* 6. Priority */}
        <div className="mt-6 border-t border-white/[0.06] pt-5 pb-4">
          <span className="mb-2.5 block text-[0.8rem] font-medium text-[#A8A39A]">
            Priority
          </span>
          <div role="group" aria-label="Task priority" className="grid grid-cols-3 gap-2">
            {PRIORITY_OPTIONS.map((option) => {
              const isSelected = task.priority === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    onUpdateTask(task.id, (prev) => ({
                      ...prev,
                      priority: isSelected ? null : option.value,
                    }))
                  }
                  className={`flex h-[44px] items-center justify-center gap-1.5 rounded-full border text-[0.86rem] font-semibold transition-all active:scale-[0.98] ${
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
      </main>

      {/* Sticky Footer */}
      <footer className="flex shrink-0 flex-col gap-2 border-t border-white/[0.06] bg-[#071012]/92 px-5 py-4 backdrop-blur-md">
        <button
          type="button"
          onClick={handleToggleComplete}
          className={`flex h-[50px] w-full items-center justify-center gap-2 rounded-full px-5 text-[0.92rem] font-semibold transition-all active:scale-[0.98] ${
            task.completed
              ? 'border border-white/[0.12] bg-[#141E21] text-[#F4F1EA] hover:bg-[#1B282C]'
              : 'bg-[#F4F1EA] text-[#062326] shadow-[0_12px_28px_-8px_rgba(2,14,16,0.55)] hover:bg-[#EAE5DB]'
          }`}
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
          <span>
            {task.completed ? 'Mark Task as Active' : 'Mark Entire Task as Done'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onRequestDeleteTask(task.id)}
          className="flex h-[42px] w-full items-center justify-center rounded-full text-[0.88rem] font-semibold text-[#FDA4AF] transition-all hover:bg-white/[0.06] active:scale-[0.98]"
        >
          Delete Task
        </button>
      </footer>

      {/* Popups */}
      <ReminderModal
        open={reminderModalOpen}
        initialReminder={task.reminder}
        onSave={handleSaveReminder}
        onRemove={handleRemoveReminder}
        onCancel={() => setReminderModalOpen(false)}
      />

      <ListSelectorModal
        open={listModalOpen}
        lists={lists}
        selectedListId={task.listId}
        onSelect={(nextId) => {
          onUpdateTask(task.id, (prev) => ({ ...prev, listId: nextId }));
          onShowToast(nextId ? 'Task moved to list' : 'Removed from list');
        }}
        onRequestCreateList={onRequestCreateList}
        onClose={() => setListModalOpen(false)}
      />
    </motion.div>
  );
}
