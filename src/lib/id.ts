import * as Crypto from 'expo-crypto';

/** RFC-4122 v4 UUID (PRD §6.2: id auto-generated, unique per entry). */
export function createId(): string {
  return Crypto.randomUUID();
}
