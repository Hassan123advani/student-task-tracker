export const PRIORITIES = ["Low", "Medium", "High"];
export const STATUSES = ["Pending", "Done"];

/** True for a real calendar date written as YYYY-MM-DD (rejects 2026-02-30). */
function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function checkText(label, max) {
  return (value) => {
    if (typeof value !== "string" || !value.trim()) return `${label} is required`;
    if (value.trim().length > max) return `${label} must be ${max} characters or fewer`;
    return null;
  };
}

function checkOneOf(label, options) {
  return (value) => (options.includes(value) ? null : `${label} must be one of: ${options.join(", ")}`);
}

// One rule per field. Each returns an error message, or null when valid.
const rules = {
  title: checkText("Title", 100),
  description: checkText("Description", 500),
  priority: checkOneOf("Priority", PRIORITIES),
  dueDate: (value) => (isRealDate(value) ? null : "Due date must be a valid date (YYYY-MM-DD)"),
  status: checkOneOf("Status", STATUSES),
};

/**
 * Validates a request body and keeps only the known fields.
 * @param {unknown} body
 * @param {{ partial?: boolean }} options partial: check only the fields that were sent (PATCH)
 * @returns {{ data: object, errors: Record<string, string> }}
 */
export function validateItem(body, { partial = false } = {}) {
  const input = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const data = {};
  const errors = {};

  for (const [field, check] of Object.entries(rules)) {
    if (partial && input[field] === undefined) continue;

    const error = check(input[field]);
    if (error) errors[field] = error;
    else data[field] = typeof input[field] === "string" ? input[field].trim() : input[field];
  }

  if (partial && Object.keys(data).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "Send at least one field to update";
  }

  return { data, errors };
}
