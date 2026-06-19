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
    console.log('[AuthContext] Register called');
    console.log('[AuthContext] isConfigured:', isConfigured);
    console.log('[AuthContext] REACT_APP_SUPABASE_URL:', process.env.REACT_APP_SUPABASE_URL);
    
    if (!isConfigured) {
      console.error('[AuthContext] Supabase not configured - throwing error');
      throw new Error('⚠️ Supabase Not Configured\n\nPlease add your Supabase credentials:\n1. Go to https://supabase.com/dashboard\n2. Get Project URL and anon key\n3. Update environment variables\n4. See /app/SUPABASE_AUTH_SETUP.md for details');
    }

    try {
      console.log('[AuthContext] Calling Supabase signUp...');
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

      console.log('[AuthContext] Supabase response:', { data, error });

      if (error) {
        console.error('[AuthContext] Supabase error:', error);
        // Provide specific error messages
        if (error.message.includes('already registered')) {
          throw new Error('This email is already registered. Please login instead.');
        } else if (error.message.includes('invalid')) {
          throw new Error('Invalid email or password format. Password must be at least 6 characters.');
        } else if (error.message.includes('rate limit')) {
          throw new Error('Too many attempts. Please try again in a few minutes.');
        } else {
          throw new Error(`Registration failed: ${error.message}`);
        }
      }

      if (data.user && data.session) {
        // Create user profile in backend
        await createUserProfile(data.user.id);
        return data.user;
      } else if (data.user && !data.session) {
        // Email confirmation required
        throw new Error('✅ Account created! Please check your email to confirm your account before logging in.');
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
      throw new Error('⚠️ Supabase Not Configured\n\nPlease add your Supabase credentials:\n1. Go to https://supabase.com/dashboard\n2. Get Project URL and anon key\n3. Update environment variables\n4. See /app/SUPABASE_AUTH_SETUP.md for details');
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        // Provide specific error messages
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('Please confirm your email address before logging in. Check your inbox for the confirmation link.');
        } else if (error.message.includes('rate limit')) {
          throw new Error('Too many login attempts. Please wait a few minutes and try again.');
        } else if (error.message.includes('User not found')) {
          throw new Error('No account found with this email. Please sign up first.');
        } else {
          throw new Error(`Login failed: ${error.message}`);
        }
      }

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
