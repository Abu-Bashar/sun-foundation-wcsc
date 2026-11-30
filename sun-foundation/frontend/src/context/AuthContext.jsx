import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('wcsc_token');
    if (!token) {
      setUser(null);
      setStudent(null);
      setFaculty(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setStudent(res.data.student || null);
      setFaculty(res.data.faculty || null);
    } catch {
      setAuthToken(null);
      setUser(null);
      setStudent(null);
      setFaculty(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setStudent(res.data.student || null);
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setStudent(res.data.student || null);
    return res.data;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setStudent(null);
    setFaculty(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, student, faculty, loading, login, register, logout, refreshMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
