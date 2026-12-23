import { useState } from "react";
import { STATUSES } from "../utils/validateTask.js";
import TaskCard from "./TaskCard.jsx";

/** Two columns. Dropping a card in the other column changes its status. */
export default function TaskBoard({ tasks, busyId, onToggle, ...actions }) {
  const [over, setOver] = useState(null);

  function handleDrop(event, status) {
    event.preventDefault();
    setOver(null);
    const task = tasks.find(({ id }) => id === event.dataTransfer.getData("text/plain"));
    if (task && task.status !== status) onToggle(task);
  }

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const column = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            className={over === status ? "column is-over" : "column"}
            aria-label={`${status} tasks`}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(status);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOver(null);
            }}
            onDrop={(event) => handleDrop(event, status)}
          >
            <h2>{status} <span className="filter-count">{column.length}</span></h2>
            <ul className="task-list">
              {column.map((task) => (
                <TaskCard key={task.id} task={task} busy={busyId === task.id} draggable onToggle={onToggle} {...actions} />
              ))}
            </ul>
            {column.length === 0 && <p className="column-empty">Drag a task here to mark it {status.toLowerCase()}.</p>}
          </section>
        );
      })}
    </div>
  );
}
