/**
 * Single source of truth for the Kharche color system.
 * Consumed by tailwind.config.js (CJS require) and src/theme/colors.ts (typed re-export).
 *
 * v3 visual language — minimal aesthetic: warm paper canvas, near-black ink,
 * hairline borders, flat surfaces (no shadows/glows), one deep-saffron accent.
 * Color is reserved for meaning: green = money in, red = money out.
 */
const palette = {
  // Canvas
  bg: '#FAFAF7',
  surface: '#FFFFFF',
  surfaceRaised: '#F1F1EC',
  border: '#E5E5DF',
  borderSoft: '#EFEFE9',

  // Ink scale (all AA on the paper canvas)
  ink: '#1B1B18',
  inkSoft: '#63635B',
  inkMuted: '#8A8A80',
  /** Text/icons placed on ink-filled surfaces (primary button, center tab). */
  inverse: '#FAFAF7',

  // Single brand accent — deep saffron, used sparingly
  accent: '#C2410C',
  accentTint: 'rgba(194, 65, 12, 0.08)',

  // Semantic
  positive: '#15803D',
  positiveTint: 'rgba(21, 128, 61, 0.08)',
  negative: '#B91C1C',
  negativeTint: 'rgba(185, 28, 28, 0.07)',

  // Category colors (PRD US-03: unique color per category) — muted, AA-safe on white
  catFood: '#C2410C',
  catTransport: '#0E7490',
  catStudy: '#4F46E5',
  catFun: '#9333EA',
  catClothes: '#DB2777',
  catOther: '#57534E',
};

module.exports = { palette };
