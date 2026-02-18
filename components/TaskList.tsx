"use client";

import { Category, Task } from "@/types";
import { CATEGORY_META } from "@/utils/summary";
import { formatDuration } from "@/utils/timeFormat";
import { useMemo, useState } from "react";

type TaskEditState = {
  name: string;
  category: Category;
  memo: string;
};

export default function TaskList({
  dateKey,
  tasks,
  onDateChange,
  onUpdateTask,
  onDeleteTask
}: {
  dateKey: string;
  tasks: Task[];
  onDateChange: (dateKey: string) => void;
  onUpdateTask: (id: string, patch: Partial<Pick<Task, "name" | "category" | "memo">>) => void;
  onDeleteTask: (id: string) => void;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TaskEditState>({ name: "", category: "focus", memo: "" });

  const sorted = useMemo(
    () =>
      [...tasks]
        .filter((t) => t.date === dateKey)
        .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()),
    [tasks, dateKey]
  );

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-white">업무 기록 목록</h3>
          <p className="text-sm text-zinc-400">타임라인 형태로 확인하고 수정할 수 있습니다.</p>
        </div>
        <input
          type="date"
          value={dateKey}
          onChange={(e) => onDateChange(e.target.value)}
          className="rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
        />
      </div>

      <div className="space-y-3">
        {!sorted.length ? (
          <p className="rounded-2xl border border-dashed border-zinc-700 p-4 text-sm text-zinc-500">
            선택한 날짜의 기록이 없습니다.
          </p>
        ) : null}

        {sorted.map((task) => {
          const meta = CATEGORY_META[task.category];
          const isEditing = editId === task.id;
          return (
            <article key={task.id} className="animate-rise rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
              <div className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                <div className="flex-1">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white"
                      />
                      <select
                        value={editForm.category}
                        onChange={(e) =>
                          setEditForm({ ...editForm, category: e.target.value as Category })
                        }
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white"
                      >
                        {(Object.keys(CATEGORY_META) as Category[]).map((c) => (
                          <option key={c} value={c}>
                            {CATEGORY_META[c].label}
                          </option>
                        ))}
                      </select>
                      <textarea
                        value={editForm.memo}
                        onChange={(e) => setEditForm({ ...editForm, memo: e.target.value })}
                        className="h-20 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-lg bg-blue-500 px-3 py-2 text-sm font-semibold text-white"
                          onClick={() => {
                            if (!editForm.name.trim()) return;
                            onUpdateTask(task.id, {
                              name: editForm.name.trim(),
                              category: editForm.category,
                              memo: editForm.memo.trim()
                            });
                            setEditId(null);
                          }}
                        >
                          저장
                        </button>
                        <button
                          type="button"
                          className="rounded-lg bg-zinc-700 px-3 py-2 text-sm font-semibold text-white"
                          onClick={() => setEditId(null)}
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base font-semibold text-white">{task.name}</h4>
                        <span className="text-sm font-medium text-zinc-300">{formatDuration(task.duration)}</span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-400">
                        {meta.emoji} {meta.label}
                      </p>
                      {task.memo ? <p className="mt-2 text-sm text-zinc-300">{task.memo}</p> : null}
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditId(task.id);
                            setEditForm({ name: task.name, category: task.category, memo: task.memo });
                          }}
                          className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="rounded-lg border border-rose-700 px-3 py-1.5 text-sm text-rose-300"
                        >
                          삭제
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
