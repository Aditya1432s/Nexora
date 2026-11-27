import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell';
import ApiStatus from '../components/common/ApiStatus';
import Spinner from '../components/common/Spinner';
import { Field, PasswordInput } from '../components/common/Field';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not sign in. Check your email and password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to Nexora"
      subtitle="Use the email and password you registered with."
      footer={<>New to Nexora? <Link to="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link></>}
    >
      <ApiStatus />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className={`input ${errors.email ? 'input-error' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        </Field>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting && <Spinner />} Sign in
        </button>
      </form>
    </AuthShell>
  );
}
