const { palette } = require('./src/theme/palette.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: palette.bg,
        surface: palette.surface,
        raised: palette.surfaceRaised,
        line: palette.border,
        'line-soft': palette.borderSoft,
        ink: palette.ink,
        'ink-soft': palette.inkSoft,
        'ink-muted': palette.inkMuted,
        inverse: palette.inverse,
        accent: palette.accent,
        positive: palette.positive,
        negative: palette.negative,
      },
      borderRadius: {
        card: '20px',
        sheet: '28px',
        chip: '999px',
      },
    },
  },
  plugins: [],
};
