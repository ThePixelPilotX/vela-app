import type { PersistedAppState } from '../types';
import { createSeedData } from './taskLogic';

const STORAGE_KEY = 'vela_tasks_app_state_v1';
const STATE_VERSION = 1;

export function getInitialAppState(skipOnboardingByQuery: boolean): PersistedAppState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
        if (
          parsed &&
          parsed.version === STATE_VERSION &&
          Array.isArray(parsed.tasks) &&
          Array.isArray(parsed.lists)
        ) {
          return {
            version: STATE_VERSION,
            hasCompletedOnboarding: skipOnboardingByQuery
              ? true
              : Boolean(parsed.hasCompletedOnboarding),
            notificationsEnabled: Boolean(parsed.notificationsEnabled),
            fontSize:
              parsed.fontSize === 'small' || parsed.fontSize === 'large'
                ? parsed.fontSize
                : 'medium',
            sortBy:
              parsed.sortBy === 'alphabetical' ||
              parsed.sortBy === 'priority' ||
              parsed.sortBy === 'reminders'
                ? parsed.sortBy
                : 'default',
            lists: parsed.lists,
            tasks: parsed.tasks,
          };
        }
      }
    } catch {
      // Ignore corrupted localStorage and fall back to fresh seed data
    }
  }

  const seed = createSeedData(new Date());
  return {
    version: STATE_VERSION,
    hasCompletedOnboarding: skipOnboardingByQuery,
    notificationsEnabled: false,
    fontSize: 'medium',
    sortBy: 'default',
    lists: seed.lists,
    tasks: seed.tasks,
  };
}

export function saveAppState(state: PersistedAppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAppState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
