'use client';

import * as React from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | { id: string; email: string } | null;
  session: Session | { id: string; user: { email: string } } | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

const DEMO_CREDENTIALS = {
  email: 'admin@cimlet.com',
  password: 'password',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | { id: string; email: string } | null>(null);
  const [session, setSession] = React.useState<Session | { id: string; user: { email: string } } | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Check if Supabase keys are configured in environment variables
  const isSupabaseConfigured = React.useMemo(() => {
    return (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id') &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('your-anon-key')
    );
  }, []);

  const isDemoMode = !isSupabaseConfigured;

  // Initialize session
  React.useEffect(() => {
    if (isDemoMode) {
      // Demo Mode: Check sessionStorage for mock auth
      const mockSessionStr = sessionStorage.getItem('cimlet_demo_session');
      if (mockSessionStr) {
        try {
          const mockSession = JSON.parse(mockSessionStr);
          setSession(mockSession);
          setUser(mockSession.user);
        } catch {
          sessionStorage.removeItem('cimlet_demo_session');
        }
      }
      setLoading(false);
    } else {
      // Supabase Mode
      const getInitialSession = async () => {
        try {
          const { data: { session: initialSession } } = await supabase.auth.getSession();
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
        } catch (err) {
          console.error('Error fetching Supabase session:', err);
        } finally {
          setLoading(false);
        }
      };

      getInitialSession();

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [isDemoMode]);

  const signIn = React.useCallback(
    async (email: string, password: string): Promise<{ error: Error | null }> => {
      // 1. Always check if they match local demo credentials first
      const isDemoInput = 
        email.toLowerCase().trim() === DEMO_CREDENTIALS.email &&
        password === DEMO_CREDENTIALS.password;

      if (isDemoMode) {
        if (isDemoInput) {
          const mockUser = { id: 'demo-user-id', email: DEMO_CREDENTIALS.email };
          const mockSession = { id: 'demo-session-id', user: mockUser };
          sessionStorage.setItem('cimlet_demo_session', JSON.stringify(mockSession));
          setSession(mockSession);
          setUser(mockUser);
          return { error: null };
        } else {
          return { error: new Error('Invalid email or password. Use the demo credentials provided.') };
        }
      } else {
        // Live Supabase Authenticate
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (error) {
            // Fallback: If live Supabase auth fails (e.g. user not found) but they input demo credentials, log them in as demo admin
            if (isDemoInput) {
              console.warn('Supabase auth failed; logging in with local Demo Account credentials.');
              const mockUser = { id: 'demo-user-id', email: DEMO_CREDENTIALS.email };
              const mockSession = { id: 'demo-session-id', user: mockUser };
              sessionStorage.setItem('cimlet_demo_session', JSON.stringify(mockSession));
              setSession(mockSession);
              setUser(mockUser);
              return { error: null };
            }
            throw error;
          }
          return { error: null };
        } catch (err: unknown) {
          // If they entered demo credentials but Supabase failed (e.g., net error / user not registered)
          if (isDemoInput) {
            const mockUser = { id: 'demo-user-id', email: DEMO_CREDENTIALS.email };
            const mockSession = { id: 'demo-session-id', user: mockUser };
            sessionStorage.setItem('cimlet_demo_session', JSON.stringify(mockSession));
            setSession(mockSession);
            setUser(mockUser);
            return { error: null };
          }
          const message = err instanceof Error ? err.message : 'Failed to sign in';
          return { error: new Error(message) };
        }
      }
    },
    [isDemoMode]
  );

  const signOut = React.useCallback(async () => {
    if (isDemoMode) {
      sessionStorage.removeItem('cimlet_demo_session');
      setSession(null);
      setUser(null);
    } else {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error signing out:', err);
      }
    }
  }, [isDemoMode]);

  const value = React.useMemo(
    () => ({
      user,
      session,
      loading,
      isDemoMode,
      signIn,
      signOut,
    }),
    [user, session, loading, isDemoMode, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
