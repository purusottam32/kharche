/**
 * Pre-build for design-sync: compiles the Kharche RN components into a
 * web-ready ESM dist the converter can consume.
 *
 * Why this exists: the app is Expo/React Native — `react-native` is
 * Flow-typed source esbuild can't parse, and NativeWind styling needs its
 * JSX interop runtime. This build aliases react-native → react-native-web,
 * uses `jsxImportSource: "nativewind"` so className works on web, and
 * compiles the Tailwind classes to real CSS.
 *
 * Outputs (all under .design-sync/dist/):
 *   index.js     — ESM bundle, react/react-dom external
 *   index.d.ts   — type re-export into the tsc-emitted declaration tree
 *   types/**     — declarations emitted by tsc
 *   kharche.css  — compiled Tailwind stylesheet (tokens + utilities)
 */
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as esbuild from '../.ds-sync/node_modules/esbuild/lib/main.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = resolve(here, 'dist');
mkdirSync(out, { recursive: true });

const requireFromRepo = createRequire(resolve(root, 'package.json'));
const babel = requireFromRepo('@babel/core');

// Reanimated's reactivity (useAnimatedStyle updaters re-running when shared
// values change) only works when the worklets Babel plugin has processed the
// code — Metro applies it via babel-preset-expo; esbuild must do it here.
// Without it, animated styles commit exactly one frame and freeze.
const workletsBabelPlugin = {
  name: 'worklets-babel',
  setup(b) {
    const needsBabel = (path) =>
      /[\\/]src[\\/]/.test(path) && path.startsWith(root) && !path.includes('node_modules')
        ? true
        : /[\\/]node_modules[\\/](react-native-reanimated|react-native-worklets)[\\/]/.test(path);
    b.onLoad({ filter: /\.(m?js|jsx|tsx?)$/ }, async (args) => {
      if (!needsBabel(args.path)) return undefined;
      const source = readFileSync(args.path, 'utf8');
      const result = await babel.transformAsync(source, {
        filename: args.path,
        babelrc: false,
        configFile: false,
        presets: [[requireFromRepo.resolve('@babel/preset-typescript'), { isTSX: true, allExtensions: true }]],
        plugins: [requireFromRepo.resolve('react-native-worklets/plugin')],
        sourceMaps: false,
        compact: false,
      });
      // JSX passes through untouched so esbuild still applies the nativewind
      // jsxImportSource; TypeScript is stripped by the preset.
      return { contents: result.code, loader: 'jsx' };
    });
  },
};

// 1. JS bundle
await esbuild.build({
  entryPoints: [resolve(here, 'entry.ts')],
  outfile: resolve(out, 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  jsxImportSource: 'nativewind',
  alias: {
    'react-native': 'react-native-web',
    '@': resolve(root, 'src'),
  },
  // RN platform-extension resolution: prefer .web.* variants.
  resolveExtensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.mjs', '.json'],
  mainFields: ['browser', 'module', 'main'],
  loader: {
    // Expo packages ship JSX inside .js files.
    '.js': 'jsx',
    '.ttf': 'dataurl',
    '.otf': 'dataurl',
    '.woff': 'dataurl',
    '.woff2': 'dataurl',
    '.png': 'dataurl',
    '.svg': 'dataurl',
  },
  plugins: [
    workletsBabelPlugin,
    {
      // Map react/react-dom to the page-level globals (window.React /
      // window.ReactDOM) — same technique as the design-sync converter's
      // shim. The dist must share the host page's React instance: a second
      // bundled copy breaks hooks. CJS deps (react-native-web) `require()`
      // react, which esbuild can't leave external in ESM output, so shims
      // beat externals here.
      name: 'react-window-shims',
      setup(b) {
        b.onResolve({ filter: /^react$/ }, () => ({ path: 'react-shim', namespace: 'shim' }));
        b.onResolve({ filter: /^react\/jsx(-dev)?-runtime$/ }, () => ({ path: 'react-shim', namespace: 'shim' }));
        b.onResolve({ filter: /^react-dom(\/client)?$/ }, () => ({ path: 'react-dom-shim', namespace: 'shim' }));
        b.onResolve({ filter: /^react-is$/ }, () => ({ path: 'react-is-shim', namespace: 'shim' }));
        b.onLoad({ filter: /^react-shim$/, namespace: 'shim' }, () => ({
          contents: `var R=window.React;
function np(p,k){var o={};for(var x in p)if(x!=="children")o[x]=p[x];if(k!==void 0)o.key=k;return o}
function jsx(t,p,k){var c=p&&p.children;return c===void 0?R.createElement(t,np(p,k)):R.createElement(t,np(p,k),c)}
function jsxs(t,p,k){return R.createElement.apply(R,[t,np(p,k)].concat(p.children))}
module.exports=R;
module.exports.jsx=jsx;module.exports.jsxs=jsxs;module.exports.jsxDEV=function(t,p,k,s){return(s?jsxs:jsx)(t,p,k)};
module.exports.Fragment=R.Fragment;`,
          loader: 'js',
        }));
        b.onLoad({ filter: /^react-dom-shim$/, namespace: 'shim' }, () => ({
          contents:
            'var D=window.ReactDOM,n=function(){};' +
            'module.exports=Object.assign({preload:n,preinit:n,preconnect:n,prefetchDNS:n,preloadModule:n,preinitModule:n},D);',
          loader: 'js',
        }));
        b.onLoad({ filter: /^react-is-shim$/, namespace: 'shim' }, () => ({
          contents: `var R=window.React;
var FWD=Symbol.for("react.forward_ref"),MEMO=Symbol.for("react.memo"),PORTAL=Symbol.for("react.portal"),LAZY=Symbol.for("react.lazy");
function tt(o){return o!=null&&typeof o==="object"?(R.isValidElement(o)?(o.type&&o.type.$$typeof)||o.type:o.$$typeof):undefined}
exports.typeOf=tt;
exports.isElement=R.isValidElement;
exports.isValidElementType=function(t){return typeof t==="string"||typeof t==="function"||(t!=null&&typeof t==="object"&&t.$$typeof!=null)};
exports.isFragment=function(o){return R.isValidElement(o)&&o.type===R.Fragment};
exports.isForwardRef=function(o){return tt(o)===FWD};
exports.isMemo=function(o){return tt(o)===MEMO};
exports.ForwardRef=FWD;exports.Memo=MEMO;exports.Portal=PORTAL;exports.Lazy=LAZY;
exports.Fragment=R.Fragment;`,
          loader: 'js',
        }));
      },
    },
    {
      // expo-font's SSR context imports node:async_hooks; previews are
      // browser-only, so stub AsyncLocalStorage with a no-op.
      name: 'node-async-hooks-stub',
      setup(b) {
        b.onResolve({ filter: /^node:async_hooks$/ }, () => ({
          path: 'async-hooks-stub',
          namespace: 'stub',
        }));
        b.onLoad({ filter: /^async-hooks-stub$/, namespace: 'stub' }, () => ({
          contents:
            'export class AsyncLocalStorage { getStore() { return undefined; } run(_s, fn, ...a) { return fn(...a); } }',
          loader: 'js',
        }));
      },
    },
  ],
  define: {
    __DEV__: 'false',
    'process.env.NODE_ENV': '"production"',
    'process.env.EXPO_OS': '"web"',
  },
  banner: {
    // Some Expo/RN deps read the bare `process` and `global` globals at runtime.
    js: "var process=globalThis.process||{env:{NODE_ENV:'production',EXPO_OS:'web'}};var global=globalThis;",
  },
  logLevel: 'info',
});

// 2. Declarations. tsc mirrors the source layout, which puts the entry at
// types/.design-sync/entry.d.ts — a dot-directory the converter's .d.ts glob
// skips. Relocate it to a dot-free path and fix its relative imports.
execSync('npx tsc -p .design-sync/tsconfig.dts.json', { cwd: root, stdio: 'inherit' });
{
  const { readFileSync, rmSync } = await import('node:fs');
  const emitted = resolve(out, 'types', '.design-sync', 'entry.d.ts');
  const relocated = readFileSync(emitted, 'utf8').replaceAll("'../src/", "'./src/");
  writeFileSync(resolve(out, 'types', 'entry.d.ts'), relocated);
  rmSync(resolve(out, 'types', '.design-sync'), { recursive: true, force: true });
}
writeFileSync(resolve(out, 'index.d.ts'), "export * from './types/entry';\n");

// 3. Tailwind CSS (tokens + utility vocabulary for previews and designs)
execSync(
  'npx tailwindcss -c .design-sync/tailwind.sync.js -i src/global.css -o .design-sync/dist/kharche.css --minify',
  { cwd: root, stdio: 'inherit' },
);

console.log('web dist ready:', out);
