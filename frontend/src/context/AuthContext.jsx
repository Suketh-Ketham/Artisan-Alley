import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Create default Axios client configuration
export const apiClient = axios.create({
  baseURL: 'https://artisan-alley-thv8.onrender.com/api',
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync token to API client headers on changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      localStorage.removeItem('token');
      delete apiClient.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/auth/profile');
      if (res.data.success) {
        setUser(res.data.data);
      }
    } catch (err) {
      console.error('[AuthContext Error] Failed to fetch profile:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const res = await apiClient.post('/auth/login', { email, password });
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser(res.data.data);
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const res = await apiClient.post('/auth/register', userData);
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser(res.data.data);
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      setError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setError(null);
      const res = await apiClient.put('/auth/profile', profileData);
      if (res.data.success) {
        setUser(res.data.data);
        if (res.data.data.token) {
          setToken(res.data.data.token);
        }
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update profile.';
      setError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        apiClient,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
