import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '@/services/endpoints';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('lfc_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await authService.me();
      setUser(res.data);
      localStorage.setItem('lfc_user', JSON.stringify(res.data));
    } catch (err) {
      localStorage.removeItem('lfc_token');
      localStorage.removeItem('lfc_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (data) => {
    const res = await authService.login(data);
    localStorage.setItem('lfc_token', res.data.token);
    localStorage.setItem('lfc_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('lfc_token');
    localStorage.removeItem('lfc_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
