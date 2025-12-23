import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export type AppRole = 'admin' | 'department_head' | 'team_lead' | 'project_manager' | 'specialist' | 'client';
export type TrafficSourceType = 'yandex' | 'google' | 'vk' | 'telegram' | 'facebook' | 'avito' | 'market_platform' | 'other';

interface UserRole {
  id: string;
  role: AppRole;
  traffic_source: TrafficSourceType | null;
  parent_user_id: string | null;
}

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  userRoles: UserRole[];
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  isAdmin: () => boolean;
  isDepartmentHead: () => boolean;
  isTeamLead: () => boolean;
  isProjectManager: () => boolean;
  isSpecialist: () => boolean;
  isClient: () => boolean;
  getUserTrafficSource: () => TrafficSourceType | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (userId: string) => {
    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    setProfile(profileData);

    // Fetch roles
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('*')
      .eq('user_id', userId);
    
    setUserRoles(rolesData || []);
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Defer Supabase calls with setTimeout
        if (session?.user) {
          setTimeout(() => {
            fetchUserData(session.user.id);
          }, 0);
        } else {
          setProfile(null);
          setUserRoles([]);
        }
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserData(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName
        }
      }
    });

    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setUserRoles([]);
  };

  const hasRole = (role: AppRole): boolean => {
    return userRoles.some(r => r.role === role);
  };

  const isAdmin = () => hasRole('admin');
  const isDepartmentHead = () => hasRole('department_head');
  const isTeamLead = () => hasRole('team_lead');
  const isProjectManager = () => hasRole('project_manager');
  const isSpecialist = () => hasRole('specialist');
  const isClient = () => hasRole('client');

  const getUserTrafficSource = (): TrafficSourceType | null => {
    const deptRole = userRoles.find(r => r.role === 'department_head');
    return deptRole?.traffic_source || null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        userRoles,
        loading,
        signUp,
        signIn,
        signOut,
        hasRole,
        isAdmin,
        isDepartmentHead,
        isTeamLead,
        isProjectManager,
        isSpecialist,
        isClient,
        getUserTrafficSource
      }}
    >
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
