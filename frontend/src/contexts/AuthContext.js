import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import axios from 'axios';

const AuthContext = createContext();

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);

  // Check if Supabase is configured
  useEffect(() => {
    setIsConfigured(isSupabaseConfigured());
  }, []);

  // Load initial session
  const loadSession = useCallback(async () => {
    try {
      if (!isConfigured) {
        setLoading(false);
        return;
      }

      const { data: { session: currentSession }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error loading session:', error);
        setSession(null);
        setUser(null);
      } else if (currentSession) {
        setSession(currentSession);
        await loadUserProfile(currentSession.user.id);
      }
    } catch (error) {
      console.error('Error in loadSession:', error);
    } finally {
      setLoading(false);
    }
  }, [isConfigured]);

  // Load user profile from backend
  const loadUserProfile = useCallback(async (userId) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) return;

      const response = await axios.get(`${API}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${currentSession.access_token}`
        }
      });

      setUser(response.data);
    } catch (error) {
      console.error('Error loading user profile:', error);
      // If profile doesn't exist, create it
      if (error.response?.status === 404) {
        await createUserProfile(userId);
      }
    }
  }, []);

  // Create user profile in backend
  const createUserProfile = useCallback(async (userId) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) return;

      const response = await axios.post(
        `${API}/auth/create-profile`,
        {
          id: userId,
          email: currentSession.user.email,
          language: localStorage.getItem('language') || 'en'
        },
        {
          headers: {
            'Authorization': `Bearer ${currentSession.access_token}`
          }
        }
      );

      setUser(response.data);
    } catch (error) {
      console.error('Error creating user profile:', error);
    }
  }, []);

  // Set up auth state listener
  useEffect(() => {
    if (!isConfigured) return;

    loadSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log('Auth state changed:', event);

      if (event === 'SIGNED_IN' && currentSession) {
        setSession(currentSession);
        await loadUserProfile(currentSession.user.id);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
      } else if (event === 'TOKEN_REFRESHED' && currentSession) {
        setSession(currentSession);
      } else if (event === 'USER_UPDATED' && currentSession) {
        await loadUserProfile(currentSession.user.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured, loadSession, loadUserProfile]);

  // Sign up with email and password
  const register = useCallback(async (email, password, fullName, language) => {
    if (!isConfigured) {
      throw new Error('Supabase is not configured. Please add your Supabase credentials to environment variables.');
    }

    try {
      // Sign up with Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            language: language || 'en'
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;

      if (data.user && data.session) {
        // Create user profile in backend
        await createUserProfile(data.user.id);
        return data.user;
      } else if (data.user && !data.session) {
        // Email confirmation required
        throw new Error('Please check your email to confirm your account.');
      }

      return data.user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }, [isConfigured, createUserProfile]);

  // Sign in with email and password
  const login = useCallback(async (email, password) => {
    if (!isConfigured) {
      throw new Error('Supabase is not configured. Please add your Supabase credentials to environment variables.');
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.session) {
        setSession(data.session);
        await loadUserProfile(data.user.id);
      }

      return data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [isConfigured, loadUserProfile]);

  // Sign out
  const logout = useCallback(async () => {
    try {
      if (isConfigured) {
        await supabase.auth.signOut();
      }
      setSession(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [isConfigured]);

  // Get access token
  const getAccessToken = useCallback(() => {
    return session?.access_token || null;
  }, [session]);

  const contextValue = useMemo(() => ({
    user,
    session,
    loading,
    isConfigured,
    login,
    register,
    logout,
    getAccessToken,
    supabaseUser: session?.user || null
  }), [user, session, loading, isConfigured, login, register, logout, getAccessToken]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
