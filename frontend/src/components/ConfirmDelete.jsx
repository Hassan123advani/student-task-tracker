import { useState } from "react";
import Modal from "./Modal.jsx";

export default function ConfirmDelete({ tasks, onConfirm, onClose }) {
  const many = tasks.length > 1;
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setDeleting(true);
    setError("");
    try {
      await onConfirm(tasks);
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <Modal title={many ? `Delete ${tasks.length} done tasks?` : "Delete this task?"} onClose={onClose}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="confirm-text">
        {many ? "Every task marked as done" : <strong>{tasks[0].title}</strong>} will be removed.
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-quiet" onClick={onClose} disabled={deleting}>{many ? "Keep tasks" : "Keep task"}</button>
        <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
          {deleting ? "Deleting..." : many ? "Delete tasks" : "Delete task"}
        </button>
      </div>
    </Modal>
  );
}
