import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPhoneNumber,
  signOut as firebaseSignOut,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import { createId } from '@/lib/id';

/**
 * Auth providers for the sign-in screen.
 *
 * Both paths mint a real Firebase session when the native Firebase config is
 * present — that session's UID is what cloud backup keys its Firestore document
 * on. Without the config (a build where Firebase setup is not finished yet) both
 * fall back to a local-only identity: sign-in still works, backup simply cannot.
 *
 * Google: native sign-in sheet via @react-native-google-signin, whose idToken is
 * exchanged for a Firebase credential. Requires client IDs in env
 * (EXPO_PUBLIC_GOOGLE_*_CLIENT_ID — see .env.example); without them the button
 * explains what to configure instead of crashing.
 *
 * Phone: Firebase phone auth. The OTP is sent and verified by Firebase, so no
 * SMS provider of our own is involved.
 */

export interface GoogleClientIds {
  webClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
}

export function googleClientIds(): GoogleClientIds {
  return {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  };
}

/**
 * The web client ID is the one that matters: it is what Google signs the idToken
 * for, and that token is what Firebase accepts.
 */
export function isGoogleConfigured(): boolean {
  return Boolean(googleClientIds().webClientId);
}

export interface SignedInProfile {
  /** Firebase UID when Firebase is configured, otherwise a local synthetic id. */
  id: string;
  name: string;
  email: string;
}

let googleConfigured = false;

function configureGoogleSignIn(): void {
  if (googleConfigured) return;
  const ids = googleClientIds();
  GoogleSignin.configure({
    webClientId: ids.webClientId,
    iosClientId: ids.iosClientId,
  });
  googleConfigured = true;
}

export type GoogleSignInResult =
  | { status: 'success'; profile: SignedInProfile }
  /** Sheet dismissed — the caller should stay silent rather than show an error. */
  | { status: 'cancelled' }
  | { status: 'failed' };

export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!isGoogleConfigured()) return { status: 'failed' };
  try {
    configureGoogleSignIn();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (result.type !== 'success') return { status: 'cancelled' };

    const { idToken, user } = result.data;
    const fallbackName = user.name ?? user.email ?? 'Google user';

    if (!idToken || !isFirebaseConfigured()) {
      return {
        status: 'success',
        profile: { id: `google:${user.id}`, name: fallbackName, email: user.email },
      };
    }

    const credential = await signInWithCredential(
      getFirebaseAuth(),
      GoogleAuthProvider.credential(idToken),
    );
    return {
      status: 'success',
      profile: {
        id: credential.user.uid,
        name: credential.user.displayName ?? fallbackName,
        email: credential.user.email ?? user.email,
      },
    };
  } catch {
    return { status: 'failed' };
  }
}

/** Indian mobile: 10 digits, optionally prefixed +91. Returns normalized +91… or null. */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length !== 10 || !/^[6-9]/.test(local)) return null;
  return `+91${local}`;
}

/** Offline fallback code, used only in builds without Firebase configured. */
export const DEV_OTP_CODE = '123456';

/**
 * Held between requestOtp and verifyOtp. Safe as module state because the sign-in
 * screen drives this strictly sequentially — send, wait, verify.
 */
type PhoneConfirmation = Awaited<ReturnType<typeof signInWithPhoneNumber>>;

let pendingConfirmation: PhoneConfirmation | null = null;

export async function requestOtp(phone: string): Promise<{ ok: boolean }> {
  if (!isFirebaseConfigured()) return { ok: true };
  try {
    pendingConfirmation = await signInWithPhoneNumber(getFirebaseAuth(), phone);
    return { ok: true };
  } catch {
    pendingConfirmation = null;
    return { ok: false };
  }
}

export async function verifyOtp(
  phone: string,
  code: string,
): Promise<{ ok: true; userId: string } | { ok: false }> {
  if (!isFirebaseConfigured()) {
    if (code.trim() === DEV_OTP_CODE) return { ok: true, userId: `phone:${phone}:${createId()}` };
    return { ok: false };
  }
  if (!pendingConfirmation) return { ok: false };
  try {
    const credential = await pendingConfirmation.confirm(code.trim());
    pendingConfirmation = null;
    if (!credential?.user) return { ok: false };
    return { ok: true, userId: credential.user.uid };
  } catch {
    return { ok: false };
  }
}

/** Ends the Firebase session too, so backup stops and the next sign-in starts clean. */
export async function signOutEverywhere(): Promise<void> {
  pendingConfirmation = null;
  if (isGoogleConfigured()) {
    try {
      configureGoogleSignIn();
      await GoogleSignin.signOut();
    } catch {
      // Not signed in with Google — nothing to do.
    }
  }
  if (isFirebaseConfigured()) {
    try {
      await firebaseSignOut(getFirebaseAuth());
    } catch {
      // Already signed out.
    }
  }
}
