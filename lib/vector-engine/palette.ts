export type RGB = readonly [number, number, number];
export type Lab = readonly [number, number, number];

function srgbToLinear(value: number): number {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export function hexToRgb(hex: string): RGB | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = match[1];
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16)
  ];
}

/** Convert sRGB to CIE Lab (D65), giving palette operations a perceptual distance metric. */
export function rgbToLab(rgb: RGB): Lab {
  const [r, g, b] = rgb.map(srgbToLinear);
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
  const f = (v: number) => v > 0.008856451679 ? Math.cbrt(v) : 7.787037037 * v + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function deltaE76(a: Lab, b: Lab): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function closestPaletteColor(color: string, palette: string[]): { color: string; distance: number } | null {
  const rgb = hexToRgb(color);
  if (!rgb || !palette.length) return null;
  const lab = rgbToLab(rgb);
  let best: { color: string; distance: number } | null = null;
  for (const candidate of palette) {
    const candidateRgb = hexToRgb(candidate);
    if (!candidateRgb) continue;
    const distance = deltaE76(lab, rgbToLab(candidateRgb));
    if (!best || distance < best.distance) best = { color: candidate, distance };
  }
  return best;
}

/** Cluster near-identical palette entries using perceptual Delta-E, keeping the most frequent representative. */
export function buildPaletteMap(counts: Map<string, number>, threshold: number, protectRare: boolean): Map<string, string> {
  const ranked = Array.from(counts, ([color, count]) => ({ color: color.toLowerCase(), count }))
    .sort((a, b) => b.count - a.count);
  const representatives: Array<{ color: string; count: number }> = [];
  const mapping = new Map<string, string>();
  for (const item of ranked) {
    const nearest = closestPaletteColor(item.color, representatives.map(entry => entry.color));
    const rare = item.count <= Math.max(1, Math.floor((ranked[0]?.count || 1) * 0.015));
    if (nearest && nearest.distance <= threshold && (!protectRare || !rare)) mapping.set(item.color, nearest.color);
    else representatives.push(item);
  }
  return mapping;
}
