"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
} from "date-fns";
import { ActionItem, CalendarView as CalendarViewType } from "@/lib/types";

function CalendarDay({
  date,
  currentMonth,
  items,
  onEditItem,
}: {
  date: Date;
  currentMonth: Date;
  items: ActionItem[];
  onEditItem: (id: string) => void;
}) {
  const dateStr = format(date, "yyyy-MM-dd");
  const { isOver, setNodeRef } = useDroppable({
    id: `day-${dateStr}`,
    data: { date: dateStr },
  });
  const dayItems = items.filter((i) => i.dueDate === dateStr);
  const sameMonth = isSameMonth(date, currentMonth);
  const today = isToday(date);

  const priorityColors = {
    high: "bg-red-100 text-red-700",
    medium: "bg-blue-50 text-blue-700",
    low: "bg-green-50 text-green-700",
  };

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[90px] border border-gray-100 p-1.5 transition-colors ${
        !sameMonth ? "bg-gray-50/50" : ""
      } ${today ? "bg-blue-50" : ""} ${
        isOver ? "border-blue-500 bg-blue-50 shadow-[inset_0_0_0_2px_rgba(67,97,238,0.2)]" : ""
      }`}
    >
      <span
        className={`text-[13px] font-medium ${
          !sameMonth ? "text-gray-300" : today ? "font-bold text-blue-600" : "text-gray-500"
        }`}
      >
        {format(date, "d")}
      </span>
      <div className="mt-1 flex flex-col gap-0.5">
        {dayItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onEditItem(item.id)}
            title={`${item.title} - @${item.assignee}`}
            className={`flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
              priorityColors[item.priority]
            } ${item.completed ? "line-through opacity-40" : ""}`}
          >
            <span className="shrink-0 text-[10px]">○</span>
            <span className="flex-1 truncate font-medium">{item.title}</span>
            <span className="shrink-0 rounded bg-black/[0.06] px-1 py-px text-[10px] font-semibold">
              @{item.assignee.charAt(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CalendarPanel({
  items,
  currentDate,
  view,
  onNavigate,
  onViewChange,
  onEditItem,
}: {
  items: ActionItem[];
  currentDate: Date;
  view: CalendarViewType;
  onNavigate: (date: Date) => void;
  onViewChange: (view: CalendarViewType) => void;
  onEditItem: (id: string) => void;
}) {
  const goBack = () =>
    onNavigate(view === "week" ? subWeeks(currentDate, 1) : subMonths(currentDate, 1));
  const goNext = () =>
    onNavigate(view === "week" ? addWeeks(currentDate, 1) : addMonths(currentDate, 1));
  const goToday = () => onNavigate(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(view === "week" ? currentDate : monthStart);
  const calendarEnd = view === "week" ? endOfWeek(currentDate) : endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const scheduled = items.filter((i) => i.dueDate && !i.completed);

  // Agenda view
  if (view === "agenda") {
    return (
      <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4">
        <Toolbar
          view={view}
          onViewChange={onViewChange}
          onBack={goBack}
          onNext={goNext}
          onToday={goToday}
          label={format(currentDate, "MMMM yyyy")}
        />
        <div className="mt-4 flex-1 overflow-y-auto">
          {scheduled
            .sort((a, b) => (a.dueDate! > b.dueDate! ? 1 : -1))
            .map((item) => (
              <div
                key={item.id}
                className="flex cursor-pointer items-start gap-3 border-b border-gray-100 py-3.5 hover:bg-gray-50"
                onClick={() => onEditItem(item.id)}
              >
                <span className="text-lg text-gray-400">○</span>
                <div>
                  <div className="text-[15px] font-medium text-gray-900">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[13px] text-gray-400">
                    {format(new Date(item.dueDate + "T00:00:00"), "MMM d")} · @
                    {item.assignee}
                  </div>
                </div>
              </div>
            ))}
          {scheduled.length === 0 && (
            <div className="py-10 text-center text-gray-400">
              No upcoming actions
            </div>
          )}
        </div>
      </div>
    );
  }

  // Month / Week view
  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4">
      <Toolbar
        view={view}
        onViewChange={onViewChange}
        onBack={goBack}
        onNext={goNext}
        onToday={goToday}
        label={format(currentDate, "MMMM yyyy")}
      />
      <div className="mt-4 grid flex-1 grid-cols-7">
        {weekDays.map((d) => (
          <div
            key={d}
            className="py-2 text-center text-xs font-semibold tracking-wide text-gray-400"
          >
            {d}
          </div>
        ))}
        {days.map((day) => (
          <CalendarDay
            key={day.toISOString()}
            date={day}
            currentMonth={currentDate}
            items={items}
            onEditItem={onEditItem}
          />
        ))}
      </div>
    </div>
  );
}

function Toolbar({
  view,
  onViewChange,
  onBack,
  onNext,
  onToday,
  label,
}: {
  view: CalendarViewType;
  onViewChange: (v: CalendarViewType) => void;
  onBack: () => void;
  onNext: () => void;
  onToday: () => void;
  label: string;
}) {
  const views: CalendarViewType[] = ["month", "week", "agenda"];
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {[
          { label: "Today", onClick: onToday },
          { label: "Back", onClick: onBack },
          { label: "Next", onClick: onNext },
        ].map((btn) => (
          <button
            key={btn.label}
            onClick={btn.onClick}
            className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-[13px] font-medium text-gray-600 hover:bg-gray-50"
          >
            {btn.label}
          </button>
        ))}
        <span className="ml-2 text-base font-semibold text-gray-900">{label}</span>
      </div>
      <div className="flex overflow-hidden rounded-lg border border-gray-200">
        {views.map((v) => (
          <button
            key={v}
            onClick={() => onViewChange(v)}
            className={`border-r border-gray-200 px-3.5 py-1.5 text-[13px] font-medium last:border-r-0 ${
              view === v
                ? "bg-gray-900 text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
