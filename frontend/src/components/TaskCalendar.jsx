import { useState } from "react";
import { formatPart, parseDateKey, todayKey, toDateKey } from "../utils/dates.js";
import TaskCard from "./TaskCard.jsx";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Six weeks starting on the Monday on or before the 1st, so every month fits. */
function monthDays(monthKey) {
  const first = parseDateKey(monthKey);
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) =>
    toDateKey(new Date(first.getFullYear(), first.getMonth(), 1 - offset + i)),
  );
}

export default function TaskCalendar({ tasks, busyId, onAddOn, ...actions }) {
  const today = todayKey();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(`${today.slice(0, 7)}-01`);
  const dayTasks = tasks.filter((task) => task.dueDate === selected);

  function moveMonth(step) {
    const date = parseDateKey(month);
    setMonth(toDateKey(new Date(date.getFullYear(), date.getMonth() + step, 1)));
  }

  return (
    <div className="calendar">
      <div className="calendar-head">
        <h2 aria-live="polite">{formatPart(month, { month: "long", year: "numeric" })}</h2>
        <button type="button" className="btn btn-quiet" onClick={() => moveMonth(-1)}>Previous</button>
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => {
            setMonth(`${today.slice(0, 7)}-01`);
            setSelected(today);
          }}
        >
          Today
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => moveMonth(1)}>Next</button>
      </div>

      <div className="month">
        {WEEKDAYS.map((name) => <span key={name} className="weekday" aria-hidden="true">{name}</span>)}
        {monthDays(month).map((key) => {
          const due = tasks.filter((task) => task.dueDate === key);
          const outside = key.slice(0, 7) !== month.slice(0, 7);
          return (
            <button
              key={key}
              type="button"
              className={`cell${outside ? " is-outside" : ""}${key === today ? " is-today" : ""}`}
              aria-pressed={key === selected}
              aria-label={`${formatPart(key, { weekday: "long", day: "numeric", month: "long" })}, ${due.length} tasks`}
              onClick={() => setSelected(key)}
            >
              <span className="cell-date">{formatPart(key, { day: "numeric" })}</span>
              {due.slice(0, 2).map((task) => (
                <span
                  key={task.id}
                  className={`chip priority-${task.priority.toLowerCase()}${task.status === "Done" ? " chip-done" : ""}`}
                >
                  {task.title}
                </span>
              ))}
              {due.length > 2 && <span className="chip-more">+{due.length - 2}</span>}
            </button>
          );
        })}
      </div>

      <div className="day-head">
        <h2>{formatPart(selected, { weekday: "long", day: "numeric", month: "long" })}</h2>
        <button type="button" className="btn btn-quiet" onClick={() => onAddOn(selected)}>Add task on this day</button>
      </div>
      {dayTasks.length === 0 ? (
        <p className="day-empty">Nothing due on this day.</p>
      ) : (
        <ul className="task-list">
          {dayTasks.map((task) => (
            <TaskCard key={task.id} task={task} busy={busyId === task.id} {...actions} />
          ))}
        </ul>
      )}
    </div>
  );
}
