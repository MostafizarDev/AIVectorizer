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
  smoothness: number;
  denoise: boolean;
  mergeSimilar: boolean;
  keepSmallDetails: boolean;
  straightenLines: boolean;
}

function readInteger(form: FormData, key: string, fallback: number, min: number, max: number): number {
  const raw = form.get(key);
  if (raw === null || raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : fallback;
}

function readBoolean(form: FormData, key: string, fallback: boolean): boolean {
  const raw = form.get(key);
  if (raw === null) return fallback;
  return raw === "true" || raw === "1" || raw === "on";
}

/** Parse and bound user-controlled vector settings in one place. */
export function parseVectorSettings(form: FormData): VectorSettings {
  const requestedMode = form.get("mode");
  const mode: VectorMode = requestedMode === "logo" || requestedMode === "photo" ? requestedMode : "graphic";
  const requestedCorner = form.get("corner");
  const corner: VectorCorner = requestedCorner === "sharp" || requestedCorner === "smooth" ? requestedCorner : "medium";

  return {
    mode,
    colors: readInteger(form, "colors", mode === "photo" ? 64 : mode === "logo" ? 16 : 24, 2, 64),
    detail: readInteger(form, "detail", 88, 0, 100),
    speckle: readInteger(form, "speckle", 2, 0, 128),
    upscale: readInteger(form, "upscale", 2, 1, 4),
    mergeStrength: readInteger(form, "mergeStrength", mode === "photo" ? 12 : mode === "logo" ? 18 : 22, 0, 80),
    corner,
    smoothness: readInteger(form, "smoothness", 55, 0, 100),
    denoise: readBoolean(form, "denoise", true),
    mergeSimilar: readBoolean(form, "mergeSimilar", true),
    keepSmallDetails: readBoolean(form, "keepSmallDetails", true),
    straightenLines: readBoolean(form, "straightenLines", mode !== "photo")
  };
}
