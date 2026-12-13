import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentSessionUser,
  getOrCreateUserProfile,
  getUserProfile,
  registerLocalAccount,
  signInLocalAccount,
  signOutLocalSession,
  updateUserProfileRecord,
} from '../lib/storage';
import type { AuthUser, UserProfile, UserRole } from '../types/career';

interface AuthContextValue {
  authReady: boolean;
  currentUser: AuthUser | null;
  profile: UserProfile | null;
  profileLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
  ) => Promise<void>;
  saveUserProfile: (updates: {
    fullName: string;
    headline: string;
    organization: string;
    resumeSummary: string;
    skills: string[];
  }) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    const sessionUser = getCurrentSessionUser();
    setCurrentUser(sessionUser);
    if (sessionUser) {
      const existing =
        getUserProfile(sessionUser.uid) ||
        getOrCreateUserProfile(sessionUser.uid, {
          fullName: sessionUser.fullName,
          email: sessionUser.email,
          role: sessionUser.role,
        });
      setProfile(existing);
    } else {
      setProfile(null);
    }
    setProfileLoading(false);
    setAuthReady(true);
  }, []);

  const signInWithEmail = async (email: string, password: string): Promise<void> => {
    const { user, profile: loadedProfile } = signInLocalAccount(email, password);
    setCurrentUser(user);
    setProfile(loadedProfile);
  };

  const signUpWithEmail = async (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
  ): Promise<void> => {
    const { user, profile: createdProfile } = registerLocalAccount({
      fullName,
      email,
      password,
      role,
    });
    setCurrentUser(user);
    setProfile(createdProfile);
  };

  const saveUserProfile = async (updates: {
    fullName: string;
    headline: string;
    organization: string;
    resumeSummary: string;
    skills: string[];
  }) => {
    if (!currentUser) return;
    const updated = updateUserProfileRecord(currentUser.uid, updates);
    if (updated) {
      setProfile(updated);
      setCurrentUser((prev) => (prev ? { ...prev, fullName: updated.fullName } : prev));
    }
  };

  const signOutUser = async () => {
    signOutLocalSession();
    setCurrentUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        currentUser,
        profile,
        profileLoading,
        signInWithEmail,
        signUpWithEmail,
        saveUserProfile,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
