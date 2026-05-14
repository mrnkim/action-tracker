import { ActionItem } from "./types";
import { generateId } from "./store";

export function parseMinutes(text: string): ActionItem[] {
  const lines = text.split("\n").filter((l) => l.trim());
  const items: ActionItem[] = [];

  const actionPatterns = [
    /[-•*]\s*(.+?)(?:\s*[-–—]\s*@?(\w+))?$/,
    /(\d+)\.\s*(.+?)(?:\s*[-–—]\s*@?(\w+))?$/,
    /(?:action|todo|task|ai)[\s:]+(.+?)(?:\s*[-–—]\s*@?(\w+))?$/i,
    /(.+?)\s*\[(@?\w+)\]/,
    /(.+?)\s*\((@?\w+)\)/,
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.toLowerCase().startsWith("meeting") ||
      trimmed.toLowerCase().startsWith("date") ||
      trimmed.toLowerCase().startsWith("attendee") ||
      trimmed.toLowerCase().startsWith("action items")
    )
      continue;

    for (const pattern of actionPatterns) {
      const match = trimmed.match(pattern);
      if (match) {
        const isNumbered = pattern.source.startsWith("(\\d");
        const title = (isNumbered ? match[2] : match[1])
          .trim()
          .replace(/^@/, "");
        const assignee =
          (isNumbered ? match[3] : match[2])?.replace(/^@/, "").trim() ||
          "Unassigned";

        if (title.length > 2) {
          items.push({
            id: generateId(),
            title,
            description: "",
            assignee,
            dueDate: null,
            completed: false,
            priority: "medium",
            createdAt: new Date().toISOString(),
          });
        }
        break;
      }
    }
  }

  return items;
}

export const sampleMinutes = `Meeting Minutes - Project Sync
Date: March 12, 2026
Attendees: Alice, Bob, Charlie, Diana

Action Items:
- Prepare quarterly report - @Alice
- Update API documentation - @Bob
- Schedule client demo - @Charlie
- Review pull requests - @Diana
- Set up monitoring dashboard - @Bob`;
