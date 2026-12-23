import TaskCard from "./TaskCard.jsx";

export default function TaskList({ tasks, busyId, ...actions }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} busy={busyId === task.id} {...actions} />
      ))}
    </ul>
  );
}
