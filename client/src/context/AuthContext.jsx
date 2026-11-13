import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  loginUser,
  registerUser,
  logoutUser,
  getMe,
  refreshToken,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('cp_access_token'));
  const [loading, setLoading] = useState(true);

  // Initialize and check current session
  useEffect(() => {
    const handleTokenRefresh = async () => {
      setAccessToken(localStorage.getItem('cp_access_token'));
      try {
        const userRes = await getMe();
        setUser(userRes.data.user);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('cp:token-refreshed', handleTokenRefresh);
    const initAuth = async () => {
      const storedToken = localStorage.getItem('cp_access_token');
      if (storedToken) {
        try {
          const res = await getMe();
          setUser(res.data.user);
        } catch (err) {
          // Attempt token refresh via httpOnly cookie
          try {
            const refreshRes = await refreshToken();
            const newToken = refreshRes.data.accessToken;
            setAccessToken(newToken);
            localStorage.setItem('cp_access_token', newToken);
            const userRes = await getMe();
            setUser(userRes.data.user);
          } catch (refreshErr) {
            // Session expired
            localStorage.removeItem('cp_access_token');
            setUser(null);
            setAccessToken(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();
    return () => window.removeEventListener('cp:token-refreshed', handleTokenRefresh);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await loginUser({ email, password });
      const { user: loggedInUser, accessToken: token } = res.data;
      setUser(loggedInUser);
      setAccessToken(token);
      localStorage.setItem('cp_access_token', token);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      return loggedInUser;
    } catch (err) {
      const message = err.friendlyMessage || 'Invalid email or password';
      toast.error(message);
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const res = await registerUser(userData);
      const { user: newUser, accessToken: token } = res.data;
      setUser(newUser);
      setAccessToken(token);
      localStorage.setItem('cp_access_token', token);
      toast.success('Registration successful! Welcome to CampusPulse.');
      return newUser;
    } catch (err) {
      const message = err.friendlyMessage || 'Registration failed';
      toast.error(message);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('cp_access_token');
      setUser(null);
      setAccessToken(null);
      toast.success('You have been logged out.');
    }
  };

  const refreshUserData = async () => {
    try {
      const res = await getMe();
      setUser(res.data.user);
    } catch (err) {
      console.error('Failed to refresh user data', err);
    }
  };

  const value = {
    user,
    accessToken,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout,
    refreshUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
