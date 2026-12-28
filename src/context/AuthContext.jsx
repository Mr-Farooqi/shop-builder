import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [seller, setSeller] = useState(null);
  const [shop, setShop] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setSeller(null);
      setShop(null);
      setStats(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me');
      setSeller(data.seller);
      setShop(data.shop);
      setStats(data.stats);
    } catch {
      setToken('');
      setSeller(null);
      setShop(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken(data.token);
    setSeller(data.seller);
    setShop(data.shop);
    setStats(data.stats);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
    setToken(data.token);
    setSeller(data.seller);
    setShop(data.shop);
    setStats(data.stats);
    return data;
  }, []);

  const logout = useCallback(() => {
    setToken('');
    setSeller(null);
    setShop(null);
    setStats(null);
  }, []);

  const updateLocalShop = useCallback((nextShop, nextStats) => {
    if (nextShop) setShop(nextShop);
    if (nextStats) setStats(nextStats);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        seller,
        shop,
        stats,
        loading,
        isAuthenticated: Boolean(seller && shop),
        login,
        register,
        logout,
        refreshMe,
        updateLocalShop,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
