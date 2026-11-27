export default function StatCard({ label, value, icon: Icon, tone, loading }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        {loading ? (
          <div className="mt-1 h-7 w-10 animate-pulse rounded bg-slate-200" aria-hidden="true" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
        )}
      </div>
    </div>
  );
}
