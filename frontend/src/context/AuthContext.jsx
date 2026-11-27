import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { TOKEN_KEY, UNAUTHORIZED_EVENT } from '../api/axios';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // 'loading' while we validate a stored token, then 'authenticated' | 'anonymous'
  const [status, setStatus] = useState(localStorage.getItem(TOKEN_KEY) ? 'loading' : 'anonymous');

  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  // Validate a stored token on first load.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    let active = true;
    authApi
      .getMe()
      .then((me) => {
        if (!active) return;
        setUser(me);
        setStatus('authenticated');
      })
      .catch((err) => {
        if (!active) return;
        // A 401 already cleared the token in the interceptor; other failures (network) keep it
        // but we cannot confirm the session, so send the user to sign in.
        if (err.response?.status !== 401) localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setStatus('anonymous');
      });
    return () => {
      active = false;
    };
  }, []);

  // Token expired / rejected during use.
  useEffect(() => {
    const onUnauthorized = () => {
      if (statusRef.current === 'authenticated') toast.error('Your session expired. Sign in again.');
      setUser(null);
      setStatus('anonymous');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const token = await authApi.login({ email, password });
    localStorage.setItem(TOKEN_KEY, token.access_token);
    try {
      const me = await authApi.getMe();
      setUser(me);
      setStatus('authenticated');
      return me;
    } catch (err) {
      localStorage.removeItem(TOKEN_KEY);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStatus('anonymous');
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await authApi.getMe();
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({ user, status, isAuthenticated: status === 'authenticated', login, logout, refreshUser }),
    [user, status, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
