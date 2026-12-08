import { motion } from 'motion/react';
import { Bell, Check, Flag } from 'lucide-react';
import type { Priority, Task } from '../types';
import {
  formatCardReminderTime,
  formatCreatedDate,
  formatReminderDisplay,
} from '../utils/taskLogic';

interface TaskCardProps {
  task: Task;
  listName?: string | null;
  showListName?: boolean;
  onSelect: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
}

const PRIORITY_STYLES: Record<
  Exclude<Priority, null>,
  { iconClass: string; label: string }
> = {
  high: {
    iconClass: 'text-[#FB7185] fill-[#FB7185]/20',
    label: 'High priority',
  },
  medium: {
    iconClass: 'text-[#FBBF24] fill-[#FBBF24]/20',
    label: 'Medium priority',
  },
  low: {
    iconClass: 'text-[#7DD3FC] fill-[#7DD3FC]/15',
    label: 'Low priority',
  },
};

export function TaskCard({
  task,
  listName,
  showListName = false,
  onSelect,
  onToggleComplete,
}: TaskCardProps) {
  const createdLabel = formatCreatedDate(task.createdAt);
  const priorityMeta = task.priority ? PRIORITY_STYLES[task.priority] : null;
  const reminderFullLabel = task.reminder ? formatReminderDisplay(task.reminder) : null;
  const reminderSubtitleTime = task.reminder
    ? formatCardReminderTime(task.reminder)
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: task.completed ? 0.55 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      data-testid={`task-card-${task.id}`}
      data-completed={task.completed ? 'true' : 'false'}
      className={`group flex min-h-[72px] items-center justify-between gap-2 rounded-[22px] pl-4 pr-2.5 py-2.5 transition-transform duration-150 active:scale-[0.98] ${
        task.completed
          ? 'vela-glass-card-muted'
          : 'vela-glass-card hover:border-white/[0.11]'
      }`}
    >
      {/* Left clickable region: opens Task Detail Page */}
      <button
        type="button"
        onClick={() => onSelect(task.id)}
        className="flex min-h-[46px] min-w-0 flex-1 flex-col items-start justify-center rounded-xl py-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
      >
        <span className="w-full truncate text-[0.95rem] font-semibold leading-snug tracking-[-0.01em] text-[#F4F1EA]">
          {task.title}
        </span>

        <span className="mt-1 flex w-full items-center gap-1.5 truncate text-[0.76rem] font-normal text-[#A8A39A]">
          <span>{createdLabel}</span>
          {reminderSubtitleTime ? (
            <>
              <span aria-hidden="true" className="text-[#F4F1EA]/30">
                •
              </span>
              <span className="tabular-nums text-[#BDB7AC]">{reminderSubtitleTime}</span>
            </>
          ) : null}
          {showListName && listName ? (
            <>
              <span aria-hidden="true" className="text-[#F4F1EA]/30">
                •
              </span>
              <span className="truncate font-medium text-[#D6D1C6]">{listName}</span>
            </>
          ) : null}
        </span>
      </button>

      {/* Right indicators + circular checkbox */}
      <div className="flex shrink-0 items-center gap-1">
        {task.reminder ? (
          <span
            title={`Reminder: ${reminderFullLabel}`}
            aria-label={`Reminder set for ${reminderFullLabel}`}
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              task.completed
                ? 'text-[#F4F1EA]/45'
                : 'bg-[#F4F1EA]/[0.06] text-[#D8D3C8]'
            }`}
          >
            <Bell className="h-[15px] w-[15px] stroke-[1.85]" />
          </span>
        ) : null}

        {priorityMeta ? (
          <span
            title={priorityMeta.label}
            aria-label={priorityMeta.label}
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              task.completed
                ? 'text-[#F4F1EA]/45'
                : `bg-[#F4F1EA]/[0.06] ${priorityMeta.iconClass}`
            }`}
          >
            <Flag className="h-[15px] w-[15px] stroke-[2]" />
          </span>
        ) : null}

        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as incomplete`
              : `Mark "${task.title}" as complete`
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(task.id);
          }}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA]/60"
        >
          <span
            className={`flex h-[24px] w-[24px] items-center justify-center rounded-full border-2 transition-all duration-150 ${
              task.completed
                ? 'border-[#F4F1EA] bg-[#F4F1EA] text-[#062326]'
                : task.priority === 'high'
                  ? 'border-[#FB7185]/75 bg-white/[0.04] group-hover:border-[#FB7185]'
                  : 'border-[#F4F1EA]/30 bg-white/[0.04] group-hover:border-[#F4F1EA]/60'
            }`}
          >
            {task.completed ? <Check className="h-3.5 w-3.5 stroke-[2.8]" /> : null}
          </span>
        </button>
      </div>
    </motion.div>
  );
}
