import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ErrorState from '../components/common/ErrorState';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';
import { initials } from '../utils/format';

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch the profile from GET /api/v1/auth/me each time the page opens.
  const load = () => {
    setLoading(true);
    setError(null);
    return refreshUser()
      .catch((err) => setError(getErrorMessage(err, 'Could not load your profile.')))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Profile</h1>
      <div className="card">
        {loading && !user ? (
          <div className="flex justify-center p-12" role="status"><Spinner className="h-6 w-6 text-brand-600" /><span className="sr-only">Loading profile</span></div>
        ) : error && !user ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <div className="flex items-center gap-4 border-b border-slate-100 p-6">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-semibold text-brand-800">{initials(user.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-sm text-slate-500">{user.email}</p>
              </div>
            </div>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex justify-between gap-4 px-6 py-4"><dt className="text-slate-500">Name</dt><dd className="font-medium text-slate-900">{user.name}</dd></div>
              <div className="flex justify-between gap-4 px-6 py-4"><dt className="text-slate-500">Email</dt><dd className="break-all font-medium text-slate-900">{user.email}</dd></div>
              <div className="flex justify-between gap-4 px-6 py-4"><dt className="text-slate-500">Account ID</dt><dd className="font-medium text-slate-900">{user.id}</dd></div>
            </dl>
            <div className="border-t border-slate-100 p-6">
              <button type="button" className="btn-secondary" onClick={signOut}><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
