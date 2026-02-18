"use client";

import { Task } from "@/types";
import { loadTasks } from "@/utils/storage";
import { CATEGORY_META } from "@/utils/summary";
import { formatHourMinute, toDateKey } from "@/utils/timeFormat";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type DayStat = {
  date: string;
  workSeconds: number;
};

function toHours(seconds: number) {
  return Math.round((seconds / 3600) * 100) / 100;
}

function shiftDateKey(dateKey: string, days: number) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [baseDate, setBaseDate] = useState(toDateKey(new Date()));

  useEffect(() => {
    setTasks(loadTasks());
    const storedDate = localStorage.getItem("tt_current_date");
    if (storedDate) setBaseDate(storedDate);
  }, []);

  const workTasks = useMemo(() => tasks.filter((t) => t.category !== "break"), [tasks]);

  const byDate = useMemo(() => {
    const map = new Map<string, number>();
    workTasks.forEach((task) => {
      map.set(task.date, (map.get(task.date) || 0) + task.duration);
    });
    return map;
  }, [workTasks]);

  const totalWorkSeconds = useMemo(() => workTasks.reduce((sum, t) => sum + t.duration, 0), [workTasks]);
  const activeDays = useMemo(() => byDate.size, [byDate]);
  const avgPerActiveDay = activeDays ? Math.floor(totalWorkSeconds / activeDays) : 0;

  const recent7 = useMemo<DayStat[]>(() => {
    const rows: DayStat[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = shiftDateKey(baseDate, -i);
      rows.push({ date: date.slice(5), workSeconds: byDate.get(date) || 0 });
    }
    return rows;
  }, [baseDate, byDate]);

  const avgRecent7 = useMemo(() => {
    const sum = recent7.reduce((acc, row) => acc + row.workSeconds, 0);
    return Math.floor(sum / 7);
  }, [recent7]);

  const byCategoryAvg = useMemo(() => {
    const rows = (Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>)
      .filter((c) => c !== "break")
      .map((category) => {
        const seconds = workTasks
          .filter((t) => t.category === category)
          .reduce((sum, t) => sum + t.duration, 0);
        return {
          name: CATEGORY_META[category].label,
          hours: activeDays ? toHours(seconds / activeDays) : 0,
          color: CATEGORY_META[category].color
        };
      });
    return rows;
  }, [workTasks, activeDays]);

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 md:px-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-zinc-400">대시보드</p>
            <h1 className="text-2xl font-bold text-white">평균 근무시간 정리</h1>
          </div>
          <Link href="/" className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm hover:bg-zinc-700">
            홈으로
          </Link>
        </header>

        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-400">전체 평균(기록일 기준)</p>
            <p className="mt-2 text-2xl font-bold text-white">{formatHourMinute(avgPerActiveDay)}</p>
          </article>
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-400">최근 7일 평균</p>
            <p className="mt-2 text-2xl font-bold text-white">{formatHourMinute(avgRecent7)}</p>
          </article>
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-400">누적 업무 시간</p>
            <p className="mt-2 text-2xl font-bold text-white">{formatHourMinute(totalWorkSeconds)}</p>
          </article>
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <p className="text-sm text-zinc-400">기록된 업무 일수</p>
            <p className="mt-2 text-2xl font-bold text-white">{activeDays}일</p>
          </article>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <h2 className="text-lg font-semibold text-white">최근 7일 업무 시간 (시간)</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recent7}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis dataKey="date" stroke="#a1a1aa" />
                  <YAxis stroke="#a1a1aa" />
                  <Tooltip
                    contentStyle={{ background: "#111827", border: "1px solid #3f3f46" }}
                    formatter={(v: number) => formatHourMinute(v)}
                  />
                  <Bar dataKey="workSeconds" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <h2 className="text-lg font-semibold text-white">카테고리별 일평균 업무 시간</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategoryAvg}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis dataKey="name" stroke="#a1a1aa" />
                  <YAxis stroke="#a1a1aa" />
                  <Tooltip
                    contentStyle={{ background: "#111827", border: "1px solid #3f3f46" }}
                    formatter={(v: number) => `${v}시간`}
                  />
                  <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                    {byCategoryAvg.map((row) => (
                      <Cell key={row.name} fill={row.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
