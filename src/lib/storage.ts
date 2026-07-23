import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Namespaced storage keys (PRD §6.3).
 *
 * The adapter below is deliberately MMKV-shaped: to move to react-native-mmkv
 * for a production dev-client build, swap the AsyncStorage calls for an MMKV
 * instance here — nothing else in the app changes.
 */
export const STORAGE_KEYS = {
  expenses: 'kharche:expenses',
  lendings: 'kharche:lendings',
  settings: 'kharche:settings',
  auth: 'kharche:auth',
  backup: 'kharche:backup',
} as const;

/** Fails soft: a storage error must never crash the app (PRD Phase 4 — graceful storage failure). */
const safeAsyncStorage: StateStorage = {
  async getItem(name) {
    try {
      return await AsyncStorage.getItem(name);
    } catch {
      return null;
    }
  },
  async setItem(name, value) {
    try {
      await AsyncStorage.setItem(name, value);
    } catch {
      // Swallow: in-memory state stays correct; the next successful write persists it.
    }
  },
  async removeItem(name) {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // Swallow — see setItem.
    }
  },
};

export const kvStorage = createJSONStorage(() => safeAsyncStorage);
