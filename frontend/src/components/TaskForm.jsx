import { useState } from "react";
import { todayKey } from "../utils/dates.js";
import { PRIORITIES, STATUSES, validateTask } from "../utils/validateTask.js";
import Modal from "./Modal.jsx";

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

/** Adds a task, or edits one when `task` is given (the fields start filled in). */
export default function TaskForm({ task, onSave, onClose }) {
  const [values, setValues] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "Medium",
    dueDate: task?.dueDate ?? todayKey(),
    status: task?.status ?? "Pending",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange({ target }) {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    setFormError("");
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid].focus();
      return;
    }

    setSaving(true);
    try {
      await onSave({ ...values, title: values.title.trim(), description: values.description.trim() });
    } catch (error) {
      setErrors(error.fields ?? {});
      setFormError(error.message);
      setSaving(false);
    }
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <Modal title={task ? "Edit task" : "Add task"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {formError && <p className="form-error" role="alert">{formError}</p>}

        <Field id="title" label="Title" error={errors.title}>
          <input type="text" placeholder="Database assignment 3" autoFocus {...inputProps("title")} />
        </Field>
        <Field id="description" label="Description" error={errors.description}>
          <textarea rows="3" placeholder="What needs to be done?" {...inputProps("description")} />
        </Field>
        <div className="field-row">
          <Field id="dueDate" label="Due date" error={errors.dueDate}>
            <input type="date" {...inputProps("dueDate")} />
          </Field>
          <Field id="priority" label="Priority" error={errors.priority}>
            <select {...inputProps("priority")}>
              {PRIORITIES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </Field>
          <Field id="status" label="Status" error={errors.status}>
            <select {...inputProps("status")}>
              {STATUSES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </Field>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : task ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
