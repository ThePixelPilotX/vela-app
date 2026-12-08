import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownAZ,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  Flag,
  FolderPlus,
  MoreVertical,
  Search,
  Trash2,
} from 'lucide-react';
import type { SortOption, Task, TaskList } from '../types';
import { filterTasksForView, partitionActiveAndCompleted } from '../utils/taskLogic';
import { ResilientImage } from './ResilientImage';
import { TaskCard } from './TaskCard';

interface HomePageProps {
  tasks: Task[];
  lists: TaskList[];
  selectedListId: string | null;
  sortBy: SortOption;
  onSelectList: (listId: string | null) => void;
  onSelectSort: (sort: SortOption) => void;
  onOpenSearch: () => void;
  onOpenCreateList: () => void;
  onRequestDeleteCompleted: () => void;
  onOpenAddTask: () => void;
  onSelectTask: (taskId: string) => void;
  onToggleTaskComplete: (taskId: string) => void;
}

const SORT_LABELS: Record<Exclude<SortOption, 'default'>, string> = {
  alphabetical: 'Alphabetical',
  priority: 'Priority',
  reminders: 'Reminders',
};

export function HomePage({
  tasks,
  lists,
  selectedListId,
  sortBy,
  onSelectList,
  onSelectSort,
  onOpenSearch,
  onOpenCreateList,
  onRequestDeleteCompleted,
  onOpenAddTask,
  onSelectTask,
  onToggleTaskComplete,
}: HomePageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [completedExpanded, setCompletedExpanded] = useState(true);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const listNameById = new Map(lists.map((l) => [l.id, l.name]));
  const activeList = selectedListId ? lists.find((l) => l.id === selectedListId) ?? null : null;
  const visibleTasks = filterTasksForView(tasks, selectedListId, sortBy);
  const { active: activeTasks, completed: completedTasks } =
    partitionActiveAndCompleted(visibleTasks);

  const showDefaultGrouping = selectedListId === null && sortBy === 'default';
  const uncategorizedActiveTasks = showDefaultGrouping
    ? activeTasks.filter((t) => t.listId === null)
    : [];
  const categorizedActiveTasks = showDefaultGrouping
    ? activeTasks.filter((t) => t.listId !== null)
    : [];

  return (
    <div className="flex h-full flex-col bg-transparent">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 flex h-[60px] shrink-0 items-center justify-between px-4 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          {activeList ? (
            <button
              type="button"
              onClick={() => onSelectList(null)}
              aria-label="Back to My Tasks"
              className="vela-circle-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
            >
              <ChevronLeft className="h-5 w-5 stroke-[2]" />
            </button>
          ) : null}
          <h1 className="truncate text-[1.42rem] font-semibold tracking-[-0.025em] text-[#F4F1EA]">
            {activeList ? activeList.name : 'My Tasks'}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search tasks"
            className="vela-circle-btn flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
          >
            <Search className="h-[19px] w-[19px] stroke-[1.9]" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="vela-circle-btn flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#F4F1EA] transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
            >
              <MoreVertical className="h-[19px] w-[19px] stroke-[1.9]" />
            </button>

            <AnimatePresence>
              {menuOpen ? (
                <motion.div
                  role="menu"
                  aria-label="Task options"
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-[48px] z-40 w-[244px] origin-top-right overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#121B1E]/95 py-1.5 shadow-[0_24px_60px_-8px_rgba(0,0,0,0.92),0_10px_24px_-4px_rgba(0,0,0,0.78)] backdrop-blur-xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestDeleteCompleted();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 px-4 text-left text-[0.87rem] font-medium text-[#FDA4AF] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                  >
                    <Trash2 className="h-[17px] w-[17px] shrink-0 stroke-[1.85]" />
                    <span>Delete all completed tasks</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenCreateList();
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 px-4 text-left text-[0.87rem] font-medium text-[#F4F1EA] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                  >
                    <FolderPlus className="h-[17px] w-[17px] shrink-0 stroke-[1.85] text-[#A8A39A]" />
                    <span>Create a list</span>
                  </button>

                  <div className="my-1 border-t border-white/[0.08]" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectSort(sortBy === 'alphabetical' ? 'default' : 'alphabetical');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 text-left text-[0.87rem] font-medium text-[#F4F1EA] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-3">
                      <ArrowDownAZ className="h-[17px] w-[17px] shrink-0 stroke-[1.85] text-[#A8A39A]" />
                      <span>Sort alphabetically</span>
                    </span>
                    {sortBy === 'alphabetical' ? (
                      <Check className="h-4 w-4 text-[#F4F1EA] stroke-[2.3]" />
                    ) : null}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectSort(sortBy === 'priority' ? 'default' : 'priority');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 text-left text-[0.87rem] font-medium text-[#F4F1EA] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-3">
                      <Flag className="h-[17px] w-[17px] shrink-0 stroke-[1.85] text-[#A8A39A]" />
                      <span>Sort by priority</span>
                    </span>
                    {sortBy === 'priority' ? (
                      <Check className="h-4 w-4 text-[#F4F1EA] stroke-[2.3]" />
                    ) : null}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectSort(sortBy === 'reminders' ? 'default' : 'reminders');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 text-left text-[0.87rem] font-medium text-[#F4F1EA] transition-colors hover:bg-white/[0.06] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-3">
                      <Bell className="h-[17px] w-[17px] shrink-0 stroke-[1.85] text-[#A8A39A]" />
                      <span>Sort by reminders</span>
                    </span>
                    {sortBy === 'reminders' ? (
                      <Check className="h-4 w-4 text-[#F4F1EA] stroke-[2.3]" />
                    ) : null}
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Interactive Segmented List Filter Pills */}
      <div
        role="tablist"
        aria-label="Task lists"
        className="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto px-4 pb-3 pt-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedListId === null}
          onClick={() => onSelectList(null)}
          className={`flex h-[38px] shrink-0 items-center rounded-full px-4 text-[0.83rem] font-semibold whitespace-nowrap transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA] ${
            selectedListId === null
              ? 'bg-[#F4F1EA] text-[#062326] shadow-[0_6px_16px_-4px_rgba(0,0,0,0.45)]'
              : 'border border-white/[0.08] bg-[#141E21]/85 text-[#D2CEC5] hover:border-white/[0.14] hover:text-[#F4F1EA]'
          }`}
        >
          All Tasks
        </button>

        {lists.map((list) => {
          const isSelected = selectedListId === list.id;
          return (
            <button
              key={list.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectList(list.id)}
              className={`flex h-[38px] shrink-0 items-center rounded-full px-4 text-[0.83rem] font-semibold whitespace-nowrap transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F4F1EA] ${
                isSelected
                  ? 'bg-[#F4F1EA] text-[#062326] shadow-[0_6px_16px_-4px_rgba(0,0,0,0.45)]'
                  : 'border border-white/[0.08] bg-[#141E21]/85 text-[#D2CEC5] hover:border-white/[0.14] hover:text-[#F4F1EA]'
              }`}
            >
              {list.name}
            </button>
          );
        })}
      </div>

      {/* Subtle Active Sort / List Separator Bar */}
      {sortBy !== 'default' || activeList ? (
        <div className="mx-4 mb-2 flex shrink-0 items-center justify-between rounded-2xl border border-white/[0.06] bg-[#141E21]/80 px-3.5 py-2 text-[0.78rem] text-[#B8B3A9]">
          <div className="flex items-center gap-1.5 truncate">
            {activeList ? (
              <span className="font-semibold text-[#F4F1EA]">{activeList.name} list</span>
            ) : null}
            {activeList && sortBy !== 'default' ? (
              <span aria-hidden="true" className="text-[#F4F1EA]/30">
                •
              </span>
            ) : null}
            {sortBy !== 'default' ? (
              <span>Sorted by {SORT_LABELS[sortBy]}</span>
            ) : (
              <span className="tabular-nums text-[#A8A39A]">
                • {visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            )}
          </div>

          {sortBy !== 'default' ? (
            <button
              type="button"
              onClick={() => onSelectSort('default')}
              className="shrink-0 pl-2 font-semibold text-[#F4F1EA] transition-transform active:scale-[0.98] hover:underline"
            >
              Reset
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Main Scrollable Body (generous bottom padding so cards glide cleanly behind floating glass dock) */}
      <main className="no-scrollbar flex-1 overflow-y-auto px-4 pb-28 pt-1.5">
        {visibleTasks.length === 0 ? (
          /* BODY STATE A: NO TASKS CREATED */
          <div className="flex min-h-[430px] flex-col items-center justify-center px-4 py-8 text-center">
            <div className="mb-6 w-full max-w-[224px] rounded-[28px] bg-gradient-to-b from-[#DFECEC] via-[#D0E0E0] to-[#C2D5D5] p-3.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] ring-1 ring-white/25">
              <ResilientImage
                src="/src/assets/images/empty_tasks_1796655470767.jpg"
                alt="Open notebook with a resting pen and teacup illustration"
                fallbackKind="empty"
                blendMultiply
                className="aspect-[4/3] w-full object-contain"
              />
            </div>

            <h2 className="text-[1.2rem] font-semibold tracking-[-0.02em] text-[#F4F1EA]">
              No tasks created yet
            </h2>

            <p className="mt-2 max-w-[260px] text-[0.88rem] leading-relaxed text-[#A8A39A]">
              {activeList
                ? `Your ${activeList.name} list is clear. Add a task to keep everything organized in one place.`
                : 'Start small and jot down what matters today to make steady, calm progress.'}
            </p>

            <button
              type="button"
              onClick={onOpenAddTask}
              className="mt-6 flex h-[48px] items-center justify-center rounded-full bg-[#F4F1EA] px-7 text-[0.9rem] font-semibold text-[#062326] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.55)] transition-all hover:bg-[#EAE5DB] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
            >
              Create a Task
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Active Tasks Area */}
            {showDefaultGrouping ? (
              <>
                {uncategorizedActiveTasks.length > 0 ? (
                  <section aria-label="Uncategorized tasks" className="flex flex-col gap-2.5">
                    <AnimatePresence initial={false}>
                      {uncategorizedActiveTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onSelect={onSelectTask}
                          onToggleComplete={onToggleTaskComplete}
                        />
                      ))}
                    </AnimatePresence>
                  </section>
                ) : null}

                {categorizedActiveTasks.length > 0 ? (
                  <section aria-label="Tasks in lists" className="flex flex-col gap-2.5">
                    {uncategorizedActiveTasks.length > 0 ? (
                      <div className="flex items-center gap-3 pt-1">
                        <span className="text-[0.78rem] font-medium text-[#9A958C]">
                          In Lists
                        </span>
                        <div className="h-px flex-1 bg-white/[0.07]" />
                      </div>
                    ) : null}
                    <AnimatePresence initial={false}>
                      {categorizedActiveTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          listName={task.listId ? listNameById.get(task.listId) : null}
                          showListName
                          onSelect={onSelectTask}
                          onToggleComplete={onToggleTaskComplete}
                        />
                      ))}
                    </AnimatePresence>
                  </section>
                ) : null}
              </>
            ) : activeTasks.length > 0 ? (
              <section
                aria-label={activeList ? `${activeList.name} tasks` : 'Sorted tasks'}
                className="flex flex-col gap-2.5"
              >
                <AnimatePresence initial={false}>
                  {activeTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      listName={task.listId ? listNameById.get(task.listId) : null}
                      showListName={selectedListId === null}
                      onSelect={onSelectTask}
                      onToggleComplete={onToggleTaskComplete}
                    />
                  ))}
                </AnimatePresence>
              </section>
            ) : null}

            {/* Quiet message when every task in current view has been completed */}
            {activeTasks.length === 0 && completedTasks.length > 0 ? (
              <div className="rounded-[22px] border border-white/[0.06] bg-[#141E21]/60 px-5 py-6 text-center">
                <p className="text-[0.92rem] font-medium text-[#F4F1EA]">
                  All caught up
                </p>
                <p className="mt-1 text-[0.8rem] text-[#A8A39A]">
                  Every task here is complete.
                </p>
              </div>
            ) : null}

            {/* Dedicated Collapsible "Completed" Section at Bottom */}
            {completedTasks.length > 0 ? (
              <section aria-label="Completed tasks" className="pt-1">
                <button
                  type="button"
                  aria-expanded={completedExpanded}
                  onClick={() => setCompletedExpanded((prev) => !prev)}
                  className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl py-1 text-left transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]/60"
                >
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#9A958C] transition-transform duration-200 ${
                      completedExpanded ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                  <span className="text-[0.82rem] font-medium tracking-[-0.01em] text-[#B8B3A9] tabular-nums">
                    Completed ({completedTasks.length})
                  </span>
                  <span className="h-px flex-1 bg-white/[0.07]" aria-hidden="true" />
                </button>

                <AnimatePresence initial={false}>
                  {completedExpanded ? (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2.5 flex flex-col gap-2.5">
                        <AnimatePresence initial={false}>
                          {completedTasks.map((task) => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              listName={task.listId ? listNameById.get(task.listId) : null}
                              showListName={selectedListId === null}
                              onSelect={onSelectTask}
                              onToggleComplete={onToggleTaskComplete}
                            />
                          ))}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </section>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
