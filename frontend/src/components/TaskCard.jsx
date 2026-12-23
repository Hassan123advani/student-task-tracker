import { daysUntil, describeDue, formatPart } from "../utils/dates.js";

export default function TaskCard({ task, busy, onToggle, onEdit, onDelete }) {
  const done = task.status === "Done";
  const overdue = !done && daysUntil(task.dueDate) < 0;

  return (
    <li className={`card${done ? " is-done" : ""}${overdue ? " is-overdue" : ""}`}>
      <time className="date-block" dateTime={task.dueDate}>
        <span className="date-day">{formatPart(task.dueDate, { day: "numeric" })}</span>
        <span>{formatPart(task.dueDate, { month: "short", year: "numeric" })}</span>
      </time>

      <div className="card-body">
        <h3>{task.title}</h3>
        <p className="card-description">{task.description}</p>
        <p className="card-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          <span className="due">{done ? "Done" : describeDue(task.dueDate)}</span>
        </p>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className={done ? "btn btn-quiet" : "btn btn-done"}
          disabled={busy}
          onClick={() => onToggle(task)}
        >
          {done ? "Mark pending" : "Mark done"}
        </button>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
          Edit
        </button>
        <button type="button" className="btn btn-quiet btn-delete" disabled={busy} onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
