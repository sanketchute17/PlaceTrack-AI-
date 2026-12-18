/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      try { setUser(JSON.parse(storedUser)); }
      catch { localStorage.removeItem('token'); localStorage.removeItem('user'); setToken(null); }
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    const handleExpired = () => { setToken(null); setUser(null); };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const establishSession = (data, expectedRole) => {
    if (!data?.token || !data?._id) return { success: false, message: 'The server returned an invalid session.' };
    if (expectedRole && data.role?.toLowerCase() !== expectedRole.toLowerCase()) return { success: false, message: `Access denied: this account is registered as ${data.role?.toUpperCase() || 'UNKNOWN'}.` };
    setToken(data.token);
    setUser(data);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    return { success: true };
  };

  const login = async (email, password, role) => {
    try {
      const { data } = await api.post('/auth/login', { email: email.trim().toLowerCase(), password });
      return establishSession(data, role);
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Unable to sign in. Please check the server and try again.' };
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const { data } = await api.post('/auth/register', { name: name.trim(), email: email.trim().toLowerCase(), password, role: role.trim().toLowerCase() });
      return establishSession(data, role);
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Unable to create your account. Please try again.' };
    }
  };

  const logout = () => {
    setToken(null); setUser(null);
    localStorage.removeItem('token'); localStorage.removeItem('user');
  };

  return <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>{children}</AuthContext.Provider>;
};
