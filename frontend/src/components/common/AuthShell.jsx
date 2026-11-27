import { Link } from 'react-router-dom';
import Logo from './Logo';

// Split layout used by Login and Register: ink panel on the left, form on the right.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <Link to="/" aria-label="Nexora home"><Logo dark /></Link>
        <div>
          <p className="max-w-sm text-3xl font-semibold leading-tight tracking-tight">
            Know what's next, what's moving, and what's done.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-amber-400" />Pending</li>
            <li className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-blue-400" />In Progress</li>
            <li className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-brand-400" />Completed</li>
          </ul>
        </div>
        <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} Nexora</p>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-block lg:hidden" aria-label="Nexora home"><Logo /></Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-slate-600">{footer}</div>
        </div>
      </main>
    </div>
  );
}
