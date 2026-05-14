"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CalendarPlus, Plus, Sparkles } from "lucide-react";
import { ActionItem, CalendarView } from "@/lib/types";
import { loadItems, saveItems } from "@/lib/store";
import InboxPanel from "@/components/InboxPanel";
import CalendarPanel from "@/components/CalendarView";
import UpcomingPanel from "@/components/UpcomingPanel";
import NewActionModal from "@/components/NewActionModal";
import ExtractMinutesModal from "@/components/ExtractMinutesModal";
import EditActionModal from "@/components/EditActionModal";

export default function Home() {
  const [items, setItems] = useState<ActionItem[]>(loadItems);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [activeItem, setActiveItem] = useState<ActionItem | null>(null);
  const [showNewAction, setShowNewAction] = useState(false);
  const [showExtract, setShowExtract] = useState(false);
  const [editingItem, setEditingItem] = useState<ActionItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const updateItems = useCallback(
    (updater: (prev: ActionItem[]) => ActionItem[]) => {
      setItems((prev) => {
        const next = updater(prev);
        saveItems(next);
        return next;
      });
    },
    []
  );

  const handleDragStart = (event: DragStartEvent) => {
    const item = event.active.data.current?.item as ActionItem | undefined;
    setActiveItem(item ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveItem(null);
    const { active, over } = event;
    if (!over) return;

    const overId = String(over.id);
    if (!overId.startsWith("day-")) return;

    const dateStr = overId.replace("day-", "");
    const itemId = String(active.id);

    updateItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, dueDate: dateStr } : item
      )
    );
  };

  const handleEditItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item) setEditingItem(item);
  };

  const handleSaveItem = (updated: ActionItem) => {
    updateItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteItem = (id: string) => {
    updateItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <CalendarPlus size={24} className="text-blue-600" />
            <div>
              <h1 className="text-lg font-bold text-gray-900">Action Tracker</h1>
              <p className="text-[13px] text-gray-400">
                Manage and schedule meeting outcomes
              </p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={() => setShowExtract(true)}
              className="flex items-center gap-1.5 rounded-lg border-[1.5px] border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
            >
              <Sparkles size={16} /> Extract from Minutes
            </button>
            <button
              onClick={() => setShowNewAction(true)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={16} /> New Action
            </button>
          </div>
        </header>

        {/* Main */}
        <div className="flex flex-1 gap-5 overflow-hidden p-5">
          <div className="flex w-[320px] shrink-0 flex-col gap-4">
            <InboxPanel items={items} onEditItem={handleEditItem} />
            <UpcomingPanel items={items} onEditItem={handleEditItem} />
          </div>
          <div className="min-w-0 flex-1">
            <CalendarPanel
              items={items}
              currentDate={currentDate}
              view={view}
              onNavigate={setCurrentDate}
              onViewChange={setView}
              onEditItem={handleEditItem}
            />
          </div>
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {activeItem && (
            <div className="w-[280px] rounded-lg border border-blue-500 bg-white px-3.5 py-3 shadow-lg shadow-blue-500/20">
              <div className="text-sm font-medium text-gray-900">
                {activeItem.title}
              </div>
              <div className="mt-1 text-xs text-gray-400">
                @{activeItem.assignee}
              </div>
            </div>
          )}
        </DragOverlay>
      </div>

      {showNewAction && (
        <NewActionModal
          onClose={() => setShowNewAction(false)}
          onAdd={(item) => updateItems((prev) => [...prev, item])}
        />
      )}
      {showExtract && (
        <ExtractMinutesModal
          onClose={() => setShowExtract(false)}
          onExtract={(newItems) => updateItems((prev) => [...prev, ...newItems])}
        />
      )}
      {editingItem && (
        <EditActionModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveItem}
          onDelete={handleDeleteItem}
        />
      )}
    </DndContext>
  );
}
