import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from './types.ts';

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem('token'),
    isLoading: true,
  });

  useEffect(() => {
    const initAuth = async () => {
      if (state.token) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${state.token}` },
          });
          if (res.ok) {
            const user = await res.json();
            setState((prev) => ({ ...prev, user, isLoading: false }));
          } else {
            logout();
          }
        } catch (err) {
          logout();
        }
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };
    initAuth();
  }, []);

  const login = (token: string, user: User) => {
    localStorage.setItem('token', token);
    setState({ token, user, isLoading: false });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setState({ token: null, user: null, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
