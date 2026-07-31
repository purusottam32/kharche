import { onAuthStateChanged } from '@react-native-firebase/auth';
import { useEffect, useState } from 'react';

import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';

/**
 * The current Firebase UID, or null when signed out or Firebase is not configured.
 * This is the identity cloud backup keys on — distinct from `useAuthStore.user`,
 * which also covers local-only sign-ins that were never verified by a server.
 */
export function useFirebaseUid(): string | null {
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    return onAuthStateChanged(getFirebaseAuth(), (user) => setUid(user?.uid ?? null));
  }, []);

  return uid;
}
