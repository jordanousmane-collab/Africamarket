import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginRequest, register as registerRequest, fetchMe } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('africamarket_access_token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('africamarket_refresh_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    fetchMe(accessToken)
      .then((data) => setUser(data.data))
      .catch(() => {
        localStorage.removeItem('africamarket_access_token');
        localStorage.removeItem('africamarket_refresh_token');
        setAccessToken(null);
        setRefreshToken(null);
      })
      .finally(() => setLoading(false));
  }, [accessToken]);

  const login = async (email, password) => {
    const data = await loginRequest(email, password);
    const { access, refresh } = data.data.tokens;
    localStorage.setItem('africamarket_access_token', access);
    localStorage.setItem('africamarket_refresh_token', refresh);
    setAccessToken(access);
    setRefreshToken(refresh);
    setUser(data.data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    const { access, refresh } = data.data.tokens;
    localStorage.setItem('africamarket_access_token', access);
    localStorage.setItem('africamarket_refresh_token', refresh);
    setAccessToken(access);
    setRefreshToken(refresh);
    setUser(data.data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('africamarket_access_token');
    localStorage.removeItem('africamarket_refresh_token');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, accessToken, login, register, logout, loading }),
    [user, accessToken, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
