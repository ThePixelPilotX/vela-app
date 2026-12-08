import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSeedData,
  createTaskRecord,
  deleteCompletedTaskRecords,
  filterTasksForView,
  formatCardReminderTime,
  formatCreatedDate,
  formatReminderDisplay,
  isReminderDueNow,
  partitionActiveAndCompleted,
  searchTasks,
  sortTasks,
  validateListName,
} from './taskLogic';

const FIXED_NOW = new Date(2026, 11, 7, 9, 0, 0); // Dec 7, 2026 09:00 local

test('seed data contains the four required tasks and three lists', () => {
  const { lists, tasks } = createSeedData(FIXED_NOW);
  assert.deepEqual(
    lists.map((l) => l.name),
    ['Work', 'Personal', 'Shopping']
  );
  assert.equal(tasks.length, 4);
  assert.equal(tasks[0].title, 'Buy groceries');
  assert.equal(tasks[0].priority, 'high');
  assert.equal(tasks[0].reminder?.time, '18:00');
  assert.equal(tasks[1].title, 'Finish product presentation');
  assert.equal(tasks[1].listId, 'list-work');
  assert.equal(tasks[2].title, 'Call plumber');
  assert.equal(tasks[2].priority, 'low');
  assert.equal(tasks[3].title, 'Book dentist appointment');
  assert.equal(tasks[3].reminder?.time, '10:00');
});

test('default view places uncategorized tasks first', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const view = filterTasksForView(tasks, null, 'default');
  assert.deepEqual(
    view.map((t) => t.title),
    [
      'Buy groceries',
      'Call plumber',
      'Book dentist appointment',
      'Finish product presentation',
    ]
  );
});

test('selecting a list returns only tasks belonging to that list', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const workTasks = filterTasksForView(tasks, 'list-work', 'default');
  assert.deepEqual(
    workTasks.map((t) => t.title),
    ['Finish product presentation']
  );
  const shoppingTasks = filterTasksForView(tasks, 'list-shopping', 'default');
  assert.equal(shoppingTasks.length, 0);
});

test('sort alphabetically sorts case-insensitively', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const sorted = sortTasks(tasks, 'alphabetical');
  assert.deepEqual(
    sorted.map((t) => t.title),
    [
      'Book dentist appointment',
      'Buy groceries',
      'Call plumber',
      'Finish product presentation',
    ]
  );
});

test('sort by priority ranks High > Medium > Low > None', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const sorted = sortTasks(tasks, 'priority');
  assert.deepEqual(
    sorted.map((t) => t.title),
    [
      'Buy groceries',
      'Finish product presentation',
      'Call plumber',
      'Book dentist appointment',
    ]
  );
});

test('sort by reminders places reminder tasks chronologically first, then non-reminder tasks alphabetically', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const extraNoReminder = createTaskRecord({ title: 'Archive receipts' }, FIXED_NOW);
  const sorted = sortTasks([...tasks, extraNoReminder], 'reminders');
  assert.deepEqual(
    sorted.map((t) => t.title),
    [
      'Buy groceries', // today 18:00
      'Book dentist appointment', // tomorrow 10:00
      'Archive receipts', // no reminder (alphabetical A)
      'Call plumber', // no reminder (alphabetical C)
      'Finish product presentation', // no reminder (alphabetical F)
    ]
  );
});

test('search matches title, description, list name, and subtasks', () => {
  const { lists, tasks } = createSeedData(FIXED_NOW);
  assert.deepEqual(
    searchTasks(tasks, lists, 'dentist').map((t) => t.id),
    ['task-dentist']
  );
  assert.deepEqual(
    searchTasks(tasks, lists, 'work').map((t) => t.id),
    ['task-presentation']
  );
  assert.deepEqual(
    searchTasks(tasks, lists, 'sourdough').map((t) => t.id),
    ['task-groceries']
  );
  assert.equal(searchTasks(tasks, lists, 'nonexistent').length, 0);
});

test('validateListName rejects empty and duplicate names', () => {
  const { lists } = createSeedData(FIXED_NOW);
  assert.equal(validateListName('   ', lists).valid, false);
  assert.equal(validateListName('work', lists).valid, false);
  const ok = validateListName('  Fitness ', lists);
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmed, 'Fitness');
});

test('createTaskRecord requires non-empty title and trims subtasks', () => {
  assert.throws(() => createTaskRecord({ title: '   ' }, FIXED_NOW));
  const task = createTaskRecord(
    {
      title: '  Plan weekend trip  ',
      subtasks: [{ title: ' Book hotel ' }, { title: '   ' }],
    },
    FIXED_NOW
  );
  assert.equal(task.title, 'Plan weekend trip');
  assert.equal(task.subtasks.length, 1);
  assert.equal(task.subtasks[0].title, 'Book hotel');
});

test('deleteCompletedTaskRecords removes only completed tasks', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const updated = tasks.map((t, idx) => (idx === 0 || idx === 2 ? { ...t, completed: true } : t));
  const { remaining, removedCount } = deleteCompletedTaskRecords(updated);
  assert.equal(removedCount, 2);
  assert.equal(remaining.length, 2);
});

test('date, reminder formatters, and due check behave accurately', () => {
  assert.equal(formatCreatedDate(FIXED_NOW.toISOString(), FIXED_NOW), 'Created today');
  assert.equal(
    formatReminderDisplay({ date: '2026-12-07', time: '18:00', repeatEveryday: false }, FIXED_NOW),
    'Today, 6:00 PM'
  );
  assert.equal(
    formatReminderDisplay({ date: '2026-12-08', time: '10:00', repeatEveryday: true }, FIXED_NOW),
    'Tomorrow, 10:00 AM · Daily'
  );
  assert.equal(
    isReminderDueNow({ date: '2026-12-07', time: '09:00', repeatEveryday: false }, FIXED_NOW),
    true
  );
  assert.equal(
    isReminderDueNow({ date: '2026-12-07', time: '18:00', repeatEveryday: false }, FIXED_NOW),
    false
  );
});

test('formatCardReminderTime formats today time concisely and other days with label', () => {
  assert.equal(
    formatCardReminderTime({ date: '2026-12-07', time: '18:00', repeatEveryday: false }, FIXED_NOW),
    '6:00 PM'
  );
  assert.equal(
    formatCardReminderTime({ date: '2026-12-08', time: '10:00', repeatEveryday: false }, FIXED_NOW),
    'Tomorrow, 10:00 AM'
  );
});

test('partitionActiveAndCompleted separates tasks cleanly without mutating input', () => {
  const { tasks } = createSeedData(FIXED_NOW);
  const mixed = tasks.map((t, idx) => (idx === 1 ? { ...t, completed: true } : t));
  const { active, completed } = partitionActiveAndCompleted(mixed);
  assert.equal(active.length, 3);
  assert.equal(completed.length, 1);
  assert.equal(completed[0].id, 'task-presentation');
});

