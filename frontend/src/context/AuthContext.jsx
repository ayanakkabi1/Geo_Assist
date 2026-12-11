import { useState } from 'react';
import { AuthContext } from './auth-context';
const STORAGE_KEY = 'geoassist_user';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const user = session?.user ?? session;
  const token = session?.token ?? user?.token ?? null;

  const login = (userData) => {
    const nextSession = userData.user
      ? { user: userData.user, token: userData.token ?? null }
      : { user: userData, token: userData.token ?? null };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const updateUser = (patch) => {
    setSession((current) => {
      if (!current) return current;
      const nextUser = { ...(current.user ?? current), ...patch };
      const nextSession = current.user ? { ...current, user: nextUser } : nextUser;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      return nextSession;
    });
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        token,
        login,
        logout,
        updateUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}