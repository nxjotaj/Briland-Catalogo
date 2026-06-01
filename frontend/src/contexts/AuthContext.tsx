import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '../types';
import { apiService } from '../services/api';
import { supabase } from '../services/supabase';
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
    let mounted = true;

    const init = async () => {
      try {
        const visitorMode = await storage.getItem('visitorMode', false);
        if (visitorMode === true) {
          setVisitorMode(true);
        }

        const profile = await Promise.race([
          apiService.getSessionProfile(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
        ]);
        if (mounted && profile?.status === 'approved') {
          setUser(profile);
        }
      } catch (error) {
        console.warn('Auth init:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        if (!isVisitor) {
          setUser(null);
        }
        return;
      }

      try {
        const profile = await apiService.getSessionProfile();
        if (profile?.status === 'approved') {
          setUser(profile);
          await storage.removeItem('visitorMode');
          setVisitorMode(false);
        }
      } catch {
        // sessão sem perfil válido
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const loggedUser = await apiService.login(email, password);
      setUser(loggedUser);
      await storage.removeItem('visitorMode');
      setVisitorMode(false);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Partial<User> & { password?: string }) => {
    try {
      setLoading(true);
      await apiService.register(userData);
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
      await storage.removeItem('visitorMode');
      storeLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const setVisitorModeHandler = async () => {
    try {
      await apiService.logout();
      await storage.setItem('visitorMode', true);
      setVisitorMode(true);
      setUser(null);
    } catch (error) {
      console.error('Visitor mode error:', error);
      setVisitorMode(true);
      setUser(null);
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
