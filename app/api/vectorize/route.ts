import { NextRequest, NextResponse } from "next/server";
import { convertBuffer, type Options } from "@visioncortex/vtracer";
import sharp from "sharp";
import { parseVectorSettings } from "@/lib/vector-engine/settings";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_SIDE = 4096;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "An image file is required." }, { status: 400 });
    if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: "Only PNG, JPEG, and WebP images are supported." }, { status: 415 });
    if (!file.size) return NextResponse.json({ error: "The selected image is empty." }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image exceeds the 20 MB limit." }, { status: 413 });

    const settings = parseVectorSettings(form);
    const { mode, colors, detail, speckle, upscale, mergeStrength, corner, smoothness, denoise, mergeSimilar, keepSmallDetails, straightenLines } = settings;
    const isPhoto = mode === "photo";
    const isLogo = mode === "logo";

    // Stage 1: orient, high-quality resampling, and restrained edge enhancement.
    const input = Buffer.from(await file.arrayBuffer());
    const source = sharp(input, { limitInputPixels: 100_000_000, failOn: "error" });
    const metadata = await source.metadata();
    if (!metadata.width || !metadata.height) throw new Error("Could not read image dimensions.");
    const originalWidth = metadata.width;
    const originalHeight = metadata.height;
    const targetWidth = Math.min(Math.round(originalWidth * upscale), MAX_SIDE);
    const targetHeight = Math.min(Math.round(originalHeight * upscale), MAX_SIDE);
    const scale = Math.min(targetWidth / originalWidth, targetHeight / originalHeight, upscale);

    let pipeline = sharp(input, { limitInputPixels: 100_000_000 })
      .rotate()
      .resize({
        width: Math.max(1, Math.round(originalWidth * scale)),
        height: Math.max(1, Math.round(originalHeight * scale)),
        fit: "inside",
        withoutEnlargement: false,
        kernel: sharp.kernel.lanczos3
      })
      .toColourspace("srgb");

    // Flat artwork and logos should retain crisp color boundaries. Sharpening
    // is reserved for photo mode to avoid creating fringe colors at edges.
    if (denoise) pipeline = pipeline.median(3);
    if (isPhoto) pipeline = pipeline.sharpen({ sigma: 0.45, m1: 0.25, m2: 0.8 });

    // Stage 2: reduce near-duplicate colors before tracing. Logo mode avoids
    // dithering and defaults to no post-trace color merging to protect brand colors.
    const prepared = await pipeline.png({
      palette: true,
      colours: colors,
      quality: 100,
      effort: 7,
      dither: isPhoto ? 0.65 : 0
    }).toBuffer();

    const preparedMeta = await sharp(prepared).metadata();
    const layerDifference = isPhoto
      ? Math.round(24 - (detail / 100) * 20)
      : isLogo
        ? Math.round(36 - (detail / 100) * 32)
        : Math.round(48 - (detail / 100) * 40);

    // Stage 3: trace with mode-specific settings.
    const options: Options = {
      preset: isPhoto ? "photo" : "poster",
      clustering: "color-cluster",
      hierarchical: isPhoto ? "stacked" : "cutout",
      mode: straightenLines && !isPhoto ? "polygon" : "spline",
      filterSpeckle: isPhoto ? speckle : isLogo ? Math.max(speckle, 2) : Math.max(speckle, 4),
      colorPrecision: isPhoto ? 8 : 7,
      layerDifference,
      cornerThreshold: corner === "sharp" ? 35 : corner === "smooth" ? 110 : 78,
      lengthThreshold: isPhoto ? 4 : isLogo ? 3 : 8,
      maxIterations: 12,
      spliceThreshold: isPhoto ? 45 : isLogo ? 50 : 60,
      simplify: isPhoto
        ? (detail >= 85 ? 0.5 : detail >= 60 ? 1 : 1.8)
        : Math.min(2.5, (isLogo
          ? (detail >= 85 ? 0.25 : detail >= 60 ? 0.45 : 0.75)
          : (detail >= 85 ? 0.65 : detail >= 60 ? 0.9 : 1.2)) + (smoothness / 100) * 0.65),
      maxColors: colors,
      optimize: 2,
      pathPrecision: isLogo ? 4 : 3
    };

    let svg = convertBuffer(new Uint8Array(prepared), options);
    if (!svg.includes("<svg")) throw new Error("The vector engine returned an invalid SVG document.");

    // Stage 4: merge visually similar solid fills only when requested.
    const merged = mergeSimilar ? mergeSimilarFills(svg, mergeStrength, keepSmallDetails) : { svg, mergedCount: 0 };
    svg = merged.svg;

    const pathCount = (svg.match(/<path\b/g) || []).length;
    const shapeCount = (svg.match(/<(?:path|polygon|polyline|rect|circle|ellipse)\b/g) || []).length;
    const colorCount = new Set(Array.from(svg.matchAll(/\sfill=["'](#[0-9a-fA-F]{6})["']/g), match => match[1].toLowerCase())).size;

    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-AV-Original-Dimensions": originalWidth + "x" + originalHeight,
        "X-AV-Processed-Dimensions": (preparedMeta.width || 0) + "x" + (preparedMeta.height || 0),
        "X-AV-Upscale-Factor": scale.toFixed(2),
        "X-AV-Colors-Merged": String(merged.mergedCount),
        "X-AV-Vector-Paths": String(pathCount),
        "X-AV-Vector-Shapes": String(shapeCount),
        "X-AV-Vector-Colors": String(colorCount),
        "X-AV-Mode": mode,
        "X-AV-Trace-Fit": straightenLines && !isPhoto ? "polygon" : "spline",
        "X-AV-Denoise": String(denoise),
        "X-AV-Smoothness": String(smoothness)
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Vectorization failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function mergeSimilarFills(svg: string, strength: number, keepSmallDetails: boolean) {
  if (strength <= 0) return { svg, mergedCount: 0 };
  const matches = Array.from(svg.matchAll(/<[^>]+\sfill=["'](#[0-9a-fA-F]{6})["'][^>]*>/g));
  const counts = new Map<string, number>();
  for (const match of matches) {
    const color = match[1].toLowerCase();
    counts.set(color, (counts.get(color) || 0) + 1);
  }
  const ranked = Array.from(counts, ([color, count]) => ({ color, count, rgb: hexToRgb(color) }))
    .sort((a, b) => b.count - a.count);
  if (ranked.length < 2) return { svg, mergedCount: 0 };
  const threshold = 5 + strength * (keepSmallDetails ? 0.48 : 1.05);
  const representatives: typeof ranked = [];
  const replacements = new Map<string, string>();
  for (const item of ranked) {
    let nearest: (typeof ranked)[number] | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const candidate of representatives) {
      const distance = colorDistance(item.rgb, candidate.rgb);
      if (distance < nearestDistance) { nearestDistance = distance; nearest = candidate; }
    }
    const isTinyRegion = item.count <= Math.max(1, Math.floor(ranked[0].count * 0.015));
    const mayMerge = nearest && nearestDistance <= threshold && (!keepSmallDetails || !isTinyRegion) && item.count < ranked[0].count;
    if (mayMerge && nearest) replacements.set(item.color, nearest.color);
    else representatives.push(item);
  }
  let mergedCount = 0;
  const output = svg.replace(/(\sfill=)(["'])(#[0-9a-fA-F]{6})\2/g,
    (whole, prefix: string, quote: string, color: string) => {
      const replacement = replacements.get(color.toLowerCase());
      if (!replacement) return whole;
      mergedCount++;
      return prefix + quote + replacement + quote;
    });
  return { svg: output, mergedCount };
}

function colorDistance(a: [number, number, number], b: [number, number, number]) {
  const rMean = (a[0] + b[0]) / 2;
  const r = a[0] - b[0], g = a[1] - b[1], bl = a[2] - b[2];
  return Math.sqrt(
    (2 + rMean / 256) * r * r +
    4 * g * g +
    (2 + (255 - rMean) / 256) * bl * bl
  );
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16)
  ];
}
