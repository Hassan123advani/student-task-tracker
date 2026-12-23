export const PRIORITIES = ["Low", "Medium", "High"];
export const STATUSES = ["Pending", "Done"];

/** Same rules as the server, so mistakes show up before a request is sent. */
export function validateTask({ title, description, dueDate }) {
  const errors = {};
  if (!title.trim()) errors.title = "Enter a title";
  else if (title.trim().length > 100) errors.title = "Keep the title to 100 characters or fewer";

  if (!description.trim()) errors.description = "Enter a short description";
  else if (description.trim().length > 500) errors.description = "Keep the description to 500 characters or fewer";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) errors.dueDate = "Pick a valid due date";
  return errors;
}
