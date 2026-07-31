import { Platform } from 'react-native';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

/**
 * RevenueCat wrapper — one place that knows about API keys and entitlement names.
 *
 * Keys are public SDK keys (safe in the client, per RevenueCat's docs), so they
 * follow the same EXPO_PUBLIC_* convention as the Google client IDs in @/lib/auth.
 * Without them every call here no-ops and the app stays free and offline, exactly
 * as it behaves today.
 */

/** Must match the entitlement identifier configured in the RevenueCat dashboard. */
export const ENTITLEMENT_ID = 'cloud_backup';

function apiKey(): string | undefined {
  return Platform.OS === 'ios'
    ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY
    : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;
}

export function isRevenueCatConfigured(): boolean {
  return Boolean(apiKey());
}

let configured = false;

export function initRevenueCat(): void {
  const key = apiKey();
  if (!key || configured) return;
  Purchases.configure({ apiKey: key });
  configured = true;
}

export function hasBackupEntitlement(info: CustomerInfo | null): boolean {
  return Boolean(info?.entitlements.active[ENTITLEMENT_ID]);
}

/**
 * Ties the RevenueCat account to the Firebase UID, so an entitlement bought on
 * one phone is recognised when the same person signs in on another.
 */
export async function linkRevenueCatUser(uid: string): Promise<CustomerInfo | null> {
  if (!isRevenueCatConfigured()) return null;
  try {
    const { customerInfo } = await Purchases.logIn(uid);
    return customerInfo;
  } catch {
    return null;
  }
}

export async function unlinkRevenueCatUser(): Promise<void> {
  if (!isRevenueCatConfigured()) return;
  try {
    await Purchases.logOut();
  } catch {
    // Already anonymous — nothing to detach.
  }
}
