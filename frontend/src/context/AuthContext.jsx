import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('fitai_token') || null);
  const [loading, setLoading] = useState(true);

  // Fetch current authenticated user on app boot if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await apiService.fetchApi('/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data.user);
        } catch (err) {
          console.warn('Session check failed, logging out:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email, password, rememberMe = true) => {
    const res = await apiService.fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    const { user: userData, accessToken } = res.data;
    setUser(userData);
    setToken(accessToken);

    if (rememberMe) {
      localStorage.setItem('fitai_token', accessToken);
    } else {
      sessionStorage.setItem('fitai_token', accessToken);
    }

    return res;
  };

  const register = async (formData) => {
    const res = await apiService.fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(formData)
    });

    const { user: userData, accessToken } = res.data;
    setUser(userData);
    setToken(accessToken);
    localStorage.setItem('fitai_token', accessToken);

    return res;
  };

  const logout = async () => {
    try {
      if (token) {
        await apiService.fetchApi('/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (err) {}

    setUser(null);
    setToken(null);
    localStorage.removeItem('fitai_token');
    sessionStorage.removeItem('fitai_token');
    localStorage.removeItem('fitai_onboarding_draft');
  };

  const updateProfile = async (profileData) => {
    const res = await apiService.fetchApi('/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(profileData)
    });

    setUser(res.data.user);
    return res;
  };

  const completeOnboarding = async (onboardingData) => {
    const res = await apiService.fetchApi('/auth/onboarding', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(onboardingData)
    });

    setUser(res.data.user);
    localStorage.removeItem('fitai_onboarding_draft');
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        completeOnboarding
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
