import { describeDue, formatPart } from "../utils/dates.js";
import { isOverdue } from "../utils/selectTasks.js";

export default function TaskCard({ task, busy, draggable = false, onToggle, onEdit, onDuplicate, onDelete }) {
  const done = task.status === "Done";
  const className = ["card", done && "is-done", isOverdue(task) && "is-overdue"].filter(Boolean).join(" ");

  return (
    <li
      className={className}
      draggable={draggable && !busy}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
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
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => onDuplicate(task)} aria-label={`Copy ${task.title}`}>
          Copy
        </button>
        <button type="button" className="btn btn-quiet btn-delete" disabled={busy} onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
