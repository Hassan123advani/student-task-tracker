import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "../config/firebase.js";
import { validateItem } from "../validators/item.validator.js";

const COLLECTION = "tasks";
const NOT_FOUND = { message: "Task not found" };

const tasks = () => getDb().collection(COLLECTION);

/** Converts a Firestore document into the JSON the API returns. */
function toItem(doc) {
  const { createdAt, updatedAt, ...fields } = doc.data();
  return {
    id: doc.id,
    ...fields,
    createdAt: createdAt?.toDate().toISOString() ?? null,
    updatedAt: updatedAt?.toDate().toISOString() ?? null,
  };
}

/** Finds a task by id, or returns null when it doesn't exist. */
async function findTask(id) {
  // Firestore ids can't contain slashes; anything unusual can't be one of ours.
  if (!/^[\w-]{1,128}$/.test(id)) return null;
  const doc = await tasks().doc(id).get();
  return doc.exists ? doc : null;
}

function sendValidationErrors(res, errors) {
  res.status(400).json({ message: Object.values(errors).join(". "), errors });
}

// GET /api/items
export async function getItems(req, res, next) {
  try {
    const snapshot = await tasks().orderBy("createdAt", "desc").get();
    res.status(200).json(snapshot.docs.map(toItem));
  } catch (err) {
    next(err);
  }
}

// GET /api/items/:id
export async function getItem(req, res, next) {
  try {
    const doc = await findTask(req.params.id);
    if (!doc) return res.status(404).json(NOT_FOUND);
    res.status(200).json(toItem(doc));
  } catch (err) {
    next(err);
  }
}

// POST /api/items
export async function createItem(req, res, next) {
  try {
    // A new task starts as Pending unless the client says otherwise.
    const { data, errors } = validateItem({ status: "Pending", ...req.body });
    if (Object.keys(errors).length > 0) return sendValidationErrors(res, errors);

    const now = FieldValue.serverTimestamp();
    const ref = await tasks().add({ ...data, createdAt: now, updatedAt: now });
    res.status(201).json(toItem(await ref.get()));
  } catch (err) {
    next(err);
  }
}

/** Shared by PUT (every field required) and PATCH (only the fields sent). */
async function saveChanges(req, res, next, { partial }) {
  try {
    const { data, errors } = validateItem(req.body, { partial });
    if (Object.keys(errors).length > 0) return sendValidationErrors(res, errors);

    const doc = await findTask(req.params.id);
    if (!doc) return res.status(404).json(NOT_FOUND);

    await doc.ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    res.status(200).json(toItem(await doc.ref.get()));
  } catch (err) {
    next(err);
  }
}

// PUT /api/items/:id
export const updateItem = (req, res, next) => saveChanges(req, res, next, { partial: false });

// PATCH /api/items/:id
export const patchItem = (req, res, next) => saveChanges(req, res, next, { partial: true });

// DELETE /api/items/:id
export async function deleteItem(req, res, next) {
  try {
    const doc = await findTask(req.params.id);
    if (!doc) return res.status(404).json(NOT_FOUND);

    await doc.ref.delete();
    res.status(200).json({ message: "Task deleted", id: doc.id });
  } catch (err) {
    next(err);
  }
}
