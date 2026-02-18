export type Category = "focus" | "meeting" | "misc" | "break";

export interface Task {
  id: string;
  name: string;
  category: Category;
  memo: string;
  startTime: string;
  endTime: string;
  duration: number;
  date: string;
}

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  startTime: number | null;
  pausedDuration: number;
}

export interface DailyGoal {
  targetHours: number;
}

export interface PauseDraft {
  name: string;
  category: Category;
  memo: string;
}
