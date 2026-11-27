import { StatusBadge } from '../common/Badges';
import { formatDate } from '../../utils/format';

export default function RecentTasks({ tasks, onOpen }) {
  return (
    <ul className="divide-y divide-slate-100">
      {tasks.map((t) => (
        <li key={t.id}>
          <button type="button" onClick={() => onOpen(t)} className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-slate-50">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-slate-900">{t.title}</span>
              <span className="block text-xs text-slate-500">
                {t.due_date ? `Due ${formatDate(t.due_date)}` : 'No due date'} &middot; {t.priority} priority
              </span>
            </span>
            <StatusBadge status={t.status} />
          </button>
        </li>
      ))}
    </ul>
  );
}
