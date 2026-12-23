import { useRef } from "react";

export default function Header({ theme, onToggleTheme, onExport, onClearDone, doneCount, taskCount, onAdd }) {
  const menu = useRef(null);
  const choose = (action) => () => {
    menu.current.open = false;
    action();
  };

  return (
    <header className="header">
      <div className="header-inner">
        <p className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Student Task Tracker</span>
        </p>
        <div className="header-actions">
          <details
            className="menu"
            ref={menu}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") event.currentTarget.open = false;
            }}
          >
            <summary className="btn btn-quiet">Options</summary>
            <div className="menu-list">
              <button type="button" onClick={choose(onToggleTheme)}>
                {theme === "dark" ? "Use light mode" : "Use dark mode"}
              </button>
              <button type="button" onClick={choose(onExport)} disabled={!taskCount}>Download as CSV</button>
              <button type="button" onClick={choose(onClearDone)} disabled={!doneCount}>
                Delete done tasks ({doneCount})
              </button>
              <p className="menu-hint">Shortcuts: <kbd>N</kbd> add, <kbd>/</kbd> search</p>
            </div>
          </details>
          <button type="button" className="btn btn-primary" onClick={onAdd}>Add task</button>
        </div>
      </div>
    </header>
  );
}
