export type Priority = 'high' | 'medium' | 'low' | null;

export type FontSize = 'small' | 'medium' | 'large';

export type SortOption = 'default' | 'alphabetical' | 'priority' | 'reminders';

export type ActiveTab = 'home' | 'profile';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Reminder {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm (24-hour) */
  time: string;
  repeatEveryday: boolean;
}

export interface TaskList {
  id: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  completed: boolean;
  priority: Priority;
  reminder: Reminder | null;
  listId: string | null;
  subtasks: Subtask[];
}

export interface NewTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  reminder?: Reminder | null;
  listId?: string | null;
  subtasks?: Array<{ id?: string; title: string; completed?: boolean }>;
}

export interface ToastMessage {
  id: string;
  text: string;
}

export interface PersistedAppState {
  version: number;
  hasCompletedOnboarding: boolean;
  notificationsEnabled: boolean;
  fontSize: FontSize;
  sortBy: SortOption;
  lists: TaskList[];
  tasks: Task[];
}
