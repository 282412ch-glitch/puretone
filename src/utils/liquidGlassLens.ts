/**
 * Optical Liquid Glass SDF Curved-Bevel Displacement Lens & TPDF Anti-Banding Dither Generator.
 *
 * Inspired by i-han9/PureTune's `LiquidGlassRefraction.fx` (quadratic SDF curved glass bevel with
 * flat distortion-free center) and `LiquidGlassService.cs` (Triangular Probability Density Function
 * dithering to eliminate dark-mode gradient banding).
 *
 * - Pure deterministic math (100% unit-testable in Node without DOM)
 * - Desktop WebView2 (Chromium): injects a single cached SVG `<filter id="ml-glass-refract">`
 *   mounted strictly on a background glass layer so foreground typography remains 100% sharp.
 * - Mobile Android WebView: never injects heavy SVG backdrop filters; uses lightweight 64x64
 *   TPDF dither overlay + CSS 3-tier optical hierarchy & prismatic bevel shadows.
 */

export interface DisplacementVector {
  /** Normalized horizontal refraction vector in [-1, 1] (0 = flat center, zero distortion). */
  dx: number;
  /** Normalized vertical refraction vector in [-1, 1] (0 = flat center, zero distortion). */
  dy: number;
  /** Bevel intensity in [0, 1] along the curved glass rim (`curve = t^2`). */
  curve: number;
}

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
 * Computes the optical bevel refraction vector at normalized UV coordinates `(u, v) ∈ [0, 1]`.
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

  const t = Math.max(0, Math.min(1, 1 + dist / bevel));
  const curve = t * t;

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

  // Refract inward along the curved bevel normal (same sign convention as LiquidGlassRefraction.fx)
  const nx = gx / gradLen;
  const ny = gy / gradLen;
  return {
    dx: -nx * curve,
    dy: -ny * curve,
    curve,
  };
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
        const tpdf = hash01(base) + hash01((base ^ 0x9e3779b9) >>> 0) - 1; // [-1, 1]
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

/**
 * Mounts the shared Desktop WebView2 optical SVG displacement filter (`#ml-glass-refract`)
 * and sets `--ml-tpdf-dither` CSS variable on `<html>` once per session.
 */
export function ensureDesktopLiquidGlassSvgFilter(): boolean {
  if (typeof document === 'undefined') return false;

  const ditherUrl = generateTpdfDitherDataUrl(64);
  if (ditherUrl) {
    document.documentElement.style.setProperty('--ml-tpdf-dither', `url("${ditherUrl}")`);
  }

  if (document.getElementById(SVG_FILTER_HOST_ID)) {
    return true;
  }

  const dispUrl = generateSdfDisplacementMapDataUrl(360, 70, 22, 14);
  if (!dispUrl) return false;

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('id', SVG_FILTER_HOST_ID);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'fixed';
  svg.style.width = '0';
  svg.style.height = '0';
  svg.style.pointerEvents = 'none';
  svg.style.opacity = '0';

  const defs = document.createElementNS(ns, 'defs');
  const filter = document.createElementNS(ns, 'filter');
  filter.setAttribute('id', 'ml-glass-refract');
  filter.setAttribute('x', '0%');
  filter.setAttribute('y', '0%');
  filter.setAttribute('width', '100%');
  filter.setAttribute('height', '100%');
  filter.setAttribute('filterUnits', 'objectBoundingBox');
  filter.setAttribute('color-interpolation-filters', 'sRGB');

  const feImage = document.createElementNS(ns, 'feImage');
  feImage.setAttribute('href', dispUrl);
  feImage.setAttribute('x', '0');
  feImage.setAttribute('y', '0');
  feImage.setAttribute('width', '100%');
  feImage.setAttribute('height', '100%');
  feImage.setAttribute('preserveAspectRatio', 'none');
  feImage.setAttribute('result', 'sdfBevelMap');

  const feDisp = document.createElementNS(ns, 'feDisplacementMap');
  feDisp.setAttribute('in', 'SourceGraphic');
  feDisp.setAttribute('in2', 'sdfBevelMap');
  feDisp.setAttribute('scale', '7');
  feDisp.setAttribute('xChannelSelector', 'R');
  feDisp.setAttribute('yChannelSelector', 'G');

  filter.appendChild(feImage);
  filter.appendChild(feDisp);
  defs.appendChild(filter);
  svg.appendChild(defs);
  document.body?.appendChild(svg);
  document.documentElement.setAttribute('data-glass-lens-ready', '1');
  return true;
}
