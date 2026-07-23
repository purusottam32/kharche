/**
 * Tailwind config for the design-sync web dist.
 * Same theme as the app (single source: tailwind.config.js), plus:
 *  - content includes authored previews, so their layout classes compile
 *  - a safelist pregenerates the core utility vocabulary the design agent
 *    composes with (token colors, spacing scale, flex, type scale)
 *  - `important: true` so utilities beat react-native-web's runtime-injected
 *    default styles (which land later in the cascade and would otherwise tie-win)
 */
const base = require('../tailwind.config.js');

module.exports = {
  ...base,
  important: true,
  content: ['./src/**/*.{ts,tsx}', './.design-sync/previews/**/*.tsx'],
  safelist: [
    { pattern: /^(bg|text|border)-(bg|surface|raised|line|line-soft|ink|ink-soft|ink-muted|inverse|accent|positive|negative)$/ },
    { pattern: /^rounded(-(card|sheet|chip|sm|md|lg|xl|2xl|3xl|full))?$/ },
    { pattern: /^rounded-t-(sheet|2xl|3xl)$/ },
    { pattern: /^(flex|flex-row|flex-col|flex-wrap|flex-1|hidden|relative|absolute|inset-0|shrink-0|grow)$/ },
    { pattern: /^(items|justify|self|content)-(start|end|center|between|around|stretch|baseline)$/ },
    { pattern: /^(gap|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr)-(0|0\.5|1|1\.5|2|2\.5|3|3\.5|4|5|6|8|10|12|16|20|24)$/ },
    { pattern: /^(w|h)-(4|5|6|7|8|9|10|11|12|14|16|20|24|28|32|40|48|56|64|px|full|screen)$/ },
    { pattern: /^(min-h|min-w|max-w)-(full|xs|sm|md|lg|xl|2xl)$/ },
    { pattern: /^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|center|left|right)$/ },
    { pattern: /^font-(normal|medium|semibold|bold)$/ },
    { pattern: /^(tracking)-(tighter|tight|normal|wide|wider|widest)$/ },
    { pattern: /^(leading)-(none|tight|snug|normal|relaxed|4|5|6|7|8)$/ },
    { pattern: /^opacity-(0|40|50|60|80|100)$/ },
    { pattern: /^overflow-(hidden|auto)$/ },
    { pattern: /^(uppercase|capitalize|italic)$/ },
    { pattern: /^border(-(t|b|l|r|2))?$/ },
    { pattern: /^z-(0|10|20|40|50)$/ },
  ],
};
