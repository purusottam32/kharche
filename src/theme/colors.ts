/* eslint-disable @typescript-eslint/no-require-imports */
const { palette } = require('./palette.js') as { palette: Record<string, string> };

/** Typed access to the design palette for code that needs raw values (charts, navigation theme). */
export const colors = palette as {
  bg: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  borderSoft: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  inverse: string;
  accent: string;
  accentTint: string;
  positive: string;
  positiveTint: string;
  negative: string;
  negativeTint: string;
  catFood: string;
  catTransport: string;
  catStudy: string;
  catFun: string;
  catClothes: string;
  catOther: string;
};
