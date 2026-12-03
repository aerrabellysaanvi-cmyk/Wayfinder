import type { CareerWorkspaceState } from '../types/career';

const STORAGE_KEY = 'wayfinder_career_workspace_v1';

export const EMPTY_WORKSPACE: CareerWorkspaceState = {
  profile: null,
  memories: [],
  tasks: [],
  checkIns: [],
  messages: [],
  brief: null,
};

export function loadWorkspaceState(): CareerWorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_WORKSPACE;
    const parsed = JSON.parse(raw) as Partial<CareerWorkspaceState>;
    return {
      profile: parsed.profile ?? null,
      memories: Array.isArray(parsed.memories) ? parsed.memories : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      brief: parsed.brief ?? null,
    };
  } catch {
    return EMPTY_WORKSPACE;
  }
}

export function saveWorkspaceState(state: CareerWorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearWorkspaceState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
