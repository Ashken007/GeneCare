import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const token = localStorage.getItem('genecare_token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setProfile(res.data.profile);
          }
        } catch (error) {
          console.error('Failed to load active user', error);
          localStorage.removeItem('genecare_token');
          localStorage.removeItem('genecare_user');
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('genecare_token', res.data.token);
      localStorage.setItem('genecare_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      
      // Fetch full profile info
      const meRes = await api.get('/auth/me');
      if (meRes.data.success) {
        setProfile(meRes.data.profile);
      }
    }
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('genecare_token', res.data.token);
      localStorage.setItem('genecare_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      
      const meRes = await api.get('/auth/me');
      if (meRes.data.success) {
        setProfile(meRes.data.profile);
      }
    }
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('genecare_token');
    localStorage.removeItem('genecare_user');
    setUser(null);
    setProfile(null);
    window.location.href = '/login';
  };

  const updateProfileState = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        updateProfileState,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
