import { PRIORITY_STYLES, STATUS_STYLES } from '../../utils/constants';

const base = 'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';

export function StatusBadge({ status }) {
  return <span className={`${base} ${STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-700 ring-slate-200'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`${base} ${PRIORITY_STYLES[priority] ?? 'bg-slate-100 text-slate-700 ring-slate-200'}`}>{priority}</span>;
}
