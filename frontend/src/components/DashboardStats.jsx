import { daysUntil, formatPart, nextDays } from "../utils/dates.js";

export default function DashboardStats({ tasks, loading }) {
  const pending = tasks.filter((task) => task.status === "Pending");
  const overdue = pending.filter((task) => daysUntil(task.dueDate) < 0).length;
  const done = tasks.length - pending.length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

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
      {overdue > 0 && <p className="overdue-note">{overdue} overdue</p>}

      <h2 className="stats-title">Next 7 days</h2>
      <ol className="week">
        {week.map(({ key, count }, i) => (
          <li key={key} className={count ? "day has-tasks" : "day"}>
            <span className="day-name">{i === 0 ? "Today" : formatPart(key, { weekday: "short" })}</span>
            <span className="day-date">{formatPart(key, { day: "numeric" })}</span>
            <span className="day-count" aria-label={`${count} due`}>{count || "·"}</span>
          </li>
        ))}
      </ol>

      <div className="progress-row">
        <label htmlFor="progress">{done} of {tasks.length} done</label>
        <span>{percent}%</span>
      </div>
      <progress id="progress" value={done} max={tasks.length || 1} />
    </section>
  );
}
