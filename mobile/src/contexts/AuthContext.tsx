import React, { createContext, useContext, useRef, useState, ReactNode } from 'react';
import { authenticate, MobileUser } from '../lib/auth-client';

interface AuthContextType {
  isAuthenticated: boolean;
  user: MobileUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<{ user: MobileUser; token: string } | null>(null);
  const current = useRef<AbortController | null>(null);
  const login = async (email: string, password: string) => {
    current.current?.abort();
    const request = new AbortController();
    current.current = request;
    setSession(null);
    const timeout = setTimeout(() => request.abort(), 15000);
    try {
      const result = await authenticate(process.env.EXPO_PUBLIC_API_BASE || '', email, password, fetch, request.signal);
      if (current.current === request && !request.signal.aborted) setSession(result);
    } finally {
      clearTimeout(timeout);
      if (current.current === request) current.current = null;
    }
  };
  const logout = () => {
    current.current?.abort();
    current.current = null;
    setSession(null);
  };
  return <AuthContext.Provider value={{ isAuthenticated: !!session, user: session?.user ?? null, token: session?.token ?? null, login, logout }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
