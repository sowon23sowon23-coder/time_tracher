"use client";

import { Task } from "@/types";
import { buildOneLineSummary, CATEGORY_META, aggregateByCategory, getWorkSeconds } from "@/utils/summary";
import { formatDateDot, formatHourMinute } from "@/utils/timeFormat";
import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell } from "recharts";

export default function TodaySummary({
  dateKey,
  tasks,
  targetHours,
  onChangeGoal
}: {
  dateKey: string;
  tasks: Task[];
  targetHours: number;
  onChangeGoal: (next: number) => void;
}) {
  const byCategory = aggregateByCategory(tasks);
  const totalSeconds = tasks.reduce((sum, t) => sum + t.duration, 0);
  const workSeconds = getWorkSeconds(tasks);
  const targetSeconds = targetHours * 3600;
  const progress = Math.min(100, Math.round((workSeconds / Math.max(1, targetSeconds)) * 100));
  const achieved = workSeconds >= targetSeconds;

  const chartData = (Object.keys(byCategory) as Array<keyof typeof byCategory>)
    .map((key) => ({
      name: CATEGORY_META[key].label,
      value: byCategory[key],
      color: CATEGORY_META[key].color
    }))
    .filter((d) => d.value > 0);

  return (
    <section className="relative rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5">
      {achieved ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <div className="absolute left-10 top-8 animate-pulse text-xl">🎉</div>
          <div className="absolute right-12 top-10 animate-pulse text-xl delay-200">✨</div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-2xl">🏆</div>
        </div>
      ) : null}

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-zinc-400">오늘 날짜</p>
            <h2 className="text-2xl font-bold text-white">{formatDateDot(dateKey)}</h2>
          </div>
          <div className="text-right">
            <p className="text-sm text-zinc-400">실제 업무 시간</p>
            <p className="text-3xl font-bold text-white">{formatHourMinute(workSeconds)}</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-sm text-zinc-300">
            <span>목표 {targetHours}시간 대비</span>
            <span>{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-zinc-700">
            <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
          <span>목표 시간 설정</span>
          <input
            type="number"
            min={1}
            max={24}
            value={targetHours}
            onChange={(e) => onChangeGoal(Math.max(1, Math.min(24, Number(e.target.value) || 8)))}
            className="w-16 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-right text-white"
          />
          <span>시간</span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <p className="text-sm text-zinc-400">오늘 총 시간</p>
            <p className="mt-1 text-xl font-semibold text-white">{formatHourMinute(totalSeconds)}</p>
            <p className="mt-3 text-sm text-zinc-300">{buildOneLineSummary(tasks)}</p>
          </div>

          <div className="h-56 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-2">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatHourMinute(v)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                오늘 기록이 쌓이면 분포가 표시됩니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
