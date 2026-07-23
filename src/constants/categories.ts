import type Ionicons from '@expo/vector-icons/Ionicons';

import { colors } from '@/theme/colors';
import type { CategoryId } from '@/types/models';

export type CategoryIcon = keyof typeof Ionicons.glyphMap;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  icon: CategoryIcon;
  color: string;
}

/** Exactly 6 categories in MVP (US-03), each with a unique color and vector icon. */
export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'food', label: 'Food', icon: 'restaurant-outline', color: colors.catFood },
  { id: 'transport', label: 'Transport', icon: 'bus-outline', color: colors.catTransport },
  { id: 'study', label: 'Study', icon: 'book-outline', color: colors.catStudy },
  { id: 'fun', label: 'Fun', icon: 'game-controller-outline', color: colors.catFun },
  { id: 'clothes', label: 'Clothes', icon: 'shirt-outline', color: colors.catClothes },
  { id: 'other', label: 'Other', icon: 'receipt-outline', color: colors.catOther },
] as const;

/** Default pre-selected category (US-03). */
export const DEFAULT_CATEGORY: CategoryId = 'food';

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id: CategoryId): CategoryMeta {
  // Map is built from CATEGORY_IDS-typed entries, so lookup can't miss.
  return byId.get(id) as CategoryMeta;
}
