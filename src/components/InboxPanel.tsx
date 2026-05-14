"use client";

import { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Inbox } from "lucide-react";
import { ActionItem } from "@/lib/types";

function DraggableTask({
  item,
  onEdit,
}: {
  item: ActionItem;
  onEdit: (id: string) => void;
}) {
  const dragStartPos = useRef<{ x: number; y: number } | null>(null);
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.id,
      data: { item },
    });

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    listeners?.onPointerDown?.(e as never);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!dragStartPos.current) return;
    const dx = Math.abs(e.clientX - dragStartPos.current.x);
    const dy = Math.abs(e.clientY - dragStartPos.current.y);
    // Only open edit if it wasn't a drag (moved less than 5px)
    if (dx < 5 && dy < 5) {
      onEdit(item.id);
    }
    dragStartPos.current = null;
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
      }}
      {...attributes}
      {...listeners}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className="cursor-grab rounded-lg border border-gray-200 bg-white px-3.5 py-3 transition-shadow hover:border-gray-300 hover:shadow-sm active:cursor-grabbing"
    >
      <div className="text-sm font-medium text-gray-900">{item.title}</div>
      <div className="mt-1 text-xs text-gray-400">@{item.assignee}</div>
    </div>
  );
}

export default function InboxPanel({
  items,
  onEditItem,
}: {
  items: ActionItem[];
  onEditItem: (id: string) => void;
}) {
  const unscheduled = items.filter((i) => !i.dueDate && !i.completed);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2 text-gray-600">
        <Inbox size={18} />
        <h2 className="flex-1 text-[15px] font-semibold">
          Inbox (Unscheduled)
        </h2>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-500">
          {unscheduled.length}
        </span>
      </div>
      <div className="flex max-h-[400px] flex-col gap-2 overflow-y-auto">
        {unscheduled.map((item) => (
          <DraggableTask key={item.id} item={item} onEdit={onEditItem} />
        ))}
      </div>
      <div className="mt-3 text-center text-xs text-gray-400">
        Drag items to the calendar to schedule them
      </div>
    </div>
  );
}
