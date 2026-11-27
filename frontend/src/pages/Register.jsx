import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell';
import ApiStatus from '../components/common/ApiStatus';
import Spinner from '../components/common/Spinner';
import { Field, PasswordInput } from '../components/common/Field';
import { useAuth } from '../context/AuthContext';
import { register } from '../api/auth';
import { getErrorMessage } from '../utils/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    if (!name) next.name = 'Enter your name.';
    else if (name.length > 120) next.name = 'Keep your name to 120 characters or fewer.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    else if (form.password.length > 128) next.password = 'Use 128 characters or fewer.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    const email = form.email.trim();
    try {
      await register({ name: form.name.trim(), email, password: form.password });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create your account.'));
      setSubmitting(false);
      return;
    }
    // Account exists. Register returns no token, so sign in with the same credentials.
    try {
      await login({ email, password: form.password });
      toast.success('Account created. Welcome to Nexora.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.success('Account created. Sign in to continue.');
      navigate('/login', { replace: true });
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your tasks in Nexora."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link></>}
    >
      <ApiStatus />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field id="name" label="Name" error={errors.name}>
          <input id="name" autoComplete="name" className={`input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={set('name')} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
        </Field>
        <Field id="confirm" label="Confirm password" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        </Field>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting && <Spinner />} Create account
        </button>
      </form>
    </AuthShell>
  );
}
