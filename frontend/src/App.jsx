import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "./api/items.js";
import ConfirmDelete from "./components/ConfirmDelete.jsx";
import DashboardStats from "./components/DashboardStats.jsx";
import Header from "./components/Header.jsx";
import TaskBoard from "./components/TaskBoard.jsx";
import TaskCalendar from "./components/TaskCalendar.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import Toolbar, { VIEWS } from "./components/Toolbar.jsx";
import { todayKey } from "./utils/dates.js";
import { downloadCsv } from "./utils/exportCsv.js";
import { selectTasks, SORTS } from "./utils/selectTasks.js";
import { loadSetting, saveSetting } from "./utils/storage.js";
import { initialTheme, saveTheme } from "./utils/theme.js";

const NO_FILTERS = { search: "", status: "All", priority: "All", due: null };

/** The fields a new task is created from. */
const taskFields = ({ title, description, priority, dueDate, status }) => ({
  title,
  description,
  priority,
  dueDate,
  status,
});

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null); // { text, isError, undo }
  const [filters, setFilters] = useState(() => ({
    ...NO_FILTERS,
    sort: loadSetting("sort", Object.keys(SORTS)) ?? "due",
  }));
  const [view, setView] = useState(() => loadSetting("view", VIEWS) ?? "List");
  const [theme, setTheme] = useState(initialTheme);
  const [formTask, setFormTask] = useState(null); // null: closed, with id: editing, without: adding
  const [tasksToDelete, setTasksToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const searchRef = useRef(null);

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
    const timer = setTimeout(() => setMessage(null), message.undo ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    function handleKey(event) {
      const typing = event.target.closest?.("input, textarea, select, dialog");
      if (typing || document.querySelector("dialog[open]") || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setFormTask({});
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  function changeFilters(change) {
    setFilters((current) => ({ ...current, ...change }));
    if (change.sort) saveSetting("sort", change.sort);
  }

  function changeView(name) {
    setView(name);
    saveSetting("view", name);
    // The calendar picks its own day, so a day filter would only hide tasks.
    if (name === "Calendar") changeFilters({ due: null });
  }

  function changeDue(due) {
    changeFilters({ due });
    if (due && view === "Calendar") changeView("List");
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  }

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

  async function handleDelete(selected) {
    const results = await Promise.allSettled(selected.map((task) => api.deleteItem(task.id)));
    const deleted = selected.filter((_, i) => results[i].status === "fulfilled");
    const deletedIds = new Set(deleted.map((task) => task.id));
    setTasks((current) => current.filter((task) => !deletedIds.has(task.id)));

    const failed = results.find((result) => result.status === "rejected");
    if (failed && deleted.length === 0) throw failed.reason;
    setTasksToDelete(null);
    const text = deleted.length === 1 ? "Task deleted" : `${deleted.length} tasks deleted`;
    setMessage({
      text: failed ? `${text}, ${selected.length - deleted.length} could not be deleted` : text,
      isError: Boolean(failed),
      undo: deleted,
    });
  }

  async function handleUndo(deleted) {
    setMessage({ text: "Restoring..." });
    const results = await Promise.allSettled(deleted.map((task) => api.createItem(taskFields(task))));
    const restored = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
    const lost = deleted.filter((_, i) => results[i].status === "rejected");
    setTasks((current) => [...restored, ...current]);
    setMessage(
      lost.length
        ? { text: "Some tasks could not be restored", isError: true, undo: lost }
        : { text: restored.length === 1 ? "Task restored" : `${restored.length} tasks restored` },
    );
  }

  const visibleTasks = selectTasks(tasks, filters);
  const doneTasks = tasks.filter((task) => task.status === "Done");
  const ready = !loading && !loadError;
  const clearFilters = () => changeFilters(NO_FILTERS);
  const actions = {
    busyId,
    onToggle: handleToggle,
    onEdit: setFormTask,
    onDuplicate: (task) => setFormTask({ ...taskFields(task), status: "Pending" }),
    onDelete: (task) => setTasksToDelete([task]),
  };

  function renderTasks() {
    if (view === "Calendar") {
      return <TaskCalendar tasks={visibleTasks} onAddOn={(dueDate) => setFormTask({ dueDate })} {...actions} />;
    }
    if (tasks.length === 0) {
      return (
        <div className="notice">
          <h2>No tasks yet</h2>
          <p>Add your first assignment, quiz or lab to see it here.</p>
          <button type="button" className="btn btn-primary" onClick={() => setFormTask({})}>Add task</button>
        </div>
      );
    }
    if (visibleTasks.length === 0) {
      return (
        <div className="notice">
          <h2>No matching tasks</h2>
          <p>Try a different search, or clear the filters.</p>
          <button type="button" className="btn btn-quiet" onClick={clearFilters}>Show all tasks</button>
        </div>
      );
    }
    return view === "Board" ? (
      <TaskBoard tasks={visibleTasks} {...actions} />
    ) : (
      <TaskList tasks={visibleTasks} {...actions} />
    );
  }

  return (
    <>
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onExport={() => downloadCsv(visibleTasks, `tasks-${todayKey()}.csv`)}
        onClearDone={() => setTasksToDelete(doneTasks)}
        doneCount={doneTasks.length}
        taskCount={visibleTasks.length}
        onAdd={() => setFormTask({})}
      />
      <main className="layout">
        <DashboardStats tasks={tasks} loading={!ready} due={filters.due} onDue={changeDue} />

        <section className="tasks" aria-busy={loading}>
          <h1>Your tasks</h1>
          <Toolbar
            searchRef={searchRef}
            filters={filters}
            onChange={changeFilters}
            onClear={clearFilters}
            view={view}
            onView={changeView}
            counts={{ All: tasks.length, Pending: tasks.length - doneTasks.length, Done: doneTasks.length }}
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
          {ready && renderTasks()}
        </section>
      </main>

      {formTask && <TaskForm task={formTask} onSave={handleSave} onClose={() => setFormTask(null)} />}
      {tasksToDelete && (
        <ConfirmDelete tasks={tasksToDelete} onConfirm={handleDelete} onClose={() => setTasksToDelete(null)} />
      )}
      <div className="toast-area" aria-live="polite">
        {message && (
          <p className={message.isError ? "toast toast-error" : "toast"}>
            {message.text}
            {message.undo?.length > 0 && (
              <button type="button" onClick={() => handleUndo(message.undo)}>Undo</button>
            )}
          </p>
        )}
      </div>
    </>
  );
}
