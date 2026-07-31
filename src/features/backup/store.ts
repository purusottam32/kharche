import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage, STORAGE_KEYS } from '@/lib/storage';

export type BackupStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface BackupState {
  /** Transient — deliberately not persisted, so a relaunch never restores 'syncing'. */
  status: BackupStatus;
  /** ISO timestamp of the last successful upload, for the Settings status line. */
  lastBackedUpAt: string | null;
  /**
   * UID whose cloud data has already been merged into this install. Keyed by UID
   * rather than a boolean so signing in as a different account restores again.
   */
  restoredForUid: string | null;
  hydrated: boolean;
  setStatus: (status: BackupStatus) => void;
  markSynced: (at: string) => void;
  markRestored: (uid: string) => void;
  setHydrated: () => void;
}

/** Cloud-backup progress. Local-only bookkeeping — never itself backed up. */
export const useBackupStore = create<BackupState>()(
  persist(
    (set) => ({
      status: 'idle',
      lastBackedUpAt: null,
      restoredForUid: null,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      setStatus: (status) => set({ status }),
      markSynced: (at) => set({ status: 'synced', lastBackedUpAt: at }),
      markRestored: (uid) => set({ restoredForUid: uid }),
    }),
    {
      name: STORAGE_KEYS.backup,
      storage: kvStorage,
      partialize: (state) => ({
        lastBackedUpAt: state.lastBackedUpAt,
        restoredForUid: state.restoredForUid,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
