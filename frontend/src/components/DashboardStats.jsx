import { formatPart, nextDays } from "../utils/dates.js";
import { isOverdue } from "../utils/selectTasks.js";
import { PRIORITIES } from "../utils/validateTask.js";

export default function DashboardStats({ tasks, loading, due, onDue }) {
  const pending = tasks.filter((task) => task.status === "Pending");
  const overdue = pending.filter(isOverdue).length;
  const done = tasks.length - pending.length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const toggleDue = (value) => onDue(due === value ? null : value);

  const week = nextDays(7).map((key) => ({
    key,
    count: pending.filter((task) => task.dueDate === key).length,
  }));

  return (
    <section className="stats" aria-label="Summary">
      <p className="pending">
        <strong className="pending-count">{loading ? "–" : pending.length}</strong>
        <span>{pending.length === 1 ? "pending task" : "pending tasks"}</span>
      </p>
      {overdue > 0 && (
        <button
          type="button"
          className="overdue-note"
          aria-pressed={due === "overdue"}
          onClick={() => toggleDue("overdue")}
        >
          {overdue} overdue
        </button>
      )}

      <h2 className="stats-title">Next 7 days</h2>
      <ol className="week">
        {week.map(({ key, count }, i) => (
          <li key={key}>
            <button
              type="button"
              className={count ? "day has-tasks" : "day"}
              aria-pressed={due === key}
              aria-label={`${formatPart(key, { weekday: "long", day: "numeric", month: "long" })}, ${count} due`}
              onClick={() => toggleDue(key)}
            >
              <span className="day-name">{i === 0 ? "Today" : formatPart(key, { weekday: "short" })}</span>
              <span className="day-date">{formatPart(key, { day: "numeric" })}</span>
              <span className="day-count">{count || "·"}</span>
            </button>
          </li>
        ))}
      </ol>

      <h2 className="stats-title">Pending by priority</h2>
      <dl className="breakdown">
        {[...PRIORITIES].reverse().map((name) => {
          const count = pending.filter((task) => task.priority === name).length;
          return (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <span className="bar"><span style={{ width: `${pending.length ? (count / pending.length) * 100 : 0}%` }} /></span>
                {count}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="progress-row">
        <label htmlFor="progress">{done} of {tasks.length} done</label>
        <span>{percent}%</span>
      </div>
      <progress id="progress" value={done} max={tasks.length || 1} />
    </section>
  );
}
