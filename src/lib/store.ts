import { ActionItem } from "./types";

const STORAGE_KEY = "action-tracker-items";

const defaultItems: ActionItem[] = [
  { id: "1", title: "Schedule team building event", description: "", assignee: "Bob", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "2", title: "Close the tickets", description: "", assignee: "JY", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "3", title: "Update the test manual", description: "", assignee: "Charmaine", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "4", title: "Set up cadence call", description: "", assignee: "John", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "5", title: "Share PPT", description: "", assignee: "Sarah", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "6", title: "Send Excel file", description: "", assignee: "John", dueDate: null, completed: false, priority: "medium", createdAt: new Date().toISOString() },
  { id: "7", title: "Review Q1 Financials", description: "", assignee: "Alice", dueDate: "2026-03-11", completed: false, priority: "high", createdAt: new Date().toISOString() },
  { id: "8", title: "Update Project Documentation", description: "", assignee: "Charlie", dueDate: "2026-03-14", completed: false, priority: "medium", createdAt: new Date().toISOString() },
];

export function loadItems(): ActionItem[] {
  if (typeof window === "undefined") return defaultItems;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  saveItems(defaultItems);
  return defaultItems;
}

export function saveItems(items: ActionItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

let idCounter = 100;
export function generateId(): string {
  return `item-${Date.now()}-${idCounter++}`;
}
