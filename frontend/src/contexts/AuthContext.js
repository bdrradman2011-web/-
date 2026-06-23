import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo
} from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import axios from 'axios';

const AuthContext = createContext();

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    setIsConfigured(isSupabaseConfigured());
  }, []);

  const loadUserProfile = useCallback(async (userId) => {
    if (!supabase) return;

    try {
      const { data: { session: currentSession } } =
        await supabase.auth.getSession();

      if (!currentSession) return;

      const response = await axios.get(`${API}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`
        }
      });

      if (response?.data) {
        setUser(response.data);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        await createUserProfile(userId);
      }
    }
  }, []);

  const createUserProfile = useCallback(async (userId) => {
    if (!supabase) return;

    try {
      const { data: { session: currentSession } } =
        await supabase.auth.getSession();

      if (!currentSession) return;

      await axios.post(
        `${API}/auth/create-profile`,
        {
          id: userId,
          email: currentSession.user.email,
          language: localStorage.getItem('language') || 'en'
        },
        {
          headers: {
            Authorization: `Bearer ${currentSession.access_token}`
          }
        }
      );
    } catch (error) {}
  }, []);

  const loadSession = useCallback(async () => {
    try {
      if (!isConfigured || !supabase) {
        setLoading(false);
        return;
      }

      const { data: { session: currentSession }, error } =
        await supabase.auth.getSession();

      if (error || !currentSession) {
        setSession(null);
        setUser(null);
      } else {
        setSession(currentSession);
        setUser(currentSession.user);
        await loadUserProfile(currentSession.user.id);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [isConfigured, loadUserProfile]);

  useEffect(() => {
    if (!isConfigured || !supabase) return;

    loadSession();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(async (event, currentSession) => {
        if (!currentSession) return;

        if (event === 'SIGNED_IN') {
          setSession(currentSession);
          setUser(currentSession.user);
          await loadUserProfile(currentSession.user.id);
        }

        if (event === 'SIGNED_OUT') {
          setSession(null);
          setUser(null);
        }

        if (event === 'TOKEN_REFRESHED') {
          setSession(currentSession);
        }

        if (event === 'USER_UPDATED') {
          await loadUserProfile(currentSession.user.id);
        }
      });

    return () => subscription?.unsubscribe();
  }, [isConfigured, loadSession, loadUserProfile]);

  const register = useCallback(
    async (email, password, fullName, language) => {
      if (!isConfigured || !supabase) {
        throw new Error('Supabase not configured');
      }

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

      if (error) throw new Error(error.message);

      if (data.user && data.session) {
        await createUserProfile(data.user.id);
        return { user: data.user, session: data.session };
      }

      return data.user;
    },
    [isConfigured, createUserProfile]
  );

  const login = useCallback(
    async (email, password) => {
      if (!isConfigured || !supabase) {
        throw new Error('Supabase not configured');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw new Error(error.message);

      if (data.session) {
        setSession(data.session);
        setUser(data.user);

        loadUserProfile(data.user.id).catch(() => {});
      }

      return data.user;
    },
    [isConfigured, loadUserProfile]
  );

  const logout = useCallback(async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setSession(null);
      setUser(null);
    } catch (error) {}
  }, []);

  const getAccessToken = useCallback(() => {
    return session?.access_token || null;
  }, [session]);
const contextValue = useMemo(
  () => ({
    user,
    session,
    token: session?.access_token || null,
    loading,
    isConfigured,
    login,
    register,
    logout,
    getAccessToken,
    supabaseUser: session?.user || null
  }),
    [
      user,
      session,
      loading,
      isConfigured,
      login,
      register,
      logout,
      getAccessToken
    ]
  );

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