import { useMemo, useState } from 'react';
import { ListChecks, Plus, Search, SearchX } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskItem from '../components/tasks/TaskItem';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { useTasks } from '../context/TasksContext';
import { PRIORITIES, STATUSES } from '../utils/constants';
import { parseApiDate } from '../utils/format';
import { getErrorMessage } from '../utils/errors';

export default function Tasks() {
  const { tasks, loading, error, reload, update, remove, openForm } = useTasks();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState('newest');
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter(
      (t) =>
        (status === 'All' || t.status === status) &&
        (priority === 'All' || t.priority === priority) &&
        (!q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))
    );
    const time = (t) => parseApiDate(t.due_date)?.getTime() ?? Infinity;
    return list.sort((a, b) =>
      sort === 'due' ? time(a) - time(b) : new Date(b.created_at) - new Date(a.created_at)
    );
  }, [tasks, query, status, priority, sort]);

  const filtering = query.trim() || status !== 'All' || priority !== 'All';
  const clearFilters = () => { setQuery(''); setStatus('All'); setPriority('All'); };

  const changeStatus = async (task, next) => {
    if (next === task.status) return;
    setBusyId(task.id);
    try {
      await update(task.id, { status: next });
      toast.success(`Moved to ${next}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update the status.'));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setBusyId(toDelete.id);
    try {
      await remove(toDelete.id);
      toast.success('Task deleted.');
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the task.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            {loading ? 'Loading your tasks' : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} in total`}
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => openForm()}>
          <Plus className="h-4 w-4" aria-hidden="true" /> New task
        </button>
      </div>

      <div className="card">
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input type="search" className="input pl-9" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search tasks" />
          </div>
          <select className="input lg:w-40" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="input lg:w-40" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
            <option value="All">All priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select className="input lg:w-44" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
            <option value="newest">Newest first</option>
            <option value="due">Due date, soonest</option>
          </select>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading ? (
          <div className="space-y-3 p-5" aria-label="Loading tasks">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded bg-slate-100" />)}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Add a task with a priority and due date, then move it through Pending, In Progress and Completed."
            action={<button type="button" className="btn-primary" onClick={() => openForm()}><Plus className="h-4 w-4" /> Create a task</button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No tasks match your filters"
            description="Try a different search term or clear the filters."
            action={filtering && <button type="button" className="btn-secondary" onClick={clearFilters}>Clear filters</button>}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((t) => (
              <TaskItem key={t.id} task={t} busy={busyId === t.id} onEdit={openForm} onDelete={setToDelete} onStatusChange={changeStatus} />
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this task?"
        message={toDelete ? `"${toDelete.title}" will be permanently deleted. This can't be undone.` : ''}
        confirmLabel="Delete task"
        busy={Boolean(toDelete) && busyId === toDelete.id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
