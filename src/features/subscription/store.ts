import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { create } from 'zustand';

import {
  hasBackupEntitlement,
  initRevenueCat,
  isRevenueCatConfigured,
} from '@/lib/revenuecat';

export type PurchaseResult =
  | { ok: true }
  | { ok: false; cancelled: boolean };

interface SubscriptionState {
  /** The single flag the backup gate reads. False until proven otherwise. */
  isSubscribed: boolean;
  /** True while a purchase or restore is in flight — drives the paywall buttons. */
  busy: boolean;
  packages: PurchasesPackage[];
  ready: boolean;
  init: () => Promise<void>;
  loadOfferings: () => Promise<void>;
  purchase: (pkg: PurchasesPackage) => Promise<PurchaseResult>;
  restore: () => Promise<PurchaseResult>;
}

/**
 * Cloud-backup entitlement, mirrored from RevenueCat.
 *
 * Deliberately not persisted: the native SDK already caches entitlements on the
 * device (including offline), so keeping a second copy in AsyncStorage would only
 * create a way for the paid gate to disagree with the store.
 */
/** Guards against a second customer-info listener under React StrictMode. */
let initialized = false;

export const useSubscriptionStore = create<SubscriptionState>()((set, get) => ({
  isSubscribed: false,
  busy: false,
  packages: [],
  ready: false,

  init: async () => {
    if (initialized) return;
    initialized = true;
    if (!isRevenueCatConfigured()) {
      set({ ready: true });
      return;
    }
    initRevenueCat();
    Purchases.addCustomerInfoUpdateListener((info) => {
      set({ isSubscribed: hasBackupEntitlement(info) });
    });
    try {
      const info = await Purchases.getCustomerInfo();
      set({ isSubscribed: hasBackupEntitlement(info) });
    } catch {
      // Offline or misconfigured — stay unsubscribed; the listener corrects it later.
    } finally {
      set({ ready: true });
    }
  },

  loadOfferings: async () => {
    if (!isRevenueCatConfigured()) return;
    try {
      const offerings = await Purchases.getOfferings();
      set({ packages: offerings.current?.availablePackages ?? [] });
    } catch {
      set({ packages: [] });
    }
  },

  purchase: async (pkg) => {
    if (get().busy) return { ok: false, cancelled: true };
    set({ busy: true });
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const subscribed = hasBackupEntitlement(customerInfo);
      set({ isSubscribed: subscribed });
      return subscribed ? { ok: true } : { ok: false, cancelled: false };
    } catch (error) {
      const cancelled = Boolean((error as { userCancelled?: boolean }).userCancelled);
      return { ok: false, cancelled };
    } finally {
      set({ busy: false });
    }
  },

  restore: async () => {
    if (get().busy) return { ok: false, cancelled: true };
    set({ busy: true });
    try {
      const info = await Purchases.restorePurchases();
      const subscribed = hasBackupEntitlement(info);
      set({ isSubscribed: subscribed });
      return subscribed ? { ok: true } : { ok: false, cancelled: false };
    } catch {
      return { ok: false, cancelled: false };
    } finally {
      set({ busy: false });
    }
  },
}));
