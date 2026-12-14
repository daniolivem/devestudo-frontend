import { useEffect, useState } from 'react';
import api from '../services/api';

function getCachedUser() {
  if (!localStorage.getItem('token')) return null;

  const cachedUser = localStorage.getItem('user');
  if (!cachedUser) return null;

  try {
    const user = JSON.parse(cachedUser);
    return user && typeof user === 'object' && !Array.isArray(user) ? user : null;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
}

export function useAuthSession() {
  const [user, setUser] = useState(getCachedUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      if (active) {
        setUser(null);
        setLoading(false);
      }
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    const request = window.setTimeout(async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (active) {
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(request);
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  return { user, loading };
}
