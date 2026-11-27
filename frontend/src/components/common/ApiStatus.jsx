import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { checkHealth } from '../../api/health';
import { API_BASE_LABEL } from '../../api/axios';

// Shows a warning on auth pages only when GET /health fails.
export default function ApiStatus() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let active = true;
    checkHealth().catch(() => active && setDown(true));
    return () => {
      active = false;
    };
  }, []);
  if (!down) return null;
  return (
    <div role="alert" className="mb-6 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        Can't reach the Nexora API at {API_BASE_LABEL}. Start the backend, or if the browser console shows a CORS error,
        set <code className="rounded bg-amber-100 px-1">VITE_DEV_PROXY=true</code> in <code className="rounded bg-amber-100 px-1">.env</code> and restart Vite.
      </p>
    </div>
  );
}
