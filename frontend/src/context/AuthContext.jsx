import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [dailyBonusAvailable, setDailyBonusAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(true);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const health = await apiRequest('/api/health');
      setDbConnected(Boolean(health?.db?.connected));
    } catch {
      setDbConnected(false);
    }

    try {
      const data = await apiRequest('/api/auth/me');
      if (data?.success && data.user) {
        setUser(data.user);
        setDailyBonusAvailable(Boolean(data.dailyBonusAvailable));
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async ({ identifier, password }) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    setUser(data.user);
    setDailyBonusAvailable(Boolean(data.dailyBonusAvailable));
    setDbConnected(true);
    return data;
  };

  const register = async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    setDailyBonusAvailable(Boolean(data.dailyBonusAvailable));
    setDbConnected(true);
    return data;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setDailyBonusAvailable(false);
    }
  };

  const updateProfile = async (updates) => {
    const data = await apiRequest('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    setDailyBonusAvailable(Boolean(data.dailyBonusAvailable));
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        dailyBonusAvailable,
        setDailyBonusAvailable,
        loading,
        dbConnected,
        login,
        register,
        logout,
        updateProfile,
        refreshSession: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
