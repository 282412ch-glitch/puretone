import type { Plugin } from 'vite';

/**
 * Converts an Oklab (L in [0..1], a, b) color into sRGB [0..255] channels
 * using Björn Ottosson's exact inverse Oklab matrix.
 */
function oklabToSrgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const linR = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const linG = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const linB = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  const toByte = (c: number) => {
    const clamped = Math.max(0, Math.min(1, c));
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, encoded)) * 255);
  };

  return [toByte(linR), toByte(linG), toByte(linB)];
}

function parseNumericToken(token: string, isPercentScale = false): number {
  const t = token.trim().toLowerCase();
  if (!t || t === 'none') return 0;
  if (t.endsWith('%')) {
    const n = parseFloat(t.slice(0, -1));
    return Number.isFinite(n) ? (isPercentScale ? n / 100 : n / 100) : 0;
  }
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : 0;
}

function formatRgb(r: number, g: number, b: number, alphaRaw?: string): string {
  if (!alphaRaw) return `rgb(${r},${g},${b})`;
  const a = Math.max(0, Math.min(1, parseNumericToken(alphaRaw, true)));
  if (a >= 0.999) return `rgb(${r},${g},${b})`;
  return `rgba(${r},${g},${b},${Number(a.toFixed(3))})`;
}

/** Replaces all `oklch(...)` and `oklab(...)` functions with exact sRGB `rgb(...)`/`rgba(...)` for Chrome < 111. */
export function convertOkColorsToSrgb(css: string): string {
  let out = css.replace(/oklch\(\s*([^)]+?)\s*\)/gi, (_m, inner: string) => {
    const [coordsPart, alphaPart] = inner.split('/');
    const parts = coordsPart.trim().split(/\s+/);
    if (parts.length < 3) return _m;
    const L = parseNumericToken(parts[0], true);
    const C = parseNumericToken(parts[1], false);
    const hRaw = parts[2].trim().toLowerCase();
    let hDeg = 0;
    if (hRaw !== 'none') {
      if (hRaw.endsWith('rad')) hDeg = (parseFloat(hRaw) * 180) / Math.PI;
      else if (hRaw.endsWith('turn')) hDeg = parseFloat(hRaw) * 360;
      else if (hRaw.endsWith('grad')) hDeg = parseFloat(hRaw) * 0.9;
      else hDeg = parseFloat(hRaw) || 0;
    }
    const hRad = (hDeg * Math.PI) / 180;
    const [r, g, b] = oklabToSrgb(L, C * Math.cos(hRad), C * Math.sin(hRad));
    return formatRgb(r, g, b, alphaPart);
  });

  out = out.replace(/oklab\(\s*([^)]+?)\s*\)/gi, (_m, inner: string) => {
    const [coordsPart, alphaPart] = inner.split('/');
    const parts = coordsPart.trim().split(/\s+/);
    if (parts.length < 3) return _m;
    const L = parseNumericToken(parts[0], true);
    const a = parseNumericToken(parts[1], false);
    const b = parseNumericToken(parts[2], false);
    const [r, g, bCh] = oklabToSrgb(L, a, b);
    return formatRgb(r, g, bCh, alphaPart);
  });

  return out;
}

/** Finds matching closing brace `}` for an opening `{` at `openIdx`, skipping strings and comments. */
function findMatchingBrace(css: string, openIdx: number): number {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = openIdx; i < css.length; i += 1) {
    const ch = css[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) return css.length - 1;
      i = end + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Unwraps every CSS Cascade `@layer <name> { ... }` block and drops bare `@layer a, b;`
 * declarations so Android 8-11 / ColorOS 11.1 WebView (Chromium 80-98, pre-@layer) parses
 * 100% of Tailwind CSS v4 styles in exact cascade order!
 */
export function unwrapCssLayers(css: string): string {
  let out = '';
  let i = 0;
  const len = css.length;

  while (i < len) {
    // Preserve comments verbatim
    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) {
        out += css.slice(i);
        break;
      }
      out += css.slice(i, end + 2);
      i = end + 2;
      continue;
    }

    if (
      css[i] === '@' &&
      css.slice(i, i + 6).toLowerCase() === '@layer' &&
      /[\s{;]/.test(css[i + 6] || '')
    ) {
      // Scan forward to `{` or `;`
      let j = i + 6;
      while (j < len && css[j] !== '{' && css[j] !== ';') j += 1;
      if (j >= len) break;

      if (css[j] === ';') {
        // Bare `@layer theme, base, components, utilities;` -> drop
        i = j + 1;
        continue;
      }

      const layerName = css.slice(i + 6, j).trim();
      const closeIdx = findMatchingBrace(css, j);
      if (closeIdx < 0) {
        out += css.slice(i);
        break;
      }

      let inner = css.slice(j + 1, closeIdx);
      // Recursively unwrap any nested @layer
      inner = unwrapCssLayers(inner);

      // Tailwind v4's `@layer properties` wraps `--tw-*` defaults inside a Safari/Firefox-only
      // `@supports (...)` guard because it assumes Chrome 111+ has `@property`.
      // Chrome 80-84 lacks `@property`, so unwrap that outer `@supports` guard to initialize
      // all `--tw-*` defaults universally!
      if (layerName === 'properties' && inner.trimStart().startsWith('@supports')) {
        const braceStart = inner.indexOf('{');
        const braceEnd = braceStart >= 0 ? findMatchingBrace(inner, braceStart) : -1;
        if (braceStart >= 0 && braceEnd > braceStart) {
          inner = inner.slice(braceStart + 1, braceEnd);
        }
      }

      out += inner;
      i = closeIdx + 1;
      continue;
    }

    out += css[i];
    i += 1;
  }

  return out;
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let inStr: string | null = null;
  let start = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inStr) {
      if (ch === '\\') i += 1;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      continue;
    }
    if (ch === '(') depthParen += 1;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '[') depthBracket += 1;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === ',' && depthParen === 0 && depthBracket === 0) {
      parts.push(input.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(input.slice(start));
  return parts;
}

/**
 * Unwraps `:where(...)` selectors so Chromium 80-87 WebView doesn't discard Tailwind v4's
 * `space-y-*`, `divide-y`, `divide-*`, or base reset rules.
 *
 * CRITICAL: Multi-branch `:where(A, B)` attached to a prefix selector (such as Tailwind v4's
 * `.dark\:text-\[\#4ade80\]:where(.dark,.dark *)`) MUST distribute the prefix/suffix across
 * every branch — naive stripping turns it into `.dark\:...dark, .dark *` which hijacks EVERY
 * element inside `.dark`!
 */
export function unwrapWhereSelectors(css: string): string {
  // Handle known base reset patterns with comma lists cleanly first
  let out = css
    .replace(
      /button,input:where\(\[type=button\],\[type=reset\],\[type=submit\]\)/g,
      'button,input[type=button],input[type=reset],input[type=submit]',
    )
    .replace(/:where\(select:is\(\[multiple\],\[size\]\)\)\s*optgroup/g, 'select[multiple] optgroup,select[size] optgroup')
    .replace(/\[hidden\]:where\(:not\(\[hidden=until-found\]\)\)/g, '[hidden]')
    .replace(/:-moz-focusring:where\(:not\(iframe\)\)/g, ':-moz-focusring');

  // Iteratively unwrap remaining `:where(...)` while distributing multi-branch selector lists safely
  let guard = 0;
  while (out.includes(':where(') && guard < 12) {
    guard += 1;
    let result = '';
    let i = 0;
    let changed = false;

    while (i < out.length) {
      if (out.slice(i, i + 7) === ':where(') {
        let depth = 0;
        let j = i + 6;
        for (; j < out.length; j += 1) {
          if (out[j] === '(') depth += 1;
          else if (out[j] === ')') {
            depth -= 1;
            if (depth === 0) break;
          }
        }
        if (depth === 0) {
          const inner = out.slice(i + 7, j);
          const branches = splitTopLevelCommas(inner).map((b) => b.trim()).filter(Boolean);
          if (branches.length <= 1) {
            result += branches[0] ?? '';
            i = j + 1;
            changed = true;
            continue;
          }

          // Multi-branch `:where(A, B)`: find enclosing selector prefix (in `result`) and suffix (after `j`)
          let prefixStart = result.length;
          let pDepth = 0;
          let bDepth = 0;
          while (prefixStart > 0) {
            const c = result[prefixStart - 1];
            if (c === ')') pDepth += 1;
            else if (c === '(') pDepth = Math.max(0, pDepth - 1);
            else if (c === ']') bDepth += 1;
            else if (c === '[') bDepth = Math.max(0, bDepth - 1);
            else if (pDepth === 0 && bDepth === 0 && (c === '{' || c === '}' || c === ',' || c === ';')) {
              break;
            }
            prefixStart -= 1;
          }
          const prefix = result.slice(prefixStart);

          let suffixEnd = j + 1;
          let spDepth = 0;
          let sbDepth = 0;
          while (suffixEnd < out.length) {
            const c = out[suffixEnd];
            if (c === '(') spDepth += 1;
            else if (c === ')') spDepth = Math.max(0, spDepth - 1);
            else if (c === '[') sbDepth += 1;
            else if (c === ']') sbDepth = Math.max(0, sbDepth - 1);
            else if (spDepth === 0 && sbDepth === 0 && (c === '{' || c === '}' || c === ',' || c === ';')) {
              break;
            }
            suffixEnd += 1;
          }
          const suffix = out.slice(j + 1, suffixEnd);

          const trimmedPrefix = prefix.trimStart();
          const leadingWs = prefix.slice(0, prefix.length - trimmedPrefix.length);
          const expanded = branches
            .map((branch) => {
              if (trimmedPrefix && /(?:^|[\s>+~])\*$/.test(branch)) {
                // e.g. prefix `.foo` + branch `.dark *` -> `.dark .foo` (NEVER bare `.dark *`!)
                return `${branch.slice(0, -1)}${trimmedPrefix}${suffix}`;
              }
              return `${trimmedPrefix}${branch}${suffix}`;
            })
            .join(',');

          result = result.slice(0, prefixStart) + leadingWs + expanded;
          i = suffixEnd;
          changed = true;
          continue;
        }
      }
      result += out[i];
      i += 1;
    }

    out = result;
    if (!changed) break;
  }

  return out;
}

/**
 * Expands `inset: <single-val>` to `top:<v>;right:<v>;bottom:<v>;left:<v>` for Chrome 80-86,
 * and replaces Tailwind v4 standalone `translate:` / `scale:` properties with `transform:` for Chrome < 104.
 */
export function downlevelLayoutAndTransforms(css: string): string {
  let out = css;

  // 1. Expand single-value `inset:` shorthand (`inset:0`, `inset:0px`, `inset:4px`, `inset:var(--x)`)
  out = out.replace(
    /([{;])inset\s*:\s*([^;{}!\s]+)(\s*!important)?(?=[;}])/g,
    (_m, sep: string, val: string, imp: string = '') =>
      `${sep}top:${val}${imp};right:${val}${imp};bottom:${val}${imp};left:${val}${imp}`,
  );

  // 2. Replace standalone `translate:` and `scale:` emitted by Tailwind v4 with `transform:` (Chrome 36+)
  out = out.replace(
    /([{;])translate\s*:\s*var\(--tw-translate-x\)\s+var\(--tw-translate-y\)(?=[;}])/g,
    '$1transform:translate3d(var(--tw-translate-x,0),var(--tw-translate-y,0),0)',
  );
  out = out.replace(
    /([{;])scale\s*:\s*var\(--tw-scale-x\)\s+var\(--tw-scale-y\)(?=[;}])/g,
    '$1transform:scale(var(--tw-scale-x,1),var(--tw-scale-y,1))',
  );

  // 3. Improve Tailwind v4 `bg-[var(--accent)]/10..25` fallback on Chrome < 111 (where color-mix isn't supported)
  // so it falls back to a subtle translucent accent instead of 100% solid opaque blue —
  // while NEVER corrupting a comma-grouped solid `.bg-[var(--accent)]` selector before it!
  out = out.replace(
    /(,)?(\.bg-\\\[var\\\(--accent\\\)\\\]\\\/(1[0-9]|2[0-5]))\{background-color:var\(--accent\)\}/g,
    (_m, comma: string | undefined, sel: string, pctStr: string) => {
      const alpha = (Number(pctStr) / 100).toFixed(2);
      const closePreceding = comma ? '{background-color:var(--accent)}' : '';
      return `${closePreceding}${sel}{background-color:rgba(52,86,190,${alpha})}`;
    },
  );
  out = out.replace(
    /(,)?(\.border-\\\[var\\\(--accent\\\)\\\]\\\/(1[0-9]|2[0-9]|3[0-9]|4[0-9]))\{border-color:var\(--accent\)\}/g,
    (_m, comma: string | undefined, sel: string, pctStr: string) => {
      const alpha = (Number(pctStr) / 100).toFixed(2);
      const closePreceding = comma ? '{border-color:var(--accent)}' : '';
      return `${closePreceding}${sel}{border-color:rgba(52,86,190,${alpha})}`;
    },
  );

  return out;
}

/**
 * Strips CSS Color 4 gradient color-interpolation clauses (`in oklab`, `in oklch`, `in srgb`, etc.)
 * emitted by Tailwind CSS v4 (`--tw-gradient-position: to bottom right in oklab;`).
 * Android WebView < Chromium 111 treats `in oklab` inside `linear-gradient(...)` as a syntax error
 * and drops the entire background-image (making white plugin icons invisible on light cards!).
 */
export function stripGradientColorInterpolation(css: string): string {
  const colorSpacePattern =
    /\s+in\s+(?:oklab|oklch|srgb(?:-linear)?|lab|lch|hsl|hwb|xyz(?:-d50|-d65)?)(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?/gi;

  // 1. Strip from `--tw-gradient-position: ...;` declarations
  let out = css.replace(/(--tw-gradient-position\s*:\s*)([^;{}]+)(?=[;}])/gi, (_m, prefix: string, val: string) => {
    return `${prefix}${val.replace(colorSpacePattern, '').trim()}`;
  });

  // 2. Strip directly inside `linear-gradient(...)`, `radial-gradient(...)`, `conic-gradient(...)`
  out = out.replace(
    /((?:repeating-)?(?:linear|radial|conic)-gradient\(\s*[^,()]+?)(\s+in\s+(?:oklab|oklch|srgb(?:-linear)?|lab|lch|hsl|hwb|xyz(?:-d50|-d65)?)(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?)(?=\s*,)/gi,
    '$1',
  );

  return out;
}

/**
 * Injects static pixel/percentage fallbacks immediately before CSS Math 4 `min(...)` / `max(...)` / `clamp(...)`
 * declarations so Android 6-9 TV & Car WebViews (Chromium 55-78, pre-min/max/clamp) never collapse elements to 0px.
 */
export function injectMathFunctionFallbacks(css: string): string {
  // Handle `prop: clamp(MIN, PREFERRED, MAX)` -> emit `prop: MAX; prop: clamp(...)` (safe bounded fallback)
  let out = css.replace(
    /([{;])(width|height|min-width|max-width|min-height|max-height|font-size|padding|gap)\s*:\s*clamp\(\s*([^,;{}()]+)\s*,\s*([^,;{}()]+)\s*,\s*([^,;{}()]+)\s*\)(?=[;}])/gi,
    (_m, sep: string, prop: string, _minV: string, prefV: string, maxV: string) => {
      const staticVal = /^\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)$/i.test(prefV.trim())
        ? prefV.trim()
        : /^\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)$/i.test(maxV.trim())
          ? maxV.trim()
          : '';
      if (!staticVal) return _m;
      return `${sep}${prop}:${staticVal};${prop}:clamp(${_minV},${prefV},${maxV})`;
    },
  );

  // Handle `prop: min(A, B)` where A or B is a clean static px/rem/%/vw/vh value
  out = out.replace(
    /([{;])(width|height|min-width|max-width|min-height|max-height|font-size)\s*:\s*min\(\s*([^,;{}()]+)\s*,\s*([^,;{}()]+)\s*\)(?=[;}])/gi,
    (_m, sep: string, prop: string, a: string, b: string) => {
      const first = a.trim();
      const second = b.trim();
      const staticVal = /^\d+(?:\.\d+)?(?:px|rem|em|%)$/i.test(first)
        ? first
        : /^\d+(?:\.\d+)?(?:px|rem|em|%)$/i.test(second)
          ? second
          : '';
      if (!staticVal) return _m;
      return `${sep}${prop}:${staticVal};${prop}:min(${a},${b})`;
    },
  );

  return out;
}

/**
 * Extracts initial values from Tailwind v4 `@property --tw-* { initial-value: ... }` rules
 * and appends a `:root,*,::before,::after{...}` fallback so Chromium 55-84 (pre-@property)
 * never drops Tailwind v4 transforms, rings, shadows, or gradients!
 */
export function emitAtPropertyFallbacks(css: string): string {
  const vars: string[] = [];
  const seen = new Set<string>();
  const re = /@property\s+(--[a-zA-Z0-9_-]+)\s*\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css)) !== null) {
    const name = m[1];
    const body = m[2];
    if (seen.has(name)) continue;
    const initMatch = body.match(/initial-value\s*:\s*([^;]+?)\s*(?:;|$)/i);
    if (initMatch && initMatch[1].trim()) {
      seen.add(name);
      vars.push(`${name}:${initMatch[1].trim()}`);
    }
  }
  if (!vars.length) return css;
  return `:root,*,::before,::after{${vars.join(';')}}\n${css}`;
}

/**
 * Unwraps simple `:is(...)` selectors emitted by Tailwind v4 for Chromium 55-87 compatibility.
 */
export function unwrapIsSelectors(css: string): string {
  let out = css;
  let safety = 0;
  while (out.includes(':is(') && safety < 200) {
    safety += 1;
    const idx = out.indexOf(':is(');
    if (idx < 0) break;
    let depth = 0;
    let close = -1;
    for (let i = idx + 3; i < out.length; i += 1) {
      if (out[i] === '(') depth += 1;
      else if (out[i] === ')') {
        depth -= 1;
        if (depth === 0) {
          close = i;
          break;
        }
      }
    }
    if (close < 0) break;
    const inner = out.slice(idx + 4, close).trim();
    out = `${out.slice(0, idx)}${inner}${out.slice(close + 1)}`;
  }
  return out;
}

/**
 * Prepends legacy-safe fallback declarations before CSS Color 5 `color-mix(in ..., <base> <pct>%, transparent)`
 * so Chromium 55-110 TV/Car WebViews never drop backgrounds, borders, or text colors completely.
 */
export function injectColorMixFallbacks(css: string): string {
  return css.replace(
    /([{;])(background-color|border-color|color|fill|stroke)\s*:\s*(color-mix\(\s*in\s+[a-z0-9-]+\s*,\s*([^,()]+(?:\([^)]*\))?)\s+(\d+(?:\.\d+)?)%\s*,\s*transparent\s*\))(?=[;}])/gi,
    (_m, sep: string, prop: string, fullMix: string, rawBase: string, pctStr: string) => {
      const base = rawBase.trim();
      const alpha = Math.max(0.04, Math.min(1, Number(pctStr) / 100));
      let fallback = '';
      const rgbMatch = base.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
      const hex6Match = base.match(/^#([0-9a-f]{6})$/i);
      const hex3Match = base.match(/^#([0-9a-f]{3})$/i);
      if (rgbMatch) {
        fallback = `rgba(${rgbMatch[1]},${rgbMatch[2]},${rgbMatch[3]},${Number(alpha.toFixed(3))})`;
      } else if (hex6Match) {
        const h = hex6Match[1];
        fallback = `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${Number(alpha.toFixed(3))})`;
      } else if (hex3Match) {
        const h = hex3Match[1];
        fallback = `rgba(${parseInt(h[0] + h[0], 16)},${parseInt(h[1] + h[1], 16)},${parseInt(h[2] + h[2], 16)},${Number(alpha.toFixed(3))})`;
      } else if (/^var\(--/i.test(base) && alpha >= 0.45) {
        fallback = base;
      }
      if (!fallback) return _m;
      return `${sep}${prop}:${fallback};${prop}:${fullMix}`;
    },
  );
}

/**
 * Complete build-time CSS compatibility pipeline targeting Android 6-17 WebView (Chromium 55+).
 */
export function transformCssForLegacyWebView(css: string): string {
  let out = unwrapCssLayers(css);
  out = unwrapWhereSelectors(out);
  out = unwrapIsSelectors(out);
  out = convertOkColorsToSrgb(out);
  out = stripGradientColorInterpolation(out);
  out = downlevelLayoutAndTransforms(out);
  out = injectColorMixFallbacks(out);
  out = injectMathFunctionFallbacks(out);
  out = emitAtPropertyFallbacks(out);
  return out;
}

export function legacyWebViewCssPlugin(): Plugin {
  return {
    name: 'melune-legacy-webview-css',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type === 'asset' && item.fileName.endsWith('.css') && typeof item.source === 'string') {
          item.source = transformCssForLegacyWebView(item.source);
        }
      }
    },
  };
}
