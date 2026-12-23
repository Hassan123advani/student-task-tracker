export default function Header({ onAdd }) {
  return (
    <header className="header">
      <div className="header-inner">
        <p className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          Student Task Tracker
        </p>
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          Add task
        </button>
      </div>
    </header>
  );
}
