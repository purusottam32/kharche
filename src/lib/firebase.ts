import { getApps } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';

/**
 * Lazy Firebase accessors.
 *
 * Firebase is configured natively (google-services.json / GoogleService-Info.plist
 * baked in at build time), not through env vars — so `isFirebaseConfigured` asks
 * the native layer whether a default app exists rather than reading process.env.
 * Mirrors the `isGoogleConfigured()` guard in @/lib/auth: a build without the
 * config files degrades to local-only instead of crashing.
 */
export function isFirebaseConfigured(): boolean {
  try {
    return getApps().length > 0;
  } catch {
    return false;
  }
}

export function getFirebaseAuth() {
  return getAuth();
}

export function getDb() {
  return getFirestore();
}
