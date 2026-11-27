import api from './axios';

// POST /api/v1/auth/register  (JSON: name, email, password) -> UserOut {id, name, email}
export async function register({ name, email, password }) {
  const { data } = await api.post('/api/v1/auth/register', { name, email, password });
  return data;
}

// POST /api/v1/auth/login  (application/x-www-form-urlencoded; email goes in `username`)
// -> Token {access_token, token_type}
export async function login({ email, password }) {
  const body = new URLSearchParams();
  body.set('username', email);
  body.set('password', password);
  const { data } = await api.post('/api/v1/auth/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    skipAuthRedirect: true,
  });
  return data;
}

// GET /api/v1/auth/me (Bearer) -> UserOut
export async function getMe() {
  const { data } = await api.get('/api/v1/auth/me');
  return data;
}
