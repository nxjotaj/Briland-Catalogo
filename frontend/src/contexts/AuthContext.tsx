import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '../types';
import { apiService } from '../services/api';
import { useStore } from '../store/useStore';
import { storage } from '../utils/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { user, setUser, isAuthenticated, isVisitor, setVisitorMode, logout: storeLogout } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const storedUser = await storage.getItem('user', '');
      const visitorMode = await storage.getItem('visitorMode', false);

      if (storedUser && typeof storedUser === 'string' && storedUser.length > 0) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.warn('Failed to parse stored user');
        }
      }

      if (visitorMode === true) {
        setVisitorMode(true);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const user = await apiService.login(email, password);
      setUser(user);
      await storage.setItem('user', JSON.stringify(user));
      await storage.removeItem('visitorMode');
      setVisitorMode(false);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Partial<User>) => {
    try {
      setLoading(true);
      const user = await apiService.register(userData);
      return user;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await storage.removeItem('user');
      await storage.removeItem('visitorMode');
      storeLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const setVisitorModeHandler = async () => {
    try {
      await storage.setItem('visitorMode', true);
      setVisitorMode(true);
    } catch (error) {
      console.error('Visitor mode error:', error);
      // Mesmo se o storage falhar, ativa o modo visitante em memória
      setVisitorMode(true);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isVisitor,
    login,
    register,
    logout,
    setVisitorMode: setVisitorModeHandler,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
