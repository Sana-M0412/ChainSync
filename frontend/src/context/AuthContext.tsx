import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (role: User['role'], email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Helper to get mock user
    const getStoredMockUser = () => {
      const str = localStorage.getItem('mockUser');
      if (str) {
        try {
          const parsed = JSON.parse(str);
          // Only use mock user if they explicitly logged in previously
          // We can use a session flag or just trust the existence in localStorage
          return parsed;
        } catch (e) {}
      }
      return null;
    };

    // Check active sessions and sets the user
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser({
          id: session.user.id,
          username: session.user.user_metadata?.username || session.user.email?.split('@')[0],
          role: session.user.user_metadata?.role || 'RETAILER',
          email: session.user.email || '',
        });
      } else {
        const mockUser = getStoredMockUser();
        if (mockUser && localStorage.getItem('mockSessionActive') === 'true') {
          setUser(mockUser);
        }
      }
      setLoading(false);
    };

    checkUser();

    // Listen for changes on auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          username: session.user.user_metadata?.username || session.user.email?.split('@')[0],
          role: session.user.user_metadata?.role || 'RETAILER',
          email: session.user.email || '',
        });
      } else {
        const mockUser = getStoredMockUser();
        if (!mockUser || localStorage.getItem('mockSessionActive') !== 'true') {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const mockUserStr = localStorage.getItem('mockUser');
      if (mockUserStr) {
        const mockUser = JSON.parse(mockUserStr);
        if (mockUser.email === email && mockUser.password === password) {
          setUser(mockUser);
          localStorage.setItem('mockSessionActive', 'true');
          return;
        }
      }
      throw error;
    }
    
    if (data.user) {
      setUser({
        id: data.user.id,
        username: data.user.user_metadata?.username || data.user.email?.split('@')[0],
        role: data.user.user_metadata?.role || 'RETAILER',
        email: data.user.email || '',
      });
    }
  };

  const register = async (role: User['role'], email: string, password: string, username: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          username,
        }
      }
    });

    if (error) {
      console.warn("Supabase auth failed (likely rate limit). Using mock session for local testing.");
      const mockUser = {
        id: 'mock-local-user',
        username,
        role,
        email,
      };
      setUser(mockUser);
      localStorage.setItem('mockUser', JSON.stringify({ ...mockUser, password }));
      localStorage.setItem('mockSessionActive', 'true');
      return;
    }

    if (data.user) {
      setUser({
        id: data.user.id,
        username: data.user.user_metadata?.username || data.user.email?.split('@')[0],
        role: data.user.user_metadata?.role || 'RETAILER',
        email: data.user.email || '',
      });
    }
  };

  const logout = async () => {
    localStorage.removeItem('mockSessionActive');
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
