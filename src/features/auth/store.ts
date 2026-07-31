import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { signOutEverywhere } from '@/lib/auth';
import { kvStorage, STORAGE_KEYS } from '@/lib/storage';

export type AuthProvider = 'google' | 'phone';

export interface AuthUser {
  id: string;
  name: string;
  provider: AuthProvider;
  email?: string;
  phone?: string;
}

interface AuthState {
  user: AuthUser | null;
  /** True once the user has picked sign-in OR skip — gates the sign-in screen. */
  authChoiceMade: boolean;
  hydrated: boolean;
  signIn: (user: AuthUser) => void;
  skipSignIn: () => void;
  signOut: () => void;
  setHydrated: () => void;
}

/**
 * Account identity. Kharche stays local-first: signing in (or skipping)
 * never gates the data — it only attaches an identity for future sync.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      authChoiceMade: false,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      signIn: (user) => set({ user, authChoiceMade: true }),
      skipSignIn: () => set({ user: null, authChoiceMade: true }),
      // Signing out returns to the sign-in screen (it still offers Skip). The
      // Firebase/Google session goes with it, which is what stops cloud backup —
      // leaving it attached would keep uploading for an account nobody is using.
      signOut: () => {
        void signOutEverywhere();
        set({ user: null, authChoiceMade: false });
      },
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: kvStorage,
      partialize: (state) => ({ user: state.user, authChoiceMade: state.authChoiceMade }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
