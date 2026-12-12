export type VectorMode = "logo" | "graphic" | "photo";
export type VectorCorner = "sharp" | "medium" | "smooth";

export interface VectorSettings {
  mode: VectorMode;
  colors: number;
  detail: number;
  speckle: number;
  upscale: number;
  mergeStrength: number;
  corner: VectorCorner;
}

function readInteger(
  form: FormData,
  key: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = form.get(key);
  if (raw === null || raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed)
    ? Math.min(max, Math.max(min, Math.round(parsed)))
    : fallback;
}

/**
 * Parse and bound all user-controlled vectorization settings in one place.
 * Keeping this independent of the API route makes the settings contract
 * easier to test and reuse from future worker/server adapters.
 */
export function parseVectorSettings(form: FormData): VectorSettings {
  const requestedMode = form.get("mode");
  const mode: VectorMode =
    requestedMode === "logo" || requestedMode === "photo"
      ? requestedMode
      : "graphic";

  const requestedCorner = form.get("corner");
  const corner: VectorCorner =
    requestedCorner === "sharp" || requestedCorner === "smooth"
      ? requestedCorner
      : "medium";

  return {
    mode,
    colors: readInteger(form, "colors", mode === "photo" ? 64 : mode === "logo" ? 16 : 24, 2, 64),
    detail: readInteger(form, "detail", 88, 0, 100),
    speckle: readInteger(form, "speckle", 2, 0, 128),
    upscale: readInteger(form, "upscale", 2, 1, 3),
    // Logo artwork should preserve small brand colors by default.
    mergeStrength: readInteger(form, "mergeStrength", mode === "photo" ? 12 : mode === "logo" ? 0 : 22, 0, 80),
    corner
  };
}
