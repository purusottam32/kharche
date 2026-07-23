import { createId } from '@/lib/id';

/**
 * Auth providers for the sign-in screen.
 *
 * Google: OAuth via expo-auth-session. Requires client IDs in env
 * (EXPO_PUBLIC_GOOGLE_*_CLIENT_ID — see .env.example); without them the
 * button explains what to configure instead of crashing.
 *
 * Phone: UI-complete OTP flow backed by a DEV verifier (code 123456) so the
 * flow works end-to-end offline. Wire `requestOtp`/`verifyOtp` to a real
 * SMS backend (Firebase Auth / Supabase + SMS provider) before release —
 * both return shapes are already backend-compatible.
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

export function isGoogleConfigured(): boolean {
  const ids = googleClientIds();
  return Boolean(ids.webClientId || ids.iosClientId || ids.androidClientId);
}

export interface GoogleProfile {
  id: string;
  name: string;
  email: string;
}

/** Fetch the signed-in user's profile with the OAuth access token. */
export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile | null> {
  try {
    const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string; name?: string; email?: string };
    if (!data.id) return null;
    return { id: data.id, name: data.name ?? data.email ?? 'Google user', email: data.email ?? '' };
  } catch {
    return null;
  }
}

/** Indian mobile: 10 digits, optionally prefixed +91. Returns normalized +91… or null. */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length !== 10 || !/^[6-9]/.test(local)) return null;
  return `+91${local}`;
}

/** DEV OTP — replace with a real SMS backend before release. */
export const DEV_OTP_CODE = '123456';

export async function requestOtp(_phone: string): Promise<{ ok: boolean }> {
  // Real implementation: call your SMS backend here.
  return { ok: true };
}

export async function verifyOtp(
  phone: string,
  code: string,
): Promise<{ ok: true; userId: string } | { ok: false }> {
  // Real implementation: verify against your SMS backend here.
  if (code.trim() === DEV_OTP_CODE) return { ok: true, userId: `phone:${phone}:${createId()}` };
  return { ok: false };
}
