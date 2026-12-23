import { daysUntil } from "./dates.js";

const RANK = { High: 0, Medium: 1, Low: 2 };
const byDue = (a, b) => a.dueDate.localeCompare(b.dueDate);

export const SORTS = {
  due: { label: "Due date", compare: byDue },
  priority: { label: "Priority", compare: (a, b) => RANK[a.priority] - RANK[b.priority] || byDue(a, b) },
  newest: { label: "Newest first", compare: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") },
  title: { label: "Title A to Z", compare: (a, b) => a.title.localeCompare(b.title) },
};

export const isOverdue = (task) => task.status === "Pending" && daysUntil(task.dueDate) < 0;

/** Applies the search and filters, then sorts. Pending tasks always come before finished ones. */
export function selectTasks(tasks, { search, status, priority, due, sort }) {
  const query = search.trim().toLowerCase();
  return tasks
    .filter(
      (task) =>
        (status === "All" || task.status === status) &&
        (priority === "All" || task.priority === priority) &&
        (!due || (due === "overdue" ? isOverdue(task) : task.dueDate === due)) &&
        `${task.title} ${task.description}`.toLowerCase().includes(query),
    )
    .sort((a, b) => (a.status === "Done") - (b.status === "Done") || SORTS[sort].compare(a, b));
}
