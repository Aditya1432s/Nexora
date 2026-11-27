const HAS_TZ = /([zZ]|[+-]\d{2}:?\d{2})$/;

// The API returns ISO date-times. If one arrives without a timezone marker it is
// treated as UTC, which matches how this app sends dates (toISOString).
export function parseApiDate(value) {
  if (!value) return null;
  const d = new Date(HAS_TZ.test(value) ? value : `${value}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value) {
  const d = parseApiDate(value);
  return d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

export function formatDateTime(value) {
  const d = parseApiDate(value);
  return d
    ? d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '';
}

const pad = (n) => String(n).padStart(2, '0');

// API date-time -> value for <input type="datetime-local"> (local time)
export function toInputValue(value) {
  const d = parseApiDate(value);
  if (!d) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// <input type="datetime-local"> value -> ISO date-time string for the API
export function fromInputValue(value) {
  return value ? new Date(value).toISOString() : null;
}

export function isOverdue(task) {
  const d = parseApiDate(task.due_date);
  return Boolean(d && task.status !== 'Completed' && d < new Date());
}

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}
