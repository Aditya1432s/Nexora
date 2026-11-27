import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { STATUSES, STATUS_COLORS } from '../../utils/constants';

export default function StatusChart({ counts, total }) {
  const data = STATUSES.map((s) => ({ name: s, value: counts[s] || 0 }));
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="h-48 w-48 shrink-0" role="img" aria-label={`Task status chart: ${data.map((d) => `${d.value} ${d.name}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
              {data.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-3 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.name] }} aria-hidden="true" />
              {d.name}
            </span>
            <span className="font-medium text-slate-900">
              {d.value} <span className="font-normal text-slate-400">({Math.round((d.value / total) * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
