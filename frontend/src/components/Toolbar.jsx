const FILTERS = ["All", "Pending", "Done"];

export default function Toolbar({ search, onSearch, filter, onFilter, counts }) {
  return (
    <div className="toolbar">
      <input
        type="search"
        className="search"
        placeholder="Search by title or description"
        aria-label="Search tasks"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <div className="filters" role="group" aria-label="Filter by status">
        {FILTERS.map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => onFilter(name)}>
            {name} <span className="filter-count">{counts[name]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
