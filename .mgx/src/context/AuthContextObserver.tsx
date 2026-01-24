import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { authSubject, AuthStateObserver } from '../../../frontendObserver';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('fitapp_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Observer for auth state changes
  useEffect(() => {
    const authObserver = new AuthStateObserver((data) => {
      console.log('Auth state observer notified:', data);
      // Handle auth state changes if needed
    });
    authSubject.addObserver(authObserver);

    return () => {
      authSubject.removeObserver(authObserver);
    };
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('fitapp_user', JSON.stringify(data.user));
        // Notify observers about login
        authSubject.notifyObservers({ type: 'login', user: data.user });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('http://localhost:3001/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('fitapp_user', JSON.stringify(data.user));
        // Notify observers about signup
        authSubject.notifyObservers({ type: 'signup', user: data.user });
        return true;
      }
      throw new Error(data.error || 'Signup failed');
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  const logout = () => {
    const previousUser = user;
    setUser(null);
    localStorage.removeItem('fitapp_user');
    localStorage.removeItem('fitapp_profile');
    // Notify observers about logout
    authSubject.notifyObservers({ type: 'logout', user: previousUser });
  };

  const value: AuthContextType = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
