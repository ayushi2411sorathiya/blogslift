
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from "sonner";
import { showErrorToast, showSuccessToast, showInfoToast } from "@/utils/toastUtils";
import { authService } from "@/services/api";

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  profileImage?: string;
  coins: number;
  active?: boolean;
  bio?: string;
  country?: string;
  city?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, captchaToken?: string) => Promise<void>;
  loginWithGoogle: (googleToken: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string, referralCode?: string, phoneNumber?: string) => Promise<void>;
  isAuthenticated: boolean;
  updateUserProfile: (userData: Partial<User> & { profileImage?: File | string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verify token validity by fetching current user
    const verifyAuth = async () => {
      const token = localStorage.getItem('token');
      // Optimistic hydration from localStorage to avoid null flicker on refresh
      const cached = localStorage.getItem('blogUser');
      if (cached) {
        try {
          const cachedUser = JSON.parse(cached);
          const userWithId = { ...cachedUser, id: cachedUser._id || cachedUser.id };
          setUser(userWithId);
        } catch {}
      }
      if (token) {
        try {
          const userData = await authService.getProfile();
          // Check if user is active
          if (userData.active === false) {
            toast.error('Your account has been deactivated');
            authService.logout();
            setUser(null);
            return;
          }
          // Ensure user has an id property
          const userWithId = {
            ...userData,
            id: userData._id || userData.id
          };
          setUser(userWithId);
        } catch (error) {
          // If token is invalid, clear localStorage
          console.error('Auth verification error:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('blogUser');
          setUser(null);
        }
      }
      setIsLoading(false);
    };
    
    verifyAuth();
  }, []);

  const login = async (email: string, password: string, captchaToken?: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login(email, password, captchaToken);
      
      // Check if user is active
      if (response.data.active === false) {
        showErrorToast('Your account has been deactivated');
        authService.logout();
        setIsLoading(false);
        throw new Error('Account deactivated');
      }
      
      // Ensure user has an id property
      const userWithId = {
        ...response.data,
        id: response.data._id || response.data.id
      };
      setUser(userWithId);
      showSuccessToast(`Welcome back, ${response.data.name}!`);
    } catch (error: any) {
      if (error.message === 'Account deactivated') {
        // Already handled
      } else {
        showErrorToast('Invalid email or password');
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (googleToken: string) => {
    setIsLoading(true);
    try {
      const response = await authService.loginWithGoogle(googleToken);
      
      // Check if user is active
      if (response.data.active === false) {
        showErrorToast('Your account has been deactivated');
        authService.logout();
        setIsLoading(false);
        throw new Error('Account deactivated');
      }
      
      // Ensure user has an id property
      const userWithId = {
        ...response.data,
        id: response.data._id || response.data.id
      };
      setUser(userWithId);
      showSuccessToast(`Welcome back, ${response.data.name}!`);
    } catch (error: any) {
      // Show specific error message from backend or fallback
      const errorMessage = error.response?.data?.message || 'Google login failed. Please try again.';
      showErrorToast(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, referralCode?: string, phoneNumber?: string) => {
    setIsLoading(true);
    try {
      const response = await authService.register(name, email, password, referralCode, phoneNumber);
      // Ensure user has an id property
      const userWithId = {
        ...response.data,
        id: response.data._id || response.data.id
      };
      setUser(userWithId);
      showSuccessToast('Registration successful!');
    } catch (error: any) {
      // Show specific error message from backend or fallback
      const errorMessage = error.response?.data?.message || 'Registration failed';
      showErrorToast(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  const updateUserProfile = async (userData: Partial<User> & { profileImage?: File | string }) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const updatedUser = await authService.updateProfile(userData);
      // Ensure user has an id property
      const userWithId = {
        ...updatedUser,
        id: updatedUser._id || updatedUser.id
      };
      setUser(userWithId);
      
      // Also update in localStorage
      localStorage.setItem('blogUser', JSON.stringify(userWithId));
      
      showSuccessToast('Profile updated successfully!');
    } catch (error: any) {
      // Show specific error message from backend or fallback
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      showErrorToast(errorMessage);
      console.error('Profile update error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const logout = () => {
    authService.logout();
    setUser(null);
    showInfoToast('You have been logged out');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithGoogle,
        logout,
        register,
        isAuthenticated: !!user,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
