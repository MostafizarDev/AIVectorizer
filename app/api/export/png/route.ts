import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_SVG_BYTES = 12 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { svg?: unknown; scale?: unknown };
    if (typeof body.svg !== "string" || !body.svg.trim()) {
      return NextResponse.json({ error: "SVG markup is required." }, { status: 400 });
    }
    if (Buffer.byteLength(body.svg, "utf8") > MAX_SVG_BYTES) {
      return NextResponse.json({ error: "SVG exceeds the 12 MB export limit." }, { status: 413 });
    }
    if (!/<svg\b/i.test(body.svg) || /<script\b|\bon\w+\s*=|javascript:/i.test(body.svg)) {
      return NextResponse.json({ error: "The supplied SVG is invalid or contains unsupported active content." }, { status: 400 });
    }
    const scale = Math.min(4, Math.max(1, Number.isFinite(Number(body.scale)) ? Number(body.scale) : 2));
    const input = Buffer.from(body.svg, "utf8");
    const metadata = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: "Could not determine SVG dimensions." }, { status: 400 });
    }
    const width = Math.min(8192, Math.round(metadata.width * scale));
    const height = Math.min(8192, Math.round(metadata.height * scale));
    const png = await sharp(input, { limitInputPixels: 40_000_000 })
      .resize({ width, height, fit: "fill" })
      .png({ compressionLevel: 9, effort: 7 })
      .toBuffer();
    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="aivectorizer-export.png"',
        "Cache-Control": "no-store",
        "X-AV-Export-Dimensions": width + "x" + height
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "PNG export failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
