import { Category, Task } from "@/types";
import { formatDateDot, formatHourMinute } from "@/utils/timeFormat";

export const CATEGORY_META: Record<Category, { label: string; emoji: string; color: string }> = {
  focus: { label: "집중업무", emoji: "✅", color: "#3B82F6" },
  meeting: { label: "회의", emoji: "💬", color: "#10B981" },
  misc: { label: "자잘한업무", emoji: "🧩", color: "#F59E0B" },
  break: { label: "휴식", emoji: "☕", color: "#9CA3AF" }
};

export function aggregateByCategory(tasks: Task[]): Record<Category, number> {
  return tasks.reduce(
    (acc, task) => {
      acc[task.category] += task.duration;
      return acc;
    },
    { focus: 0, meeting: 0, misc: 0, break: 0 } as Record<Category, number>
  );
}

export function getWorkSeconds(tasks: Task[]) {
  return tasks.filter((t) => t.category !== "break").reduce((sum, t) => sum + t.duration, 0);
}

export function buildOneLineSummary(tasks: Task[]) {
  const byCategory = aggregateByCategory(tasks);
  const parts = (["focus", "meeting", "misc"] as Category[])
    .filter((c) => byCategory[c] > 0)
    .map((c) => `${CATEGORY_META[c].label} ${formatHourMinute(byCategory[c])}`);
  if (!parts.length) return "오늘은 아직 저장된 업무 기록이 없어요. 한 타이머만 시작해도 충분해요.";
  return `오늘 ${parts.join(", ")} 했어요! 💪`;
}

export function buildReportText(dateKey: string, tasks: Task[]) {
  const filtered = tasks.filter((t) => t.date === dateKey);
  const byCategory = aggregateByCategory(filtered);
  const workSeconds = getWorkSeconds(filtered);
  const lines: string[] = [`📅 ${formatDateDot(dateKey)} 업무 보고`];

  (["focus", "meeting", "misc", "break"] as Category[]).forEach((category) => {
    const group = filtered.filter((t) => t.category === category);
    if (!group.length) return;
    const meta = CATEGORY_META[category];
    lines.push(`${meta.emoji} ${meta.label}: ${formatHourMinute(byCategory[category])}`);
    group.forEach((task) => lines.push(`   - ${task.name}`));
  });

  lines.push(`⏱ 총 업무 시간: ${formatHourMinute(workSeconds)}`);
  return lines.join("\n");
}
