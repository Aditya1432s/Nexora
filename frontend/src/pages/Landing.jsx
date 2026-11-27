import { Link } from 'react-router-dom';
import { BarChart3, CalendarClock, ListChecks, LockKeyhole, Sparkles, Flag } from 'lucide-react';
import Logo from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: ListChecks, title: 'Tasks in one place', text: 'Create, edit and delete tasks, and search or filter them by status and priority.' },
  { icon: Flag, title: 'Clear priorities', text: 'Mark every task High, Medium or Low so the important work stands out.' },
  { icon: CalendarClock, title: 'Due dates that show up', text: 'Set a date and time, and see overdue work flagged in your list.' },
  { icon: BarChart3, title: 'A dashboard from your data', text: 'Totals and a status chart are calculated from your own tasks.' },
  { icon: LockKeyhole, title: 'Private to your account', text: 'Sign in with your email and password. Your tasks stay behind your login.' },
  { icon: Sparkles, title: 'AI assistant, coming', text: 'A Slack AI Assistant is in development. It is not available yet.' },
];

const LANES = [
  { name: 'Pending', dot: 'bg-amber-400', bars: ['w-4/5', 'w-3/5', 'w-2/3'] },
  { name: 'In Progress', dot: 'bg-blue-400', bars: ['w-3/4', 'w-1/2'] },
  { name: 'Completed', dot: 'bg-brand-400', bars: ['w-2/3', 'w-4/5', 'w-1/2', 'w-3/5'] },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link to="/" aria-label="Nexora home"><Logo /></Link>
          <nav className="flex items-center gap-2 sm:gap-6" aria-label="Primary">
            <a href="#features" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:block">Features</a>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Sign in</Link>
                <Link to="/register" className="btn-primary">Get started</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-ink-900 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
            <div>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
                Know what's next, what's moving, and what's done.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
                Nexora keeps your tasks, priorities and deadlines in one workspace, with an AI assistant on the way.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn bg-brand-500 px-6 py-3 text-ink-950 hover:bg-brand-400">
                  {isAuthenticated ? 'Open dashboard' : 'Create a free account'}
                </Link>
                {!isAuthenticated && <Link to="/login" className="btn border border-ink-600 px-6 py-3 text-white hover:bg-ink-800">Sign in</Link>}
              </div>
            </div>

            <div className="rounded-2xl border border-ink-600 bg-ink-800 p-4" role="img" aria-label="Illustration of a task board with Pending, In Progress and Completed columns">
              <div className="grid grid-cols-3 gap-3">
                {LANES.map((lane) => (
                  <div key={lane.name} className="rounded-xl bg-ink-700/60 p-3">
                    <p className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-300">
                      <span className={`h-2 w-2 rounded-full ${lane.dot}`} />{lane.name}
                    </p>
                    <div className="space-y-2">
                      {lane.bars.map((w, i) => (
                        <div key={i} className="rounded-lg bg-ink-600/70 p-2.5">
                          <div className={`h-2 rounded bg-slate-400/60 ${w}`} />
                          <div className="mt-2 h-1.5 w-1/3 rounded bg-slate-500/50" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-slate-900">Everything you need to keep work moving</h2>
          <p className="mt-3 max-w-xl text-slate-600">Simple tools for planning, tracking and finishing tasks.</p>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h3 className="font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {!isAuthenticated && (
          <section className="mx-auto max-w-6xl px-6 pb-20">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-50 p-10 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Ready to organise your work?</h2>
                <p className="mt-1.5 text-slate-600">Create an account and add your first task in a minute.</p>
              </div>
              <div className="flex gap-3">
                <Link to="/register" className="btn-primary px-6 py-3">Get started</Link>
                <Link to="/login" className="btn-secondary px-6 py-3">Sign in</Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <Logo />
          <nav className="flex gap-6 text-sm text-slate-600" aria-label="Footer">
            <a href="#features" className="hover:text-slate-900">Features</a>
            <Link to="/login" className="hover:text-slate-900">Sign in</Link>
            <Link to="/register" className="hover:text-slate-900">Create account</Link>
          </nav>
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} Nexora</p>
        </div>
      </footer>
    </div>
  );
}
