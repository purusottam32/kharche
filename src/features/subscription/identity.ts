import { useEffect, useRef } from 'react';

import { useFirebaseUid } from '@/hooks/use-firebase-uid';
import { hasBackupEntitlement, linkRevenueCatUser, unlinkRevenueCatUser } from '@/lib/revenuecat';

import { useSubscriptionStore } from './store';

/**
 * Keeps the RevenueCat account in step with the Firebase session.
 *
 * Without this the entitlement would be tied to an anonymous per-install ID, so
 * someone who paid on their old phone would be asked to pay again on the new one
 * — which defeats the point of a backup subscription. Pairing the two IDs means
 * signing in restores both the data and the purchase.
 */
export function useSubscriptionIdentity(): void {
  const uid = useFirebaseUid();
  const previousUid = useRef<string | null>(null);

  useEffect(() => {
    if (uid === previousUid.current) return;
    const hadUser = previousUid.current !== null;
    previousUid.current = uid;

    if (uid) {
      void linkRevenueCatUser(uid).then((info) => {
        if (info) useSubscriptionStore.setState({ isSubscribed: hasBackupEntitlement(info) });
      });
    } else if (hadUser) {
      void unlinkRevenueCatUser().then(() => {
        useSubscriptionStore.setState({ isSubscribed: false });
      });
    }
  }, [uid]);
}
