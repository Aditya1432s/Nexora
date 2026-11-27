// Values come straight from the OpenAPI enums.
export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

export const STATUS_COLORS = {
  Pending: '#D99A1E',
  'In Progress': '#3B6FE0',
  Completed: '#12896F',
};

export const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  'In Progress': 'bg-blue-50 text-blue-800 ring-blue-200',
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};

export const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 ring-rose-200',
  Medium: 'bg-slate-100 text-slate-700 ring-slate-200',
  Low: 'bg-slate-50 text-slate-500 ring-slate-200',
};
