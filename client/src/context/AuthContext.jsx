import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('gate_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('gate_token');
      const savedUser = localStorage.getItem('gate_user');

      if (savedToken && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          const freshUser = await api.getMe();
          if (freshUser && !freshUser.error) {
            setUser(freshUser);
            localStorage.setItem('gate_user', JSON.stringify(freshUser));
          } else {
            logout();
          }
        } catch (e) {
          console.warn('Auth restoration warning:', e);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (identifier, password) => {
    const res = await api.login(identifier, password);
    if (res.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('gate_token', res.token);
      localStorage.setItem('gate_user', JSON.stringify(res.user));
      return { success: true };
    }
    return { success: false, error: res.error || 'Invalid credentials' };
  };

  const register = async (username, email, password) => {
    const res = await api.register(username, email, password);
    if (res.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('gate_token', res.token);
      localStorage.setItem('gate_user', JSON.stringify(res.user));
      return { success: true };
    }
    return { success: false, error: res.error || 'Registration failed' };
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('gate_token');
    localStorage.removeItem('gate_user');
  };

  const updateUser = (updatedUserData) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUserData };
      localStorage.setItem('gate_user', JSON.stringify(merged));
      return merged;
    });
  };

  const updateTargetExam = async (examId) => {
    try {
      const res = await api.updateTargetExam(examId);
      if (res.success && res.user) {
        updateUser(res.user);
        return { success: true };
      }
    } catch (e) {
      console.warn('Backend target exam update warning:', e);
    }
    updateUser({ targetExam: examId, hasSelectedExam: true });
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser, updateUser, updateTargetExam }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
