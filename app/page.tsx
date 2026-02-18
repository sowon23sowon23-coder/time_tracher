"use client";

import PausePanel from "@/components/PausePanel";
import ReportCopy from "@/components/ReportCopy";
import TaskList from "@/components/TaskList";
import Timer from "@/components/Timer";
import TodaySummary from "@/components/TodaySummary";
import Link from "next/link";
import { PauseDraft, Task, TimerState } from "@/types";
import {
  defaultTimerState,
  loadDailyGoal,
  loadSessionStart,
  loadTasks,
  loadTimerState,
  saveDailyGoal,
  saveSessionStart,
  saveTasks,
  saveTimerState
} from "@/utils/storage";
import { toDateKey } from "@/utils/timeFormat";
import { useEffect, useMemo, useRef, useState } from "react";

function nowSeconds(timer: TimerState) {
  if (!timer.isRunning || timer.isPaused || !timer.startTime) return Math.floor(timer.pausedDuration);
  return Math.floor(timer.pausedDuration + (Date.now() - timer.startTime) / 1000);
}

export default function Page() {
  const APP_DATE_KEY = "tt_current_date";
  const [hydrated, setHydrated] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [timerState, setTimerState] = useState<TimerState>(defaultTimerState);
  const [sessionStartIso, setSessionStartIso] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentDate, setCurrentDate] = useState(toDateKey(new Date()));
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));
  const [targetHours, setTargetHours] = useState(8);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [draft, setDraft] = useState<PauseDraft>({ name: "", category: "focus", memo: "" });
  const autoSavedRef = useRef(false);

  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedTimer = loadTimerState();
    const loadedGoal = loadDailyGoal();
    const loadedSessionStart = loadSessionStart();
    const loadedCurrentDate =
      typeof window !== "undefined" ? localStorage.getItem(APP_DATE_KEY) : null;
    const baseDate = loadedCurrentDate || toDateKey(new Date());
    setTasks(loadedTasks);
    setTimerState(loadedTimer);
    setElapsedSeconds(nowSeconds(loadedTimer));
    setSessionStartIso(loadedSessionStart);
    setTargetHours(loadedGoal.targetHours);
    setCurrentDate(baseDate);
    setSelectedDate(baseDate);
    setPauseOpen(loadedTimer.isPaused);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveTasks(tasks);
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveTimerState(timerState);
  }, [timerState, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveSessionStart(sessionStartIso);
  }, [sessionStartIso, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveDailyGoal({ targetHours });
  }, [targetHours, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(APP_DATE_KEY, currentDate);
  }, [currentDate, hydrated]);

  useEffect(() => {
    if (!timerState.isRunning || timerState.isPaused) return;
    const id = setInterval(() => {
      setElapsedSeconds(nowSeconds(timerState));
    }, 1000);
    return () => clearInterval(id);
  }, [timerState]);

  const currentDayTasks = useMemo(
    () => tasks.filter((t) => t.date === currentDate),
    [tasks, currentDate]
  );

  function addDays(dateKey: string, days: number) {
    const [y, m, d] = dateKey.split("-").map(Number);
    const next = new Date(y, m - 1, d);
    next.setDate(next.getDate() + days);
    return toDateKey(next);
  }

  function goToNextDay() {
    const nextDate = addDays(currentDate, 1);
    setCurrentDate(nextDate);
    setSelectedDate(nextDate);
  }

  function startOrResume() {
    if (timerState.isPaused) {
      const resumed: TimerState = {
        isRunning: true,
        isPaused: false,
        startTime: Date.now(),
        pausedDuration: elapsedSeconds
      };
      setTimerState(resumed);
      setPauseOpen(false);
      return;
    }

    const startIso = sessionStartIso ?? new Date().toISOString();
    const started: TimerState = {
      isRunning: true,
      isPaused: false,
      startTime: Date.now(),
      pausedDuration: 0
    };
    setSessionStartIso(startIso);
    setTimerState(started);
    setElapsedSeconds(0);
  }

  function pauseTimer() {
    if (!timerState.isRunning || timerState.isPaused) return;
    const frozen = nowSeconds(timerState);
    const paused: TimerState = {
      isRunning: true,
      isPaused: true,
      startTime: null,
      pausedDuration: frozen
    };
    setTimerState(paused);
    setElapsedSeconds(frozen);
    setPauseOpen(true);
  }

  function continueTimer() {
    const resumed: TimerState = {
      isRunning: true,
      isPaused: false,
      startTime: Date.now(),
      pausedDuration: elapsedSeconds
    };
    setTimerState(resumed);
    setPauseOpen(false);
  }

  function saveAndStop() {
    const name = draft.name.trim();
    if (!name) return;

    const startIso = sessionStartIso ?? new Date(Date.now() - elapsedSeconds * 1000).toISOString();
    const endIso = new Date().toISOString();
    const newTask: Task = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      category: draft.category,
      memo: draft.memo.trim(),
      startTime: startIso,
      endTime: endIso,
      duration: elapsedSeconds,
      date: currentDate
    };

    setTasks((prev) => [newTask, ...prev]);
    setDraft({ name: "", category: "focus", memo: "" });
    setPauseOpen(false);
    setElapsedSeconds(0);
    setSessionStartIso(null);
    setTimerState(defaultTimerState);
  }

  function updateTask(id: string, patch: Partial<Pick<Task, "name" | "category" | "memo">>) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...patch } : task)));
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  useEffect(() => {
    if (!hydrated) return;
    if (!timerState.isRunning || timerState.isPaused) return;

    const syncOnVisible = () => {
      if (document.visibilityState === "visible") {
        setElapsedSeconds(nowSeconds(timerState));
      }
    };

    document.addEventListener("visibilitychange", syncOnVisible);
    return () => document.removeEventListener("visibilitychange", syncOnVisible);
  }, [hydrated, timerState]);

  useEffect(() => {
    if (!hydrated) return;

    const autoSaveIfNeeded = () => {
      if (autoSavedRef.current) return;
      if (!timerState.isRunning) return;

      const seconds = nowSeconds(timerState);
      if (seconds <= 0) return;

      autoSavedRef.current = true;

      const startIso = sessionStartIso ?? new Date(Date.now() - seconds * 1000).toISOString();
      const endIso = new Date().toISOString();
      const taskName = draft.name.trim() || "자동 저장 업무";
      const autoTask: Task = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: taskName,
        category: draft.category,
        memo: draft.memo.trim(),
        startTime: startIso,
        endTime: endIso,
        duration: seconds,
        date: currentDate
      };

      const latestTasks = loadTasks();
      saveTasks([autoTask, ...latestTasks]);
      saveTimerState(defaultTimerState);
      saveSessionStart(null);
    };

    const onBeforeUnload = () => autoSaveIfNeeded();

    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [hydrated, timerState, sessionStartIso, draft, currentDate]);

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 md:px-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-zinc-400">재택근무 시간 트래커</p>
            <h1 className="text-2xl font-bold text-white">오늘 이만큼 했어요</h1>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-zinc-400">복잡한 설정 없이 타이머 시작/정지만으로 기록</p>
            <Link href="/dashboard" className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm hover:bg-zinc-700">
              대시보드
            </Link>
          </div>
        </header>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-zinc-300">오늘 날짜 설정</p>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => {
                setCurrentDate(e.target.value);
                setSelectedDate(e.target.value);
              }}
              disabled={timerState.isRunning}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white disabled:opacity-50"
            />
            <button
              type="button"
              onClick={goToNextDay}
              disabled={timerState.isRunning}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
            >
              다음 날로
            </button>
            <p className="text-xs text-zinc-500">
              타이머 실행 중에는 날짜 변경이 잠깁니다.
            </p>
          </div>
        </section>

        <Timer timerState={timerState} elapsedSeconds={elapsedSeconds} onStart={startOrResume} onPause={pauseTimer} />

        {hydrated ? (
          <>
            <TodaySummary
              dateKey={currentDate}
              tasks={currentDayTasks}
              targetHours={targetHours}
              onChangeGoal={setTargetHours}
            />
            <div className="grid gap-5 xl:grid-cols-2">
              <TaskList
                dateKey={selectedDate}
                tasks={tasks}
                onDateChange={setSelectedDate}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
              />
              <ReportCopy dateKey={selectedDate} tasks={tasks} />
            </div>
          </>
        ) : null}
      </div>

      <PausePanel
        open={pauseOpen}
        draft={draft}
        onChange={setDraft}
        onContinue={continueTimer}
        onSave={saveAndStop}
      />
    </main>
  );
}
