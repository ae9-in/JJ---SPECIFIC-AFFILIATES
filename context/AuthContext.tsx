import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { User, UserRole } from '../types';

export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string, name: string, contact?: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Track the last user ID for which we loaded a profile.
  // Prevents repeat loadUserProfile calls on every SIGNED_IN / INITIAL_SESSION event.
  const lastLoadedUserIdRef = useRef<string | null>(null);

  /**
   * Map Supabase session user to our User type
   * Ensures user is never undefined after successful auth
   */
  // Extract user mapping to be reusable
  const mapSessionToUser = (sessionUser: SupabaseUser): User => {
    return {
      id: sessionUser.id,
      email: sessionUser.email || '',
      name: sessionUser.user_metadata?.name || '',
      role: UserRole.USER,
      joinedAt: sessionUser.created_at || new Date().toISOString()
    };
  };

  useEffect(() => {
    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);

      // Update user state immediately with session user
      if (session?.user) {
        const minimalUser = mapSessionToUser(session.user);
        setUser(minimalUser);
      } else {
        setUser(null);
      }

      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Profile data synchronization — only load profile once per unique user ID.
  // Prevents repeated fetches on every SIGNED_IN / INITIAL_SESSION re-fire.
  useEffect(() => {
    if (session?.user && session.user.id !== lastLoadedUserIdRef.current) {
      lastLoadedUserIdRef.current = session.user.id;
      loadUserProfile(session.user.id);
    }
    if (!session?.user) {
      // Reset so profile loads again on next sign-in
      lastLoadedUserIdRef.current = null;
    }
  }, [session]);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('[AuthContext] Profile fetch warning:', error.message);
        return;
      }

      if (data) {
        console.log('[AuthContext] Profile loaded for:', userId);
        setUser(prev => {
          if (!prev || prev.id !== userId) return prev; // Don't update if user changed

          return {
            ...prev,
            name: data.full_name || prev.name,
            role: (data.role as UserRole) || prev.role,
            referralCode: data.referral_code,
            contact: data.contact,
          };
        });
      }
    } catch (error) {
      console.warn('[AuthContext] loadUserProfile error:', error);
    }
  };

  const signUp = async (email: string, password: string, name: string, contact?: string) => {
    try {
      console.log('[AuthContext] signUp: Creating user with email:', email);

      // Step 1: Create Supabase auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password
      });

      if (authError) {
        console.error('[AuthContext] signUp auth error:', authError.message);
        return { error: authError.message };
      }

      if (!authData.user) {
        return { error: 'Failed to create account' };
      }

      console.log('[AuthContext] Auth user created, profile will be created by listener');

      // Step 2: Create user profile in profiles table (non-blocking)
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: authData.user.email || email,
          full_name: name,
          contact: contact || null,
          role: 'AFFILIATE',
          referral_code: 'JAN-' + Math.random().toString(36).substr(2, 4).toUpperCase()
        });

      if (profileError) {
        console.warn('[AuthContext] Profile creation error (non-fatal):', profileError);
        // Don't return error - user is still authenticated
      }

      return {};

    } catch (error) {
      console.error('[AuthContext] SignUp error:', error);
      return { error: (error as Error).message };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('[AuthContext] signIn attempt for:', email);

      // Step 1: Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      // Step 2: Return error if auth failed
      if (error) {
        console.error('[AuthContext] signInWithPassword error:', error.message);
        return { error: error.message };
      }

      // Step 3: Ensure user exists
      if (!data.user || !data.session) {
        console.error('[AuthContext] signInWithPassword succeeded but no user/session');
        return { error: 'Failed to sign in' };
      }

      console.log('[AuthContext] signInWithPassword successful, listener will handle user state');

      // onAuthStateChange listener will automatically fire and update user state
      return {};
    } catch (error) {
      console.error('[AuthContext] signIn exception:', error);
      return { error: (error as Error).message };
    }
  };

  const signOut = async () => {
    try {
      console.log('[AuthContext] signOut called');
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('[AuthContext] Error signing out:', error);
    }
  };

  const value: AuthContextType = {
    session,
    user,
    isLoading,
    signUp,
    signIn,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
