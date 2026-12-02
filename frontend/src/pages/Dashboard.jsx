
import { lazy, Suspense } from 'react';
import { CheckCircle2, CircleDashed, ListChecks, Loader, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import RecentTasks from '../components/dashboard/RecentTasks';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';

const StatusChart = lazy(() => import('../components/dashboard/StatusChart'));

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, error, reload, openForm } = useTasks();

  const counts = tasks.reduce(
    (acc, t) => ({ ...acc, [t.status]: (acc[t.status] || 0) + 1 }),
    {}
  );

  const recent = [...tasks]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? '';

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{today}</p>
      </div>

      {error ? (
        <div className="card">
          <ErrorState message={error} onRetry={reload} />
        </div>
      ) : (
        <>
          <section
            aria-label="Task totals"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              label="Total tasks"
              value={tasks.length}
              icon={ListChecks}
              tone="bg-slate-100 text-slate-700"
              loading={loading}
            />
            <StatCard
              label="Pending"
              value={counts.Pending || 0}
              icon={CircleDashed}
              tone="bg-amber-50 text-amber-700"
              loading={loading}
            />
            <StatCard
              label="In progress"
              value={counts['In Progress'] || 0}
              icon={Loader}
              tone="bg-blue-50 text-blue-700"
              loading={loading}
            />
            <StatCard
              label="Completed"
              value={counts.Completed || 0}
              icon={CheckCircle2}
              tone="bg-emerald-50 text-emerald-700"
              loading={loading}
            />
          </section>

          <div className="grid gap-6 lg:grid-cols-5">
            <section
              className="card lg:col-span-2"
              aria-labelledby="chart-title"
            >
              <h2
                id="chart-title"
                className="border-b border-slate-100 px-5 py-4 text-sm font-semibold text-slate-900"
              >
                Tasks by status
              </h2>

              <div className="p-5">
                {loading ? (
                  <div
                    className="mx-auto h-48 w-48 animate-pulse rounded-full bg-slate-100"
                    aria-label="Loading chart"
                  />
                ) : tasks.length === 0 ? (
                  <p className="py-12 text-center text-sm text-slate-500">
                    The chart appears once you have tasks.
                  </p>
                ) : (
                  <Suspense
                    fallback={
                      <div className="mx-auto h-48 w-48 animate-pulse rounded-full bg-slate-100" />
                    }
                  >
                    <StatusChart counts={counts} total={tasks.length} />
                  </Suspense>
                )}
              </div>
            </section>

            <section
              className="card lg:col-span-3"
              aria-labelledby="recent-title"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2
                  id="recent-title"
                  className="text-sm font-semibold text-slate-900"
                >
                  Recent tasks
                </h2>

                {tasks.length > 0 && (
                  <Link
                    to="/tasks"
                    className="text-sm font-medium text-brand-700 hover:underline"
                  >
                    View all
                  </Link>
                )}
              </div>

              {loading ? (
                <div className="space-y-3 p-5" aria-label="Loading tasks">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-10 animate-pulse rounded bg-slate-100"
                    />
                  ))}
                </div>
              ) : recent.length === 0 ? (
                <EmptyState
                  icon={ListChecks}
                  title="No tasks yet"
                  description="Create your first task to start tracking your work."
                  action={
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => openForm()}
                    >
                      <Plus className="h-4 w-4" />
                      Create a task
                    </button>
                  }
                />
              ) : (
                <RecentTasks tasks={recent} onOpen={openForm} />
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
