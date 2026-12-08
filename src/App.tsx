/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import type {
  ActiveTab,
  FontSize,
  NewTaskInput,
  PersistedAppState,
  SortOption,
  Task,
  ToastMessage,
} from './types';
import { clearAppState, getInitialAppState, saveAppState } from './utils/storage';
import {
  createId,
  createSeedData,
  createTaskRecord,
  deleteCompletedTaskRecords,
  isReminderDueNow,
} from './utils/taskLogic';
import { AddTaskSheet } from './components/AddTaskSheet';
import { BottomNav } from './components/BottomNav';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CreateListModal } from './components/CreateListModal';
import { HomePage } from './components/HomePage';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileSettingsPage } from './components/ProfileSettingsPage';
import { SearchOverlay } from './components/SearchOverlay';
import { TaskDetailPage } from './components/TaskDetailPage';
import { Toast } from './components/Toast';

type CreateListOrigin = 'menu' | 'add-task' | 'task-detail';

function shouldSkipOnboardingFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [appState, setAppState] = useState<PersistedAppState>(() =>
    getInitialAppState(shouldSkipOnboardingFromUrl())
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);

  const [createListOpen, setCreateListOpen] = useState(false);
  const [createListOrigin, setCreateListOrigin] = useState<CreateListOrigin>('menu');
  const [newlyCreatedListForSheet, setNewlyCreatedListForSheet] = useState<string | null>(null);
  const [newlyCreatedListForDetail, setNewlyCreatedListForDetail] = useState<string | null>(null);

  const [confirmDeleteCompletedOpen, setConfirmDeleteCompletedOpen] = useState(false);
  const [pendingDeleteTaskId, setPendingDeleteTaskId] = useState<string | null>(null);
  const [confirmLogOutOpen, setConfirmLogOutOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: createId('toast'), text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  // Persist app state changes
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Apply accessible font size scale to root HTML
  useEffect(() => {
    document.documentElement.dataset.fontSize = appState.fontSize;
  }, [appState.fontSize]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Real-life reminder monitor (checks every 15s for due reminders)
  useEffect(() => {
    if (!appState.hasCompletedOnboarding) return;

    const checkReminders = () => {
      const now = new Date();
      const minuteStamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;

      for (const task of appState.tasks) {
        if (task.completed || !task.reminder) continue;
        if (!isReminderDueNow(task.reminder, now)) continue;

        const key = `${task.id}:${minuteStamp}`;
        if (firedRemindersRef.current.has(key)) continue;
        firedRemindersRef.current.add(key);

        showToast(`Reminder: ${task.title}`);
        if (
          appState.notificationsEnabled &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          window.Notification.permission === 'granted'
        ) {
          try {
            new window.Notification('Vela Reminder', {
              body: task.title,
            });
          } catch {
            // Browser environment may disallow direct Notification constructor
          }
        }
      }
    };

    checkReminders();
    const intervalId = window.setInterval(checkReminders, 15_000);
    return () => window.clearInterval(intervalId);
  }, [appState.hasCompletedOnboarding, appState.notificationsEnabled, appState.tasks, showToast]);

  const handleCompleteOnboarding = async (wantsNotifications: boolean) => {
    let granted = false;

    if (wantsNotifications) {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          if (window.Notification.permission === 'granted') {
            granted = true;
          } else if (window.Notification.permission !== 'denied') {
            const result = await window.Notification.requestPermission();
            granted = result === 'granted';
          }
        } catch {
          granted = true;
        }
      } else {
        granted = true;
      }
    }

    setAppState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      notificationsEnabled: wantsNotifications ? granted || true : false,
    }));

    if (wantsNotifications) {
      showToast('Notifications enabled for reminders');
    }
  };

  const handleSelectSort = (sortBy: SortOption) => {
    setAppState((prev) => ({ ...prev, sortBy }));
    const labels: Record<SortOption, string> = {
      default: 'Default order restored',
      alphabetical: 'Sorted alphabetically',
      priority: 'Sorted by priority',
      reminders: 'Sorted by reminders',
    };
    showToast(labels[sortBy]);
  };

  const handleCreateTask = (input: NewTaskInput) => {
    const newTask = createTaskRecord(input, new Date());
    setAppState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    setAddTaskOpen(false);
    setActiveTab('home');

    // If user is currently inside a different list than the newly created task, keep focus intuitive
    if (selectedListId !== null && newTask.listId !== selectedListId) {
      setSelectedListId(newTask.listId);
    }

    showToast('Task created');
  };

  const handleToggleTaskComplete = (taskId: string) => {
    let nextCompleted = false;
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        nextCompleted = !task.completed;
        return { ...task, completed: nextCompleted };
      }),
    }));
    showToast(nextCompleted ? 'Task completed' : 'Task marked active');
  };

  const handleUpdateTask = useCallback(
    (taskId: string, updater: (task: Task) => Task) => {
      setAppState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) => (task.id === taskId ? updater(task) : task)),
      }));
    },
    []
  );

  const handleConfirmDeleteTask = () => {
    if (!pendingDeleteTaskId) return;
    const idToDelete = pendingDeleteTaskId;
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== idToDelete),
    }));
    setPendingDeleteTaskId(null);
    if (selectedTaskId === idToDelete) {
      setSelectedTaskId(null);
    }
    showToast('Task deleted');
  };

  const handleRequestDeleteCompleted = () => {
    const completedCount = appState.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      showToast('No completed tasks to delete');
      return;
    }
    setConfirmDeleteCompletedOpen(true);
  };

  const handleConfirmDeleteCompleted = () => {
    const { remaining, removedCount } = deleteCompletedTaskRecords(appState.tasks);
    setAppState((prev) => ({
      ...prev,
      tasks: remaining,
    }));
    setConfirmDeleteCompletedOpen(false);
    if (selectedTaskId && !remaining.some((t) => t.id === selectedTaskId)) {
      setSelectedTaskId(null);
    }
    showToast(
      removedCount === 1
        ? 'Deleted 1 completed task'
        : `Deleted ${removedCount} completed tasks`
    );
  };

  const openCreateListModal = (origin: CreateListOrigin) => {
    setCreateListOrigin(origin);
    setCreateListOpen(true);
  };

  const handleCreateList = (name: string) => {
    const newList = {
      id: createId('list'),
      name,
      createdAt: new Date().toISOString(),
    };
    setAppState((prev) => ({
      ...prev,
      lists: [...prev.lists, newList],
    }));
    setCreateListOpen(false);

    if (createListOrigin === 'add-task') {
      setNewlyCreatedListForSheet(newList.id);
    } else if (createListOrigin === 'task-detail') {
      setNewlyCreatedListForDetail(newList.id);
    }

    showToast(`List "${name}" created`);
  };

  const handleChangeFontSize = (fontSize: FontSize) => {
    setAppState((prev) => ({ ...prev, fontSize }));
    showToast(`Font size set to ${fontSize}`);
  };

  const handleConfirmLogOut = () => {
    clearAppState();
    const freshSeed = createSeedData(new Date());
    setConfirmLogOutOpen(false);
    setSelectedTaskId(null);
    setSelectedListId(null);
    setSearchOpen(false);
    setAddTaskOpen(false);
    setActiveTab('home');
    setAppState({
      version: 1,
      hasCompletedOnboarding: false,
      notificationsEnabled: false,
      fontSize: 'medium',
      sortBy: 'default',
      lists: freshSeed.lists,
      tasks: freshSeed.tasks,
    });
  };

  const selectedTask = selectedTaskId
    ? appState.tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  const completedTasksCount = appState.tasks.filter((t) => t.completed).length;
  const pendingDeleteTask = pendingDeleteTaskId
    ? appState.tasks.find((t) => t.id === pendingDeleteTaskId) ?? null
    : null;

  return (
    <div className="vela-studio-bg m-0 flex min-h-[100dvh] w-full flex-col p-0 md:items-center md:justify-center">
      {/* 100% edge-to-edge full-screen on mobile; centered phone frame only on desktop (md+) */}
      <div
        data-testid="app-shell"
        className="vela-app-canvas relative flex h-[100dvh] min-h-[100dvh] w-full flex-col overflow-hidden rounded-none border-0 shadow-none ring-0 md:mx-auto md:my-6 md:h-[min(860px,calc(100dvh-48px))] md:min-h-0 md:max-w-[420px] md:rounded-[32px] md:shadow-[0_32px_84px_-16px_rgba(2,10,12,0.85)] md:ring-1 md:ring-white/[0.12]"
      >
        {!appState.hasCompletedOnboarding ? (
          <OnboardingFlow onComplete={handleCompleteOnboarding} />
        ) : (
          <>
            {/* Active Main Tab Screen */}
            <div className="relative flex-1 overflow-hidden">
              {activeTab === 'home' ? (
                <HomePage
                  tasks={appState.tasks}
                  lists={appState.lists}
                  selectedListId={selectedListId}
                  sortBy={appState.sortBy}
                  onSelectList={setSelectedListId}
                  onSelectSort={handleSelectSort}
                  onOpenSearch={() => setSearchOpen(true)}
                  onOpenCreateList={() => openCreateListModal('menu')}
                  onRequestDeleteCompleted={handleRequestDeleteCompleted}
                  onOpenAddTask={() => setAddTaskOpen(true)}
                  onSelectTask={(taskId) => setSelectedTaskId(taskId)}
                  onToggleTaskComplete={handleToggleTaskComplete}
                />
              ) : (
                <ProfileSettingsPage
                  fontSize={appState.fontSize}
                  onChangeFontSize={handleChangeFontSize}
                  onRequestLogOut={() => setConfirmLogOutOpen(true)}
                />
              )}
            </div>

            {/* Persistent Bottom Navigation */}
            <BottomNav
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                setSelectedTaskId(null);
              }}
              onOpenAddTask={() => setAddTaskOpen(true)}
            />

            {/* Full-screen Search Overlay */}
            <SearchOverlay
              open={searchOpen}
              tasks={appState.tasks}
              lists={appState.lists}
              onClose={() => setSearchOpen(false)}
              onSelectTask={(taskId) => setSelectedTaskId(taskId)}
              onToggleTaskComplete={handleToggleTaskComplete}
            />

            {/* Full-screen Task Detail Expansion Page */}
            <AnimatePresence>
              {selectedTask ? (
                <TaskDetailPage
                  key={selectedTask.id}
                  task={selectedTask}
                  lists={appState.lists}
                  newlyCreatedListId={newlyCreatedListForDetail}
                  onClearNewlyCreatedListId={() => setNewlyCreatedListForDetail(null)}
                  onBack={() => setSelectedTaskId(null)}
                  onUpdateTask={handleUpdateTask}
                  onRequestDeleteTask={(id) => setPendingDeleteTaskId(id)}
                  onRequestCreateList={() => openCreateListModal('task-detail')}
                  onShowToast={showToast}
                />
              ) : null}
            </AnimatePresence>

            {/* Add Task Bottom Sheet */}
            <AddTaskSheet
              open={addTaskOpen}
              lists={appState.lists}
              defaultListId={selectedListId}
              newlyCreatedListId={newlyCreatedListForSheet}
              onClearNewlyCreatedListId={() => setNewlyCreatedListForSheet(null)}
              onCreateTask={handleCreateTask}
              onRequestCreateList={() => openCreateListModal('add-task')}
              onClose={() => setAddTaskOpen(false)}
            />

            {/* Create List Popup Modal */}
            <CreateListModal
              open={createListOpen}
              existingLists={appState.lists}
              onCreate={handleCreateList}
              onCancel={() => setCreateListOpen(false)}
            />

            {/* Confirmation Dialogs */}
            <ConfirmDialog
              open={confirmDeleteCompletedOpen}
              title="Delete completed tasks?"
              message={`This will permanently remove ${completedTasksCount} completed ${
                completedTasksCount === 1 ? 'task' : 'tasks'
              } from your workspace.`}
              confirmLabel="Delete"
              onConfirm={handleConfirmDeleteCompleted}
              onCancel={() => setConfirmDeleteCompletedOpen(false)}
            />

            <ConfirmDialog
              open={pendingDeleteTask !== null}
              title="Delete this task?"
              message={
                pendingDeleteTask
                  ? `"${pendingDeleteTask.title}" and its subtasks will be permanently removed.`
                  : 'This task will be permanently removed.'
              }
              confirmLabel="Delete"
              onConfirm={handleConfirmDeleteTask}
              onCancel={() => setPendingDeleteTaskId(null)}
            />

            <ConfirmDialog
              open={confirmLogOutOpen}
              title="Log out of Vela?"
              message="You will be returned to the welcome onboarding screen."
              confirmLabel="Log Out"
              onConfirm={handleConfirmLogOut}
              onCancel={() => setConfirmLogOutOpen(false)}
            />
          </>
        )}

        {/* Subtle Toast Feedback */}
        <Toast toast={toast} elevatedBottom={selectedTask !== null} />
      </div>
    </div>
  );
}
