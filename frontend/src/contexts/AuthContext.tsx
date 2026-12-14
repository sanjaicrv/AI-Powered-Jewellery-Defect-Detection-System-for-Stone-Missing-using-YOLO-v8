import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, LoginCredentials } from '../types/user';
import { authService } from '../services/authService';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials | string, password?: string, adminEntry?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  hasRole: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authService.getCurrentUser().then(setUser).catch(()=>setUser(null)).finally(()=>setIsLoading(false));
  }, []);

  const login = async (
    credentialsOrEmail: LoginCredentials | string,
    password: string = '',
    adminEntry = false
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const loggedUser = await authService.loginWithEmail(credentialsOrEmail, password, adminEntry);
      setUser(loggedUser);
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const registeredUser = await authService.register(name, email, password);
      setUser(registeredUser);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {await authService.logout()} catch(e){alert(e.message);return}
    setUser(null);
    setError(null);
  };

  const clearError = () => setError(null);

  const hasRole = (allowedRoles: UserRole[]): boolean => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        error,
        login,
        register,
        logout,
        clearError,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
