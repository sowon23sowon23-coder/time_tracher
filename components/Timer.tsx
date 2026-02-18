"use client";

import { TimerState } from "@/types";
import { formatDuration } from "@/utils/timeFormat";

export default function Timer({
  timerState,
  elapsedSeconds,
  onStart,
  onPause
}: {
  timerState: TimerState;
  elapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
}) {
  const isActive = timerState.isRunning && !timerState.isPaused;
  const buttonLabel = isActive ? "일시정지" : timerState.isPaused ? "계속하기" : "시작";

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <p className="text-center text-sm font-medium text-zinc-400">원클릭 타이머</p>
      <div className="mt-3 text-center font-mono text-5xl font-bold tracking-widest text-white md:text-6xl">
        {formatDuration(elapsedSeconds)}
      </div>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={isActive ? onPause : onStart}
          className={`h-16 min-w-56 rounded-2xl px-8 text-lg font-semibold transition ${
            isActive
              ? "bg-rose-500 text-white hover:bg-rose-400"
              : "bg-blue-500 text-white hover:bg-blue-400"
          }`}
        >
          {buttonLabel}
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-zinc-500">
        시작 후 일시정지를 누르면 업무 입력 패널이 자동으로 열립니다.
      </p>
    </section>
  );
}
