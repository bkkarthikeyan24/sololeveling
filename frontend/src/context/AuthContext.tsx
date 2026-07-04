import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { User } from '../types/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('solo_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.profile()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('solo_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    setUser,
    login: async (email, password) => {
      const response = await api.login({ email, password });
      localStorage.setItem('solo_token', response.token);
      setUser(response.user);
    },
    register: async (username, email, password) => {
      const response = await api.register({ username, email, password });
      localStorage.setItem('solo_token', response.token);
      setUser(response.user);
    },
    logout: () => {
      localStorage.removeItem('solo_token');
      setUser(null);
    },
  }), [loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
