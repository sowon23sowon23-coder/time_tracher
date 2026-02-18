import { DailyGoal, Task, TimerState } from "@/types";

const TASKS_KEY = "tt_tasks";
const TIMER_KEY = "tt_timer";
const GOAL_KEY = "tt_goal";
const SESSION_START_KEY = "tt_session_start";

export const defaultTimerState: TimerState = {
  isRunning: false,
  isPaused: false,
  startTime: null,
  pausedDuration: 0
};

function canUseStorage() {
  return typeof window !== "undefined";
}

export function loadTasks(): Task[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Task[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function loadTimerState(): TimerState {
  if (!canUseStorage()) return defaultTimerState;
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return defaultTimerState;
    const parsed = JSON.parse(raw) as TimerState;
    return {
      isRunning: Boolean(parsed.isRunning),
      isPaused: Boolean(parsed.isPaused),
      startTime: parsed.startTime ?? null,
      pausedDuration: Number(parsed.pausedDuration ?? 0)
    };
  } catch {
    return defaultTimerState;
  }
}

export function saveTimerState(timer: TimerState) {
  if (!canUseStorage()) return;
  localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
}

export function loadDailyGoal(): DailyGoal {
  if (!canUseStorage()) return { targetHours: 8 };
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return { targetHours: 8 };
    const parsed = JSON.parse(raw) as DailyGoal;
    const target = Number(parsed.targetHours || 8);
    return { targetHours: Number.isFinite(target) && target > 0 ? target : 8 };
  } catch {
    return { targetHours: 8 };
  }
}

export function saveDailyGoal(goal: DailyGoal) {
  if (!canUseStorage()) return;
  localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
}

export function loadSessionStart(): string | null {
  if (!canUseStorage()) return null;
  return localStorage.getItem(SESSION_START_KEY);
}

export function saveSessionStart(iso: string | null) {
  if (!canUseStorage()) return;
  if (!iso) {
    localStorage.removeItem(SESSION_START_KEY);
    return;
  }
  localStorage.setItem(SESSION_START_KEY, iso);
}
