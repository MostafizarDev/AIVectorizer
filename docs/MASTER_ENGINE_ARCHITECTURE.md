# AIVectorizer — Professional Vector Engine Architecture

**Development focus:** Vector Engine first.  
**Screen-print separation:** Explicitly deferred until the vector engine is stable.

## 1. Existing repository baseline

The project currently uses:
- Next.js App Router, React 19, TypeScript and Tailwind CSS 4.
- Sharp for image orientation, resampling and palette preparation.
- `@visioncortex/vtracer` WebAssembly package for SVG tracing.
- A browser workspace for compare/vector/outlines preview and basic SVG region editing.

The current vectorization route runs in the Node.js Next.js runtime. It is not yet a fully client-side worker pipeline.

## 2. Product objective

Build a reliable professional raster-to-vector workflow for:
- Logos and brand marks.
- Flat illustrations and multi-color graphics.
- Line art and monochrome artwork.
- Stylized photo vectorization.

Do not promise perfect vector reconstruction for every input. Results depend on source resolution, compression, transparency, texture, color complexity and the selected tracing profile.

## 3. Vector-first processing architecture

```text
Upload & Validation
       |
       v
Image Metadata + Quality Analysis
       |
       v
Orientation / Resize / Color Normalization
       |
       v
Mode-specific Palette Preparation
       |
       v
Vector Tracing Adapter (VTracer initially)
       |
       v
SVG Validation + Geometry Statistics
       |
       v
Path / Region Optimization
       |
       v
Interactive SVG Workspace
       |
       v
SVG Export + Compatibility Validation
```

## 4. Processing profiles

### Logo
- Preserve flat color boundaries.
- No photo sharpening or dithering by default.
- Preserve small brand colors by default.
- Favor precise corners and higher path precision.
- Keep color count configurable.

### Graphic
- Balanced palette reduction and shape reconstruction.
- Avoid edge sharpening that can create fringe regions.
- Tunable detail, speckle and corner behavior.

### Photo
- Photo-oriented VTracer preset.
- Controlled sharpening and dithering.
- More colors and layered reconstruction.
- Lower path simplification when detail is important.

Profiles are starting points, not guaranteed optimal settings for every image.

## 5. Code boundaries

Target structure:

```text
app/
  api/vectorize/route.ts       # HTTP validation and orchestration
  page.tsx                     # Workspace UI
lib/
  vector-engine/
    settings.ts                # Validated profile/settings contract
    image-analysis.ts          # Future metadata/quality analysis
    image-preparation.ts       # Future preparation pipeline
    svg-validation.ts          # Future SVG validation
    svg-statistics.ts          # Future path/shape/color metrics
    optimization/              # Future path and region optimization
workers/
  vector.worker.ts             # Future browser worker adapter
tests/
  vector/
    fixtures/
    settings/
    pipeline/
docs/
```

Keep route handlers thin. Processing logic should be reusable without importing React or Next.js. Avoid a premature rewrite: extract existing behavior incrementally and preserve current outputs with regression fixtures.

## 6. SVG quality and diagnostics

Track more than file size. Useful diagnostics include:
- Path count and total shape count.
- Distinct fill colors.
- SVG byte size.
- Empty or degenerate paths where detectable.
- Tiny isolated regions.
- Excessive node/path complexity.
- Source dimensions and effective resampling scale.

Metrics are diagnostic signals, not a single universal quality score. A detailed illustration can legitimately contain many paths.

## 7. Editing model

Keep the original raster immutable. The generated SVG is a separate document. Editing operations should be non-destructive and represented in history.

Future editor capabilities:
- Layer/region visibility and ordering.
- Multi-select and grouping.
- Transform handles.
- Bézier node editing.
- Compound path and hole handling.
- Background segmentation and mask refinement.

## 8. Performance strategy

Current server-side VTracer path remains the compatibility baseline. Before moving it to Web Workers:
1. Benchmark representative images.
2. Measure memory and latency.
3. Confirm a browser-targeted WASM build and package behavior.
4. Define transferable input/output buffers.
5. Add cancellation and progress reporting.
6. Keep a fallback path for unsupported browsers.

Do not claim browser-only processing until the worker implementation is shipped and tested.

## 9. Export strategy

- SVG: primary editable output.
- PNG: preview/raster output with explicit dimensions and transparency.
- PDF/EPS: investigate and validate against target applications before exposing.
- Native Adobe Illustrator .AI generation is not a V1 promise.

Every export should preserve aspect ratio, include valid dimensions and be tested in browsers plus at least one vector editor.

## 10. Quality gates

- Unit tests for settings and processing helpers.
- Golden image fixtures for logo, flat graphic, line art and photo.
- Regression comparison after algorithm changes.
- Browser tests for upload, process, preview, edit and download.
- Performance tests for file size, dimensions, latency and memory.
- Manual review in Illustrator or Inkscape.

## 11. Deferred modules

Screen-print spot/index/CMYK separation, halftone, underbase, choke/spread, trapping and production sheets are outside this development branch. They will be designed after the Vector Engine reaches a stable, tested release.
