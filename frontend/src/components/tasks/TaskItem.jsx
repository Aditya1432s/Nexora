import { CalendarClock, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../common/Badges';
import { STATUSES } from '../../utils/constants';
import { formatDateTime, isOverdue } from '../../utils/format';

export default function TaskItem({ task, busy, onEdit, onDelete, onStatusChange }) {
  const overdue = isOverdue(task);
  const due = formatDateTime(task.due_date);
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${task.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
          {task.title}
        </p>
        {task.description && <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{task.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          {due && (
            <span className={`inline-flex items-center gap-1 text-xs ${overdue ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {overdue ? 'Overdue: ' : 'Due '}
              {due}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <select
          className="input !w-auto !py-1.5 text-xs"
          value={task.status}
          disabled={busy}
          onChange={(e) => onStatusChange(task, e.target.value)}
          aria-label={`Status for ${task.title}`}
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" onClick={() => onEdit(task)} disabled={busy} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50" aria-label={`Edit ${task.title}`}>
          <Pencil className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onDelete(task)} disabled={busy} className="rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50" aria-label={`Delete ${task.title}`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
