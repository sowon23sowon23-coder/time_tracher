"use client";

import { Task } from "@/types";
import { buildReportText } from "@/utils/summary";
import { useMemo, useState } from "react";

export default function ReportCopy({
  dateKey,
  tasks
}: {
  dateKey: string;
  tasks: Task[];
}) {
  const [status, setStatus] = useState("");
  const text = useMemo(() => buildReportText(dateKey, tasks), [dateKey, tasks]);

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("복사 완료");
    } catch {
      setStatus("복사 실패");
    }
  }

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold text-white">보고용 요약 복사</h3>
        <button
          type="button"
          onClick={copyReport}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
        >
          오늘 업무 요약 복사
        </button>
      </div>
      {status ? <p className="mt-2 text-sm text-zinc-300">{status}</p> : null}
      <pre className="mt-4 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-300">
        {text}
      </pre>
    </section>
  );
}
