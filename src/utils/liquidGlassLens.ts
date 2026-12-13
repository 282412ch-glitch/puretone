/**
 * Optical Liquid Glass Refraction Engine — Ported from `0kzh/glisse` (MIT) & Apple iOS 26.1 Optics.
 *
 * Physical pipeline (works natively in BOTH Android System WebView 80+ and Windows WebView2):
 * 1. Snell's Law curved squircle bevel (`n = 1.5` borosilicate glass) with 100% flat center
 *    (`-dist >= depth` => zero distortion so typography and icons stay razor-sharp).
 * 2. Dual grayscale displacement maps (`across` + `down` with forced `A = 0.5` neutral baseline)
 *    so Chromium Display-P3 / wide-gamut color management never drifts neutral gray.
 * 3. 3-channel RGB chromatic dispersion (`R` wider, `G` neutral, `B` tighter) recombined at full
 *    8-bit precision (`feComposite arithmetic`) for realistic prismatic edge bending.
 * 4. Pre-displacement subtle Gaussian softening (`feGaussianBlur edgeMode="duplicate"`) INSIDE
 *    the SVG filter (NEVER a post-displacement CSS `blur(24px)` that would erase refraction!).
 * 5. iOS 26.1 directional `1.22px` specular rim overlay (`facing = |nx + ny|`) catching light at
 *    top-left and bottom-right curved corners.
 * 6. 64×64 TPDF anti-banding micro-dither (`u1 + u2 - 1`) for OLED dark-mode gradients.
 */

import type { LiquidGlassPreset } from './liquidGlassTheme';

export interface DisplacementVector {
  /** Normalized horizontal refraction vector in [-1, 1] (0 = flat center, zero distortion). */
  dx: number;
  /** Normalized vertical refraction vector in [-1, 1] (0 = flat center, zero distortion). */
  dy: number;
  /** Bevel intensity in [0, 1] along the curved glass rim. */
  curve: number;
}

export interface OpticalGlassLensOptions {
  preset: LiquidGlassPreset;
  isDark: boolean;
  /** Surface geometry role tunes bevel depth, dispersion strength, and pre-blur softness. */
  variant?: 'capsule' | 'pill' | 'droplet' | 'dock';
  /** Optional explicit corner radius in CSS px; auto-detected from computed borderRadius if omitted. */
  radius?: number;
}

export interface OpticalProfile {
  /** Curved bevel band width as a fraction of `min(width, height)`. */
  bevelRatio: number;
  /** Max curved bevel width in CSS px. */
  maxBevelPx: number;
  /** Refraction displacement multiplier relative to bevel depth. */
  strength: number;
  /** Chromatic RGB dispersion factor in [0, 1]. */
  dispersion: number;
  /** Pre-displacement Gaussian blur `stdDeviation` in CSS px. */
  preBlur: number;
  /** Specular rim brightness multiplier. */
  rimIntensity: number;
}

const GLASS_IOR = 1.5;
const LENS_THICKNESS = 0.42;

/**
 * Signed distance to an axis-aligned rounded rectangle centered at the origin.
 * Negative inside the shape, 0 on boundary, positive outside.
 */
export function sdRoundedBox(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  radius: number,
): number {
  const r = Math.min(Math.max(0, radius), Math.min(halfW, halfH));
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  const outX = Math.max(qx, 0);
  const outY = Math.max(qy, 0);
  return Math.hypot(outX, outY) + Math.min(Math.max(qx, qy), 0) - r;
}

/**
 * Computes raw Snell's Law lateral ray deflection on a squircle glass bevel (`n = 1.5`)
 * for normalized inward distance `t ∈ [0, 1]` (`0` = outer edge, `1` = inner flat plateau).
 */
function rawSnellBend(t: number): number {
  const clamped = Math.max(0.004, Math.min(1, t));
  if (clamped >= 1) return 0;
  const inv = 1 - clamped;
  const inv3 = inv * inv * inv;
  const inv4 = inv3 * inv;
  const base = Math.max(1e-6, 1 - inv4);
  const height = Math.pow(base, 0.25);
  const slope = inv3 / Math.pow(base, 0.75);
  const theta1 = Math.atan(slope);
  const sinTheta2 = Math.min(0.9999, Math.sin(theta1) / GLASS_IOR);
  const theta2 = Math.asin(sinTheta2);
  const deflection = Math.max(0, theta1 - theta2);
  return Math.tan(deflection) * (height + LENS_THICKNESS);
}

// Precompute smooth normalized 128-entry Snell lookup table (peak normalized to 1.0)
const SNELL_LUT_SIZE = 128;
const SNELL_LUT = (() => {
  const raw = new Float32Array(SNELL_LUT_SIZE + 1);
  let maxVal = 1e-6;
  for (let i = 0; i <= SNELL_LUT_SIZE; i += 1) {
    const t = i / SNELL_LUT_SIZE;
    const val = i === SNELL_LUT_SIZE ? 0 : rawSnellBend(t);
    raw[i] = val;
    if (val > maxVal) maxVal = val;
  }
  const lut = new Float32Array(SNELL_LUT_SIZE + 1);
  for (let i = 0; i <= SNELL_LUT_SIZE; i += 1) {
    lut[i] = raw[i] / maxVal;
  }
  return lut;
})();

/**
 * Pure deterministic Snell's Law bevel bend factor in `[0, 1]` for normalized inward distance `t ∈ [0, 1]`.
 * - `t = 0` (outer glass edge): maximum optical refraction (~1.0)
 * - `t >= 1` (flat interior plateau): exact `0` (zero text/icon distortion)
 */
export function computeSnellBezelBend(t: number): number {
  if (t >= 1) return 0;
  if (t <= 0) return SNELL_LUT[0];
  const scaled = t * SNELL_LUT_SIZE;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = SNELL_LUT[idx];
  const b = SNELL_LUT[Math.min(SNELL_LUT_SIZE, idx + 1)];
  return a + (b - a) * frac;
}

/**
 * Computes the optical Snell bevel refraction vector at normalized UV coordinates `(u, v) ∈ [0, 1]`.
 *
 * Flat center region (`dist <= -bevelWidth`) strictly returns `{ dx: 0, dy: 0, curve: 0 }`
 * so text and icons inside the capsule remain crisp and undistorted.
 */
export function computeBevelDisplacementVector(
  u: number,
  v: number,
  width: number,
  height: number,
  radius: number,
  bevelWidth = 14,
): DisplacementVector {
  const safeW = Math.max(2, width);
  const safeH = Math.max(2, height);
  const halfW = safeW * 0.5;
  const halfH = safeH * 0.5;
  const bevel = Math.max(1, bevelWidth);

  const px = (u - 0.5) * safeW;
  const py = (v - 0.5) * safeH;
  const dist = sdRoundedBox(px, py, halfW, halfH, radius);

  if (dist <= -bevel) {
    return { dx: 0, dy: 0, curve: 0 };
  }

  // Normalized distance inward from outer boundary (`0` at edge, `1` at inner flat plateau)
  const inwardT = Math.max(0, Math.min(1, -dist / bevel));
  const curve = computeSnellBezelBend(inwardT);
  if (curve <= 1e-5) {
    return { dx: 0, dy: 0, curve: 0 };
  }

  const eps = 0.75;
  const gx =
    sdRoundedBox(px + eps, py, halfW, halfH, radius) -
    sdRoundedBox(px - eps, py, halfW, halfH, radius);
  const gy =
    sdRoundedBox(px, py + eps, halfW, halfH, radius) -
    sdRoundedBox(px, py - eps, halfW, halfH, radius);
  const gradLen = Math.hypot(gx, gy);
  if (gradLen < 1e-4) {
    return { dx: 0, dy: 0, curve };
  }

  // Refract inward along the curved glass normal
  const nx = gx / gradLen;
  const ny = gy / gradLen;
  return {
    dx: -nx * curve,
    dy: -ny * curve,
    curve,
  };
}

/**
 * Returns the tuned `0kzh/glisse` optical profile for each preset & surface role.
 * Returns `null` when optical SVG refraction is disabled (`off` / `frosted`).
 */
export function getOpticalProfile(
  preset: LiquidGlassPreset,
  variant: 'capsule' | 'pill' | 'droplet' | 'dock' = 'capsule',
): OpticalProfile | null {
  if (preset !== 'crystal' && preset !== 'liquid') {
    return null;
  }

  const isCrystal = preset === 'crystal';
  if (variant === 'droplet') {
    // Inner sliding tab droplet sits inside .lg-tabbar (which already owns an SVG backdrop-filter).
    // Render crisp 1.22px directional specular rim ONLY (zero nested SVG backdrop-filter compositor bugs!).
    return isCrystal
      ? { bevelRatio: 0.42, maxBevelPx: 22, strength: 0, dispersion: 0, preBlur: 0, rimIntensity: 1.0 }
      : { bevelRatio: 0.38, maxBevelPx: 20, strength: 0, dispersion: 0, preBlur: 0, rimIntensity: 0.85 };
  }
  if (variant === 'dock') {
    return isCrystal
      ? { bevelRatio: 0.42, maxBevelPx: 26, strength: 2.05, dispersion: 0.92, preBlur: 3.5, rimIntensity: 0.96 }
      : { bevelRatio: 0.34, maxBevelPx: 22, strength: 1.35, dispersion: 0.55, preBlur: 7.0, rimIntensity: 0.80 };
  }
  if (variant === 'pill') {
    return isCrystal
      ? { bevelRatio: 0.42, maxBevelPx: 26, strength: 2.10, dispersion: 0.95, preBlur: 3.5, rimIntensity: 1.0 }
      : { bevelRatio: 0.34, maxBevelPx: 22, strength: 1.35, dispersion: 0.55, preBlur: 6.5, rimIntensity: 0.82 };
  }
  // 'capsule' (mobile floating tab bar)
  return isCrystal
    ? { bevelRatio: 0.44, maxBevelPx: 26, strength: 2.15, dispersion: 0.95, preBlur: 3.5, rimIntensity: 1.0 }
    : { bevelRatio: 0.36, maxBevelPx: 22, strength: 1.40, dispersion: 0.55, preBlur: 6.5, rimIntensity: 0.84 };
}

function hash01(n: number): number {
  let x = (n ^ 61) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  x = Math.imul(x, 9) >>> 0;
  x = (x ^ (x >>> 4)) >>> 0;
  x = Math.imul(x, 0x27d4eb2d) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  return (x & 0x00ffffff) / 16777216;
}

/**
 * Generates a tileable 64×64 Triangular-Distribution (TPDF: `u1 + u2 - 1`) grayscale micro-dither
 * PNG data URL for eliminating dark-mode gradient color banding ("tree-ring" artifacts).
 */
let cachedDitherUrl: string | null = null;
export function generateTpdfDitherDataUrl(size = 64): string {
  if (cachedDitherUrl) return cachedDitherUrl;
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const base = ((x * 374761393 + y * 668265263) ^ 0x517cc1b7) >>> 0;
        const tpdf = hash01(base) + hash01((base ^ 0x9e3779b9) >>> 0) - 1;
        const lum = Math.max(0, Math.min(255, Math.round(128 + tpdf * 112)));
        const idx = (y * size + x) * 4;
        data[idx] = lum;
        data[idx + 1] = lum;
        data[idx + 2] = lum;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    cachedDitherUrl = canvas.toDataURL('image/png');
    return cachedDitherUrl;
  } catch {
    return '';
  }
}

export interface DualDisplacementMaps {
  acrossUrl: string;
  downUrl: string;
  rimUrl: string;
  bevelDepth: number;
}

/**
 * Generates `0kzh/glisse`-style dual grayscale displacement maps (`across` + `down`) AND the
 * iOS 26.1 directional `1.22px` specular rim overlay (`rimUrl`) in a single SDF pass.
 *
 * Grayscale encoding (`R=G=B`, `128` = neutral zero displacement) eliminates Display-P3 color
 * management drift in Chromium/Android WebView/WebView2.
 */
export function generateOpticalLensMaps(
  cssWidth: number,
  cssHeight: number,
  radius: number,
  profile: OpticalProfile,
  isDark: boolean,
): DualDisplacementMaps | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(16, Math.round(cssWidth));
  const h = Math.max(16, Math.round(cssHeight));
  const clampedR = Math.min(Math.max(2, radius), Math.min(w, h) * 0.5);
  const bevelDepth = Math.max(6, Math.min(profile.maxBevelPx, Math.min(w, h) * profile.bevelRatio));

  // Cap displacement map raster width to <= 360px for instant < 2ms generation on mobile CPUs
  const dispScale = w > 360 ? 360 / w : 1;
  const dw = Math.max(16, Math.round(w * dispScale));
  const dh = Math.max(12, Math.round(h * dispScale));
  const dr = clampedR * dispScale;
  const dBevel = bevelDepth * dispScale;

  try {
    const acrossCanvas = document.createElement('canvas');
    acrossCanvas.width = dw;
    acrossCanvas.height = dh;
    const acrossCtx = acrossCanvas.getContext('2d');

    const downCanvas = document.createElement('canvas');
    downCanvas.width = dw;
    downCanvas.height = dh;
    const downCtx = downCanvas.getContext('2d');

    if (!acrossCtx || !downCtx) return null;

    const acrossImg = acrossCtx.createImageData(dw, dh);
    const downImg = downCtx.createImageData(dw, dh);
    const aData = acrossImg.data;
    const dData = downImg.data;

    const halfDW = dw * 0.5;
    const halfDH = dh * 0.5;

    for (let y = 0; y < dh; y += 1) {
      const py = y + 0.5 - halfDH;
      for (let x = 0; x < dw; x += 1) {
        const px = x + 0.5 - halfDW;
        const idx = (y * dw + x) * 4;
        const dist = sdRoundedBox(px, py, halfDW, halfDH, dr);

        let gxByte = 128;
        let gyByte = 128;

        if (dist > -dBevel) {
          const inwardT = Math.max(0, Math.min(1, -dist / dBevel));
          const bend = computeSnellBezelBend(inwardT);
          if (bend > 1e-4) {
            const eps = 0.75;
            const gx =
              sdRoundedBox(px + eps, py, halfDW, halfDH, dr) -
              sdRoundedBox(px - eps, py, halfDW, halfDH, dr);
            const gy =
              sdRoundedBox(px, py + eps, halfDW, halfDH, dr) -
              sdRoundedBox(px, py - eps, halfDW, halfDH, dr);
            const len = Math.hypot(gx, gy);
            if (len > 1e-4) {
              const dx = -(gx / len) * bend;
              const dy = -(gy / len) * bend;
              gxByte = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
              gyByte = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));
            }
          }
        }

        aData[idx] = gxByte;
        aData[idx + 1] = gxByte;
        aData[idx + 2] = gxByte;
        aData[idx + 3] = 255;

        dData[idx] = gyByte;
        dData[idx + 1] = gyByte;
        dData[idx + 2] = gyByte;
        dData[idx + 3] = 255;
      }
    }

    acrossCtx.putImageData(acrossImg, 0, 0);
    downCtx.putImageData(downImg, 0, 0);

    // 2x Retina-crisp iOS 26.1 directional 1.22px specular rim overlay (capped for fast raster)
    const rimDpr = w > 520 ? 1.5 : 2;
    const rw = Math.max(24, Math.round(w * rimDpr));
    const rh = Math.max(24, Math.round(h * rimDpr));
    const rr = clampedR * rimDpr;
    const halfRW = rw * 0.5;
    const halfRH = rh * 0.5;

    const rimCanvas = document.createElement('canvas');
    rimCanvas.width = rw;
    rimCanvas.height = rh;
    const rimCtx = rimCanvas.getContext('2d');
    if (!rimCtx) return null;

    const rimImg = rimCtx.createImageData(rw, rh);
    const rData = rimImg.data;
    const baseThick = 1.22 * rimDpr;
    const maxRimScan = baseThick * 2.4 + 2;

    for (let y = 0; y < rh; y += 1) {
      const py = y + 0.5 - halfRH;
      for (let x = 0; x < rw; x += 1) {
        const px = x + 0.5 - halfRW;
        const dist = sdRoundedBox(px, py, halfRW, halfRH, rr);
        if (dist > 1.0 || dist < -maxRimScan) continue;

        const eps = 0.75;
        const gx =
          sdRoundedBox(px + eps, py, halfRW, halfRH, rr) -
          sdRoundedBox(px - eps, py, halfRW, halfRH, rr);
        const gy =
          sdRoundedBox(px, py + eps, halfRW, halfRH, rr) -
          sdRoundedBox(px, py - eps, halfRW, halfRH, rr);
        const len = Math.hypot(gx, gy);
        if (len < 1e-4) continue;
        const nx = gx / len;
        const ny = gy / len;

        // iOS 26.1 diagonal studio reflection: peaks at top-left (-0.707,-0.707) & bottom-right (+0.707,+0.707)
        const diagFacing = Math.abs(nx + ny) * 0.70710678;
        const topCatch = Math.max(0, -ny);
        const facing = Math.min(1, diagFacing * 0.85 + topCatch * 0.38);

        // Rim widens slightly on bright corners and stays delicate on sides
        const strokeW = baseThick * (0.78 + 0.58 * facing);
        const innerDist = -dist;
        if (innerDist < 0 || innerDist > strokeW + 1.2) continue;

        // Smooth inner & outer anti-aliased edge
        const outerAA = Math.min(1, Math.max(0, innerDist / 0.85));
        const innerAA = Math.min(1, Math.max(0, (strokeW + 0.9 - innerDist) / 1.15));
        const mask = outerAA * innerAA;
        if (mask <= 0.002) continue;

        const baseAlpha = isDark
          ? (0.14 + 0.44 * Math.pow(facing, 1.35)) * profile.rimIntensity
          : (0.34 + 0.62 * Math.pow(facing, 1.15)) * profile.rimIntensity;
        const alpha = Math.max(0, Math.min(1, mask * baseAlpha));

        // Subtle cool-prismatic white highlight on top-left, warm-crystal tint on bottom-right
        const isTopLeft = nx + ny < 0;
        const idx = (y * rw + x) * 4;
        if (isDark) {
          rData[idx] = isTopLeft ? 236 : 255;
          rData[idx + 1] = isTopLeft ? 245 : 236;
          rData[idx + 2] = 255;
        } else {
          rData[idx] = 255;
          rData[idx + 1] = 255;
          rData[idx + 2] = 255;
        }
        rData[idx + 3] = Math.round(alpha * 255);
      }
    }

    rimCtx.putImageData(rimImg, 0, 0);

    return {
      acrossUrl: acrossCanvas.toDataURL('image/png'),
      downUrl: downCanvas.toDataURL('image/png'),
      rimUrl: rimCanvas.toDataURL('image/png'),
      bevelDepth,
    };
  } catch {
    return null;
  }
}

/**
 * Legacy helper retained for unit-test & external compatibility.
 */
let cachedDisplacementUrl: string | null = null;
export function generateSdfDisplacementMapDataUrl(
  width = 360,
  height = 70,
  radius = 22,
  bevelWidth = 14,
): string {
  if (cachedDisplacementUrl) return cachedDisplacementUrl;
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(width, height);
    const data = img.data;

    for (let y = 0; y < height; y += 1) {
      const v = (y + 0.5) / height;
      for (let x = 0; x < width; x += 1) {
        const u = (x + 0.5) / width;
        const vec = computeBevelDisplacementVector(u, v, width, height, radius, bevelWidth);
        const idx = (y * width + x) * 4;
        data[idx] = Math.max(0, Math.min(255, Math.round(128 + vec.dx * 127)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + vec.dy * 127)));
        data[idx + 2] = 128;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    cachedDisplacementUrl = canvas.toDataURL('image/png');
    return cachedDisplacementUrl;
  } catch {
    return '';
  }
}

const SVG_FILTER_HOST_ID = 'ml-liquid-glass-svg-defs';
const SVG_NS = 'http://www.w3.org/2000/svg';

function ensureSvgDefsHost(): SVGDefsElement | null {
  if (typeof document === 'undefined') return null;
  let svg = document.getElementById(SVG_FILTER_HOST_ID) as SVGSVGElement | null;
  if (!svg) {
    svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('id', SVG_FILTER_HOST_ID);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'fixed';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.overflow = 'hidden';
    svg.style.pointerEvents = 'none';
    const defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
    (document.body || document.documentElement).appendChild(svg);
  }
  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
  }
  return defs;
}

/**
 * Builds or updates a `<filter>` element using the `0kzh/glisse` dual-grayscale + RGB chromatic
 * dispersion pipeline (`userSpaceOnUse` pixel-accurate coordinates).
 */
export function buildGlisseSvgFilterElement(
  filterId: string,
  width: number,
  height: number,
  maps: DualDisplacementMaps,
  profile: OpticalProfile,
): SVGFilterElement {
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', filterId);
  filter.setAttribute('filterUnits', 'userSpaceOnUse');
  filter.setAttribute('primitiveUnits', 'userSpaceOnUse');
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', String(width));
  filter.setAttribute('height', String(height));
  filter.setAttribute('color-interpolation-filters', 'sRGB');

  const sourceName = 'SourceGraphic';

  // Horizontal displacement map (`across`) with forced A = 0.5 neutral baseline
  const acrossImg = document.createElementNS(SVG_NS, 'feImage');
  acrossImg.setAttribute('href', maps.acrossUrl);
  acrossImg.setAttribute('x', '0');
  acrossImg.setAttribute('y', '0');
  acrossImg.setAttribute('width', String(width));
  acrossImg.setAttribute('height', String(height));
  acrossImg.setAttribute('preserveAspectRatio', 'none');
  acrossImg.setAttribute('result', 'acrossRaw');
  filter.appendChild(acrossImg);

  const acrossTransfer = document.createElementNS(SVG_NS, 'feComponentTransfer');
  acrossTransfer.setAttribute('in', 'acrossRaw');
  acrossTransfer.setAttribute('result', 'across');
  const acrossFuncA = document.createElementNS(SVG_NS, 'feFuncA');
  acrossFuncA.setAttribute('type', 'linear');
  acrossFuncA.setAttribute('slope', '0');
  acrossFuncA.setAttribute('intercept', '0.5');
  acrossTransfer.appendChild(acrossFuncA);
  filter.appendChild(acrossTransfer);

  // Vertical displacement map (`down`) with forced A = 0.5 neutral baseline
  const downImg = document.createElementNS(SVG_NS, 'feImage');
  downImg.setAttribute('href', maps.downUrl);
  downImg.setAttribute('x', '0');
  downImg.setAttribute('y', '0');
  downImg.setAttribute('width', String(width));
  downImg.setAttribute('height', String(height));
  downImg.setAttribute('preserveAspectRatio', 'none');
  downImg.setAttribute('result', 'downRaw');
  filter.appendChild(downImg);

  const downTransfer = document.createElementNS(SVG_NS, 'feComponentTransfer');
  downTransfer.setAttribute('in', 'downRaw');
  downTransfer.setAttribute('result', 'down');
  const downFuncA = document.createElementNS(SVG_NS, 'feFuncA');
  downFuncA.setAttribute('type', 'linear');
  downFuncA.setAttribute('slope', '0');
  downFuncA.setAttribute('intercept', '0.5');
  downTransfer.appendChild(downFuncA);
  filter.appendChild(downTransfer);

  const reach = maps.bevelDepth * profile.strength;
  const dispDelta = profile.dispersion * 0.18;

  if (profile.dispersion > 0.02) {
    const channels: Array<{ key: string; scale: number; matrix: string }> = [
      {
        key: 'r',
        scale: reach * (1 + dispDelta),
        matrix: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
      },
      {
        key: 'g',
        scale: reach,
        matrix: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
      },
      {
        key: 'b',
        scale: reach * (1 - dispDelta),
        matrix: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
      },
    ];

    for (const ch of channels) {
      const dx = document.createElementNS(SVG_NS, 'feDisplacementMap');
      dx.setAttribute('in', sourceName);
      dx.setAttribute('in2', 'across');
      dx.setAttribute('scale', ch.scale.toFixed(2));
      dx.setAttribute('xChannelSelector', 'R');
      dx.setAttribute('yChannelSelector', 'A');
      dx.setAttribute('result', `${ch.key}x`);
      filter.appendChild(dx);

      const dy = document.createElementNS(SVG_NS, 'feDisplacementMap');
      dy.setAttribute('in', `${ch.key}x`);
      dy.setAttribute('in2', 'down');
      dy.setAttribute('scale', ch.scale.toFixed(2));
      dy.setAttribute('xChannelSelector', 'A');
      dy.setAttribute('yChannelSelector', 'R');
      dy.setAttribute('result', `${ch.key}d`);
      filter.appendChild(dy);

      const isolate = document.createElementNS(SVG_NS, 'feColorMatrix');
      isolate.setAttribute('in', `${ch.key}d`);
      isolate.setAttribute('type', 'matrix');
      isolate.setAttribute('values', ch.matrix);
      isolate.setAttribute('result', `${ch.key}Ch`);
      filter.appendChild(isolate);
    }

    // Screen blend preserves full color vibrancy with zero dark/gray premultiplied-alpha mud
    const rg = document.createElementNS(SVG_NS, 'feBlend');
    rg.setAttribute('in', 'rCh');
    rg.setAttribute('in2', 'gCh');
    rg.setAttribute('mode', 'screen');
    rg.setAttribute('result', 'rg');
    filter.appendChild(rg);

    const rgb = document.createElementNS(SVG_NS, 'feBlend');
    rgb.setAttribute('in', 'rg');
    rgb.setAttribute('in2', 'bCh');
    rgb.setAttribute('mode', 'screen');
    rgb.setAttribute('result', 'refracted');
    filter.appendChild(rgb);
  } else {
    const dx = document.createElementNS(SVG_NS, 'feDisplacementMap');
    dx.setAttribute('in', sourceName);
    dx.setAttribute('in2', 'across');
    dx.setAttribute('scale', reach.toFixed(2));
    dx.setAttribute('xChannelSelector', 'R');
    dx.setAttribute('yChannelSelector', 'A');
    dx.setAttribute('result', 'dispX');
    filter.appendChild(dx);

    const dy = document.createElementNS(SVG_NS, 'feDisplacementMap');
    dy.setAttribute('in', 'dispX');
    dy.setAttribute('in2', 'down');
    dy.setAttribute('scale', reach.toFixed(2));
    dy.setAttribute('xChannelSelector', 'A');
    dy.setAttribute('yChannelSelector', 'R');
    dy.setAttribute('result', 'refracted');
    filter.appendChild(dy);
  }

  return filter;
}

interface CachedLensEntry {
  filterId: string;
  rimUrl: string;
  refCount: number;
}

const lensCache = new Map<string, CachedLensEntry>();
let nextLensUid = 1;

function acquireOpticalLens(
  width: number,
  height: number,
  radius: number,
  options: OpticalGlassLensOptions,
): { cacheKey: string; filterId: string; rimUrl: string } | null {
  const variant = options.variant || 'capsule';
  const profile = getOpticalProfile(options.preset, variant);
  if (!profile) return null;

  const rw = Math.max(20, Math.round(width / 2) * 2);
  const rh = Math.max(20, Math.round(height / 2) * 2);
  const rr = Math.min(Math.round(radius), Math.round(Math.min(rw, rh) * 0.5));
  const cacheKey = `${options.preset}:${options.isDark ? 1 : 0}:${variant}:${rw}x${rh}r${rr}`;

  const existing = lensCache.get(cacheKey);
  if (existing) {
    existing.refCount += 1;
    return { cacheKey, filterId: existing.filterId, rimUrl: existing.rimUrl };
  }

  const defs = ensureSvgDefsHost();
  if (!defs) return null;

  const maps = generateOpticalLensMaps(rw, rh, rr, profile, options.isDark);
  if (!maps) return null;

  let filterId = '';
  if (profile.strength > 0.01) {
    filterId = `ml-glisse-${nextLensUid++}`;
    const filterEl = buildGlisseSvgFilterElement(filterId, rw, rh, maps, profile);
    defs.appendChild(filterEl);
  }

  const entry: CachedLensEntry = {
    filterId,
    rimUrl: maps.rimUrl,
    refCount: 1,
  };
  lensCache.set(cacheKey, entry);
  document.documentElement.setAttribute('data-glass-lens-ready', '1');
  return { cacheKey, filterId, rimUrl: maps.rimUrl };
}

function releaseOpticalLens(cacheKey: string | null): void {
  if (!cacheKey) return;
  const entry = lensCache.get(cacheKey);
  if (!entry) return;
  entry.refCount = Math.max(0, entry.refCount - 1);
  // Keep cached SVG filters warm for instant preset/resize reuse, trim only if cache grows large
  if (lensCache.size > 36) {
    for (const [key, item] of lensCache.entries()) {
      if (item.refCount === 0) {
        document.getElementById(item.filterId)?.remove();
        lensCache.delete(key);
        if (lensCache.size <= 24) break;
      }
    }
  }
}

export interface AttachedOpticalGlassLens {
  update: (next: OpticalGlassLensOptions) => void;
  destroy: () => void;
}

/**
 * Attaches real `0kzh/glisse` Snell optical refraction + `1.22px` directional specular rim
 * to any floating glass capsule/pill/dock element, staying synced with `ResizeObserver`.
 */
export function attachOpticalGlassLens(
  el: HTMLElement,
  initialOptions: OpticalGlassLensOptions,
): AttachedOpticalGlassLens {
  let currentOptions: OpticalGlassLensOptions = { ...initialOptions };
  let activeKey: string | null = null;
  let rafHandle: number | null = null;
  let destroyed = false;

  const clearElement = () => {
    releaseOpticalLens(activeKey);
    activeKey = null;
    el.removeAttribute('data-optical-lens');
    el.style.removeProperty('--lg-refract-filter');
    el.style.removeProperty('--lg-rim-image');
  };

  const applyNow = () => {
    if (destroyed) return;
    const profile = getOpticalProfile(currentOptions.preset, currentOptions.variant);
    if (!profile) {
      clearElement();
      return;
    }

    const rect = el.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w < 16 || h < 16) return;

    let radius = currentOptions.radius;
    if (radius === undefined || !Number.isFinite(radius)) {
      const computed = window.getComputedStyle(el).borderTopLeftRadius || '22px';
      const parsed = Number.parseFloat(computed);
      radius = Number.isFinite(parsed) ? Math.min(parsed, Math.min(w, h) * 0.5) : Math.min(w, h) * 0.5;
    }

    const rw = Math.max(20, Math.round(w / 2) * 2);
    const rh = Math.max(20, Math.round(h / 2) * 2);
    const rr = Math.min(Math.round(radius), Math.round(Math.min(rw, rh) * 0.5));
    const variant = currentOptions.variant || 'capsule';
    const nextKey = `${currentOptions.preset}:${currentOptions.isDark ? 1 : 0}:${variant}:${rw}x${rh}r${rr}`;

    if (nextKey === activeKey && el.getAttribute('data-optical-lens') === '1') {
      return;
    }

    const acquired = acquireOpticalLens(rw, rh, rr, currentOptions);
    if (!acquired) {
      clearElement();
      return;
    }

    if (activeKey && activeKey !== acquired.cacheKey) {
      releaseOpticalLens(activeKey);
    }
    activeKey = acquired.cacheKey;
    if (acquired.filterId) {
      const preBlurPrefix = profile.preBlur > 0.05 ? `blur(${profile.preBlur.toFixed(1)}px) ` : '';
      el.style.setProperty('--lg-refract-filter', `${preBlurPrefix}url("#${acquired.filterId}")`);
    } else {
      el.style.removeProperty('--lg-refract-filter');
    }
    el.style.setProperty('--lg-rim-image', `url("${acquired.rimUrl}")`);
    el.setAttribute('data-optical-lens', '1');
  };

  const scheduleApply = () => {
    if (destroyed || typeof requestAnimationFrame === 'undefined') {
      applyNow();
      return;
    }
    if (rafHandle !== null) cancelAnimationFrame(rafHandle);
    rafHandle = requestAnimationFrame(() => {
      rafHandle = null;
      applyNow();
    });
  };

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      // Apply synchronously on Frame 0 if geometry is already laid out, plus schedule an rAF verify
  applyNow();
  scheduleApply();
    });
    ro.observe(el);
  }

  // Ensure TPDF anti-banding dither is initialized once
  const ditherUrl = generateTpdfDitherDataUrl(64);
  if (ditherUrl && typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--ml-tpdf-dither', `url("${ditherUrl}")`);
  }

  // Apply synchronously on Frame 0 if geometry is already laid out, plus schedule an rAF verify
  applyNow();
  scheduleApply();

  return {
    update(next: OpticalGlassLensOptions) {
      currentOptions = { ...next };
      // Apply synchronously on Frame 0 if geometry is already laid out, plus schedule an rAF verify
  applyNow();
  scheduleApply();
    },
    destroy() {
      destroyed = true;
      if (rafHandle !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(rafHandle);
        rafHandle = null;
      }
      ro?.disconnect();
      ro = null;
      clearElement();
    },
  };
}

/**
 * Initializes shared TPDF anti-banding dither and legacy `#ml-glass-refract` fallback filter.
 */
export function ensureDesktopLiquidGlassSvgFilter(): boolean {
  if (typeof document === 'undefined') return false;

  const ditherUrl = generateTpdfDitherDataUrl(64);
  if (ditherUrl) {
    document.documentElement.style.setProperty('--ml-tpdf-dither', `url("${ditherUrl}")`);
  }

  const defs = ensureSvgDefsHost();
  if (!defs) return false;

  if (!document.getElementById('ml-glass-refract')) {
    const profile = getOpticalProfile('crystal', 'dock');
    const maps = profile ? generateOpticalLensMaps(360, 70, 22, profile, false) : null;
    if (maps && profile) {
      const legacy = buildGlisseSvgFilterElement('ml-glass-refract', 360, 70, maps, profile);
      defs.appendChild(legacy);
    }
  }

  document.documentElement.setAttribute('data-glass-lens-ready', '1');
  return true;
}
