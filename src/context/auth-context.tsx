"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ApiUser, usersApi } from '@/lib/api-client';

const TOKEN_KEY = 'paho_token';

type AuthUser = ApiUser & { token: string };

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (token: string, user: Omit<AuthUser, 'token'>) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Controlla se esiste un token salvato e lo valida al mount
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    usersApi.me(savedToken)
      .then((apiUser) => {
        setUser({ ...apiUser, token: savedToken });
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = useCallback((token: string, apiUser: Omit<AuthUser, 'token'>) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser({ ...apiUser, token });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
