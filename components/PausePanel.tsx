"use client";

import { PauseDraft } from "@/types";
import { CATEGORY_META } from "@/utils/summary";
import { useEffect, useRef } from "react";

export default function PausePanel({
  open,
  draft,
  onChange,
  onContinue,
  onSave
}: {
  open: boolean;
  draft: PauseDraft;
  onChange: (next: PauseDraft) => void;
  onContinue: () => void;
  onSave: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => nameRef.current?.focus(), 120);
    }
  }, [open]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-3xl rounded-t-3xl border border-zinc-700 bg-zinc-900 p-5 transition-transform duration-300 ${
        open ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <h2 className="text-lg font-semibold text-white">업무 내용 기록</h2>
      <p className="mt-1 text-sm text-zinc-400">업무 이름만 입력해도 저장할 수 있어요.</p>

      <div className="mt-4 space-y-3">
        <input
          ref={nameRef}
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-white outline-none focus:border-blue-400"
          placeholder="업무 이름"
        />

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((key) => {
            const selected = draft.category === key;
            const item = CATEGORY_META[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ ...draft, category: key })}
                className={`rounded-xl border px-3 py-2 text-sm ${
                  selected
                    ? "border-white bg-zinc-700 text-white"
                    : "border-zinc-700 bg-zinc-800 text-zinc-300"
                }`}
              >
                {item.emoji} {item.label}
              </button>
            );
          })}
        </div>

        <textarea
          value={draft.memo}
          onChange={(e) => onChange({ ...draft, memo: e.target.value })}
          className="h-20 w-full rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-white outline-none focus:border-blue-400"
          placeholder="메모 (선택)"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onContinue}
          className="rounded-xl bg-zinc-700 px-4 py-3 font-semibold text-white hover:bg-zinc-600"
        >
          계속하기
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!draft.name.trim()}
          className="rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-white hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          저장 후 종료
        </button>
      </div>
    </div>
  );
}
