import { Link } from 'react-router-dom';
import { CircleOff, Hammer, ListChecks, Sparkles } from 'lucide-react';

export default function Assistant() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">AI assistant</h1>
        <p className="mt-1 text-sm text-slate-500">Bring Nexora into the conversations where work happens.</p>
      </div>

      <section className="card overflow-hidden" aria-labelledby="slack-title">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-ink-900 p-6 text-white">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-700"><Sparkles className="h-6 w-6 text-brand-400" aria-hidden="true" /></span>
            <div>
              <h2 id="slack-title" className="text-lg font-semibold">Slack AI Assistant</h2>
              <p className="text-sm text-slate-400">Ask Nexora about your tasks from Slack.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-sm font-medium text-amber-300 ring-1 ring-inset ring-amber-400/30">
            <Hammer className="h-4 w-4" aria-hidden="true" /> In development
          </span>
        </div>
        <dl className="divide-y divide-slate-100 text-sm">
          <div className="flex items-center justify-between px-6 py-4">
            <dt className="text-slate-500">Connection status</dt>
            <dd className="inline-flex items-center gap-2 font-medium text-slate-900"><CircleOff className="h-4 w-4 text-slate-400" aria-hidden="true" /> Not connected</dd>
          </div>
          <div className="flex items-center justify-between px-6 py-4">
            <dt className="text-slate-500">Availability</dt>
            <dd className="font-medium text-slate-900">Not available yet</dd>
          </div>
        </dl>
        <div className="border-t border-slate-100 bg-slate-50 p-6 text-sm leading-relaxed text-slate-600">
          The Slack AI Assistant is still being built. Nexora's backend doesn't expose any Slack or assistant
          endpoints yet, so there is nothing to connect from this page. When the integration ships, you'll set it up here.
        </div>
      </section>

      <Link to="/tasks" className="btn-secondary"><ListChecks className="h-4 w-4" aria-hidden="true" /> Go to your tasks</Link>
    </div>
  );
}
