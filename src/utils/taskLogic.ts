import type { NewTaskInput, Priority, Reminder, SortOption, Task, TaskList } from '../types';

const PRIORITY_RANK: Record<Exclude<Priority, null>, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatTime12Hour(time24: string): string {
  const [hoursStr = '0', minutesStr = '00'] = time24.split(':');
  const rawHours = Number.parseInt(hoursStr, 10);
  const minutes = Number.parseInt(minutesStr, 10);
  if (Number.isNaN(rawHours) || Number.isNaN(minutes)) {
    return time24;
  }
  const period = rawHours >= 12 ? 'PM' : 'AM';
  const hours12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function parseLocalDateISO(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map((n) => Number.parseInt(n, 10));
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatCreatedDate(isoString: string, now: Date = new Date()): string {
  const created = new Date(isoString);
  if (Number.isNaN(created.getTime())) {
    return 'Created recently';
  }
  if (isSameCalendarDay(created, now)) {
    return 'Created today';
  }
  const yesterday = addDays(now, -1);
  if (isSameCalendarDay(created, yesterday)) {
    return 'Created yesterday';
  }
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `Created ${formatter.format(created)}`;
}

export function formatReminderDisplay(reminder: Reminder, now: Date = new Date()): string {
  const reminderDate = parseLocalDateISO(reminder.date);
  const timeFormatted = formatTime12Hour(reminder.time);

  let dayLabel: string;
  if (isSameCalendarDay(reminderDate, now)) {
    dayLabel = 'Today';
  } else if (isSameCalendarDay(reminderDate, addDays(now, 1))) {
    dayLabel = 'Tomorrow';
  } else if (isSameCalendarDay(reminderDate, addDays(now, -1))) {
    dayLabel = 'Yesterday';
  } else {
    dayLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(reminderDate);
  }

  return reminder.repeatEveryday
    ? `${dayLabel}, ${timeFormatted} · Daily`
    : `${dayLabel}, ${timeFormatted}`;
}

export function formatCardReminderTime(reminder: Reminder, now: Date = new Date()): string {
  const reminderDate = parseLocalDateISO(reminder.date);
  const timeFormatted = formatTime12Hour(reminder.time);

  if (isSameCalendarDay(reminderDate, now)) {
    return timeFormatted;
  }
  if (isSameCalendarDay(reminderDate, addDays(now, 1))) {
    return `Tomorrow, ${timeFormatted}`;
  }
  if (isSameCalendarDay(reminderDate, addDays(now, -1))) {
    return `Yesterday, ${timeFormatted}`;
  }
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(reminderDate);
  return `${dateLabel}, ${timeFormatted}`;
}

export function partitionActiveAndCompleted(tasks: Task[]): {
  active: Task[];
  completed: Task[];
} {
  const active: Task[] = [];
  const completed: Task[] = [];
  for (const task of tasks) {
    if (task.completed) {
      completed.push(task);
    } else {
      active.push(task);
    }
  }
  return { active, completed };
}

export function getReminderTimestamp(reminder: Reminder): number {
  const [y, m, d] = reminder.date.split('-').map((n) => Number.parseInt(n, 10));
  const [hh, mm] = reminder.time.split(':').map((n) => Number.parseInt(n, 10));
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0).getTime();
}

export function sortTasks(tasks: Task[], sortBy: SortOption): Task[] {
  const copy = [...tasks];

  if (sortBy === 'alphabetical') {
    return copy.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
  }

  if (sortBy === 'priority') {
    return copy.sort((a, b) => {
      const rankA = a.priority ? PRIORITY_RANK[a.priority] : 3;
      const rankB = b.priority ? PRIORITY_RANK[b.priority] : 3;
      if (rankA !== rankB) return rankA - rankB;
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
    });
  }

  if (sortBy === 'reminders') {
    return copy.sort((a, b) => {
      const hasA = a.reminder !== null;
      const hasB = b.reminder !== null;
      if (hasA && hasB) {
        const timeDiff = getReminderTimestamp(a.reminder!) - getReminderTimestamp(b.reminder!);
        if (timeDiff !== 0) return timeDiff;
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      }
      if (hasA && !hasB) return -1;
      if (!hasA && hasB) return 1;
      // Tasks without reminders appear after reminder tasks and arranged alphabetically
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
    });
  }

  // Default view: uncategorized tasks first, then categorized tasks
  return copy.sort((a, b) => {
    const aUncategorized = a.listId === null ? 0 : 1;
    const bUncategorized = b.listId === null ? 0 : 1;
    if (aUncategorized !== bUncategorized) {
      return aUncategorized - bUncategorized;
    }
    return 0;
  });
}

export function filterTasksForView(
  tasks: Task[],
  selectedListId: string | null,
  sortBy: SortOption
): Task[] {
  const scoped =
    selectedListId === null
      ? tasks
      : tasks.filter((task) => task.listId === selectedListId);

  return sortTasks(scoped, sortBy);
}

export function searchTasks(tasks: Task[], lists: TaskList[], query: string): Task[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const listMap = new Map(lists.map((l) => [l.id, l.name.toLowerCase()]));

  return tasks.filter((task) => {
    if (task.title.toLowerCase().includes(normalized)) return true;
    if (task.description.toLowerCase().includes(normalized)) return true;
    if (task.listId && (listMap.get(task.listId) ?? '').includes(normalized)) return true;
    if (task.subtasks.some((st) => st.title.toLowerCase().includes(normalized))) return true;
    return false;
  });
}

export function validateListName(
  name: string,
  existingLists: TaskList[]
): { valid: boolean; trimmed: string; error?: string } {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, trimmed, error: 'Please enter a list name.' };
  }
  const duplicate = existingLists.some(
    (list) => list.name.trim().toLowerCase() === trimmed.toLowerCase()
  );
  if (duplicate) {
    return { valid: false, trimmed, error: 'A list with this name already exists.' };
  }
  return { valid: true, trimmed };
}

export function createTaskRecord(input: NewTaskInput, now: Date = new Date()): Task {
  const title = input.title.trim();
  if (!title) {
    throw new Error('Task name is required.');
  }

  return {
    id: createId('task'),
    title,
    description: (input.description ?? '').trim(),
    createdAt: now.toISOString(),
    completed: false,
    priority: input.priority ?? null,
    reminder: input.reminder ?? null,
    listId: input.listId ?? null,
    subtasks: (input.subtasks ?? [])
      .map((sub) => ({
        id: sub.id || createId('sub'),
        title: sub.title.trim(),
        completed: Boolean(sub.completed),
      }))
      .filter((sub) => sub.title.length > 0),
  };
}

export function deleteCompletedTaskRecords(tasks: Task[]): {
  remaining: Task[];
  removedCount: number;
} {
  const remaining = tasks.filter((task) => !task.completed);
  return {
    remaining,
    removedCount: tasks.length - remaining.length,
  };
}

export function createSeedData(now: Date = new Date()): {
  lists: TaskList[];
  tasks: Task[];
} {
  const todayISO = formatLocalDateISO(now);
  const tomorrowISO = formatLocalDateISO(addDays(now, 1));
  const createdISO = now.toISOString();

  const lists: TaskList[] = [
    { id: 'list-work', name: 'Work', createdAt: createdISO },
    { id: 'list-personal', name: 'Personal', createdAt: createdISO },
    { id: 'list-shopping', name: 'Shopping', createdAt: createdISO },
  ];

  const tasks: Task[] = [
    {
      id: 'task-groceries',
      title: 'Buy groceries',
      description: 'Pick up fresh greens, sourdough bread, oat milk, and olive oil on the way home.',
      createdAt: createdISO,
      completed: false,
      priority: 'high',
      reminder: {
        date: todayISO,
        time: '18:00',
        repeatEveryday: false,
      },
      listId: null,
      subtasks: [
        { id: 'sub-1', title: 'Fresh produce and greens', completed: true },
        { id: 'sub-2', title: 'Sourdough loaf from bakery', completed: false },
        { id: 'sub-3', title: 'Oat milk and coffee beans', completed: false },
      ],
    },
    {
      id: 'task-presentation',
      title: 'Finish product presentation',
      description: 'Finalize the roadmap slides and add customer feedback quotes before the afternoon review.',
      createdAt: createdISO,
      completed: false,
      priority: 'medium',
      reminder: null,
      listId: 'list-work',
      subtasks: [
        { id: 'sub-4', title: 'Refine executive summary', completed: true },
        { id: 'sub-5', title: 'Update retention figures', completed: false },
      ],
    },
    {
      id: 'task-plumber',
      title: 'Call plumber',
      description: 'Check availability to inspect the kitchen sink faucet this week.',
      createdAt: createdISO,
      completed: false,
      priority: 'low',
      reminder: null,
      listId: null,
      subtasks: [],
    },
    {
      id: 'task-dentist',
      title: 'Book dentist appointment',
      description: 'Schedule routine six-month checkup with Dr. Morales.',
      createdAt: createdISO,
      completed: false,
      priority: null,
      reminder: {
        date: tomorrowISO,
        time: '10:00',
        repeatEveryday: false,
      },
      listId: null,
      subtasks: [],
    },
  ];

  return { lists, tasks };
}

export function isReminderDueNow(reminder: Reminder, now: Date = new Date()): boolean {
  const target = getReminderTimestamp(reminder);
  const diff = now.getTime() - target;
  // Due within the current 60-second window
  return diff >= 0 && diff < 60_000;
}
