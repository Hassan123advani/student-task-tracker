// Due dates are plain "YYYY-MM-DD" text, so they never shift between time zones.

export function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const todayKey = () => toDateKey(new Date());

export function nextDays(count) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) =>
    toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)),
  );
}

export function daysUntil(key) {
  return Math.round((parseDateKey(key) - parseDateKey(todayKey())) / 86_400_000);
}

export function describeDue(key) {
  const days = daysUntil(key);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days === -1) return "1 day overdue";
  if (days < 0) return `${-days} days overdue`;
  return `Due in ${days} days`;
}

export const formatPart = (key, options) => parseDateKey(key).toLocaleDateString("en-GB", options);
