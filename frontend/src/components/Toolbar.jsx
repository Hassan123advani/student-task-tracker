import { formatPart } from "../utils/dates.js";
import { SORTS } from "../utils/selectTasks.js";
import { PRIORITIES } from "../utils/validateTask.js";

const STATUS_FILTERS = ["All", "Pending", "Done"];
export const VIEWS = ["List", "Board", "Calendar"];

export default function Toolbar({ filters, onChange, onClear, view, onView, counts, searchRef }) {
  const { search, status, priority, due, sort } = filters;
  const filtered = search || status !== "All" || priority !== "All" || due;

  return (
    <div className="toolbar">
      <input
        ref={searchRef}
        type="search"
        className="search"
        placeholder="Search by title or description"
        aria-label="Search tasks"
        value={search}
        onChange={(event) => onChange({ search: event.target.value })}
      />
      <div className="filters" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((name) => (
          <button key={name} type="button" aria-pressed={status === name} onClick={() => onChange({ status: name })}>
            {name} <span className="filter-count">{counts[name]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar-row">
        <label className="select">
          <span>Priority</span>
          <select id="priority-filter" value={priority} onChange={(event) => onChange({ priority: event.target.value })}>
            <option value="All">Any</option>
            {[...PRIORITIES].reverse().map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="select">
          <span>Sort by</span>
          <select id="sort" value={sort} onChange={(event) => onChange({ sort: event.target.value })}>
            {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <div className="filters views" role="group" aria-label="View">
          {VIEWS.map((name) => (
            <button key={name} type="button" aria-pressed={view === name} onClick={() => onView(name)}>{name}</button>
          ))}
        </div>
      </div>

      {filtered && (
        <p className="active-filters">
          {due && (
            <strong>
              {due === "overdue" ? "Overdue tasks" : `Due ${formatPart(due, { weekday: "long", day: "numeric", month: "long" })}`}
            </strong>
          )}
          <button type="button" className="link-button" onClick={onClear}>Clear filters</button>
        </p>
      )}
    </div>
  );
}
