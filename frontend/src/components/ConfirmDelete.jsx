import { useState } from "react";
import Modal from "./Modal.jsx";

export default function ConfirmDelete({ task, onConfirm, onClose }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setDeleting(true);
    setError("");
    try {
      await onConfirm(task);
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <Modal title="Delete this task?" onClose={onClose}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="confirm-text"><strong>{task.title}</strong> will be removed permanently.</p>
      <div className="modal-actions">
        <button type="button" className="btn btn-quiet" onClick={onClose} disabled={deleting}>Keep task</button>
        <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
          {deleting ? "Deleting..." : "Delete task"}
        </button>
      </div>
    </Modal>
  );
}
