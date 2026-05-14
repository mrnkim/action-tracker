"use client";

import { format } from "date-fns";
import { ActionItem } from "@/lib/types";

export default function UpcomingPanel({
  items,
  onEditItem,
}: {
  items: ActionItem[];
  onEditItem: (id: string) => void;
}) {
  const scheduled = items
    .filter((i) => i.dueDate && !i.completed)
    .sort((a, b) => (a.dueDate! > b.dueDate! ? 1 : -1))
    .slice(0, 5);

  if (scheduled.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-xs font-bold tracking-wide text-gray-400">
        UPCOMING
      </h3>
      {scheduled.map((item) => (
        <div
          key={item.id}
          className="flex cursor-pointer items-start gap-2.5 border-b border-gray-100 py-2 last:border-b-0 hover:bg-gray-50"
          onClick={() => onEditItem(item.id)}
        >
          <span className="text-base leading-5 text-gray-400">○</span>
          <div>
            <div className="text-sm font-medium text-gray-900">{item.title}</div>
            <div className="mt-0.5 text-xs text-gray-400">
              {format(new Date(item.dueDate + "T00:00:00"), "MMM d")} · @{item.assignee}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
