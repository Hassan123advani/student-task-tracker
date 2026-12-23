import { useCallback, useEffect, useState } from "react";
import * as api from "./api/items.js";
import ConfirmDelete from "./components/ConfirmDelete.jsx";
import DashboardStats from "./components/DashboardStats.jsx";
import Header from "./components/Header.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import Toolbar from "./components/Toolbar.jsx";

/** Pending tasks first, soonest due at the top; finished tasks last. */
function sortTasks(tasks) {
  return [...tasks].sort(
    (a, b) => (a.status === "Done") - (b.status === "Done") || a.dueDate.localeCompare(b.dueDate),
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null); // { text, isError }
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [formTask, setFormTask] = useState(null); // null: closed, {}: adding, task: editing
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    // The free server sleeps when unused, so explain a long wait.
    const timer = setTimeout(() => setSlow(true), 4000);
    try {
      setTasks(await api.getItems());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      clearTimeout(timer);
      setSlow(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const replaceTask = (saved) =>
    setTasks((current) => current.map((task) => (task.id === saved.id ? saved : task)));

  async function handleSave(values) {
    if (formTask.id) {
      replaceTask(await api.updateItem(formTask.id, values));
      setMessage({ text: "Changes saved" });
    } else {
      const created = await api.createItem(values);
      setTasks((current) => [created, ...current]);
      setMessage({ text: "Task added" });
    }
    setFormTask(null);
  }

  async function handleToggle(task) {
    setBusyId(task.id);
    try {
      const saved = await api.setItemStatus(task.id, task.status === "Done" ? "Pending" : "Done");
      replaceTask(saved);
      setMessage({ text: `Marked as ${saved.status.toLowerCase()}` });
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(task) {
    await api.deleteItem(task.id);
    setTasks((current) => current.filter(({ id }) => id !== task.id));
    setTaskToDelete(null);
    setMessage({ text: "Task deleted" });
  }

  const query = search.trim().toLowerCase();
  const visibleTasks = sortTasks(
    tasks.filter(
      (task) =>
        (filter === "All" || task.status === filter) &&
        `${task.title} ${task.description}`.toLowerCase().includes(query),
    ),
  );
  const pendingCount = tasks.filter((task) => task.status === "Pending").length;
  const ready = !loading && !loadError;

  return (
    <>
      <Header onAdd={() => setFormTask({})} />
      <main className="layout">
        <DashboardStats tasks={tasks} loading={!ready} />

        <section className="tasks" aria-busy={loading}>
          <h1>Your tasks</h1>
          <Toolbar
            search={search}
            onSearch={setSearch}
            filter={filter}
            onFilter={setFilter}
            counts={{ All: tasks.length, Pending: pendingCount, Done: tasks.length - pendingCount }}
          />

          {loading && (
            <div className="notice" role="status">
              <span className="spinner" aria-hidden="true" />
              <h2>Loading...</h2>
              {slow && <p>The server is waking up. This can take up to a minute.</p>}
            </div>
          )}
          {!loading && loadError && (
            <div className="notice notice-error" role="alert">
              <h2>Your tasks didn't load</h2>
              <p>{loadError}</p>
              <button type="button" className="btn btn-primary" onClick={loadTasks}>Try again</button>
            </div>
          )}
          {ready && (
            <TaskList
              tasks={visibleTasks}
              total={tasks.length}
              busyId={busyId}
              onAdd={() => setFormTask({})}
              onClear={() => {
                setSearch("");
                setFilter("All");
              }}
              onToggle={handleToggle}
              onEdit={setFormTask}
              onDelete={setTaskToDelete}
            />
          )}
        </section>
      </main>

      {formTask && (
        <TaskForm task={formTask.id ? formTask : null} onSave={handleSave} onClose={() => setFormTask(null)} />
      )}
      {taskToDelete && (
        <ConfirmDelete task={taskToDelete} onConfirm={handleDelete} onClose={() => setTaskToDelete(null)} />
      )}
      <div className="toast-area" aria-live="polite">
        {message && <p className={message.isError ? "toast toast-error" : "toast"}>{message.text}</p>}
      </div>
    </>
  );
}
