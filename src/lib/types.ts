export interface ActionItem {
  id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string | null; // 'YYYY-MM-DD' or null if unscheduled
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: string;
}

export type CalendarView = "month" | "week" | "agenda";
