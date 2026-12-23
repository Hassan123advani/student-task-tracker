import TaskCard from "./TaskCard.jsx";

export default function TaskList({ tasks, total, busyId, onAdd, onClear, ...actions }) {
  if (total === 0) {
    return (
      <div className="notice">
        <h2>No tasks yet</h2>
        <p>Add your first assignment, quiz or lab to see it here.</p>
        <button type="button" className="btn btn-primary" onClick={onAdd}>Add task</button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="notice">
        <h2>No matching tasks</h2>
        <p>Try a different search or show all statuses.</p>
        <button type="button" className="btn btn-quiet" onClick={onClear}>Clear search and filter</button>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} busy={busyId === task.id} {...actions} />
      ))}
    </ul>
  );
}
