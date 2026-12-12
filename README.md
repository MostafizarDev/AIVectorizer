# AIVectorizer

A web-based raster-to-vector application focused on editable SVG output.

## Current implementation

- Redesigned responsive vector studio workspace
- Server-side image enhancement pipeline using Sharp
- Optional 1×–4× Lanczos resampling (bounded to a 4096 px maximum side; resampling does not invent missing source detail)
- Optional 3×3 median bitmap denoising before palette reduction
- Similar-fill consolidation with a configurable color-distance threshold and small-detail protection
- Polygon curve fitting for straighter logo/graphic edges; spline fitting remains available for photos
- Adjustable geometry smoothness, denoise, color merge and small-detail preservation controls
- Palette-based color reduction before tracing
- Perceptual CIE Lab Delta-E SVG fill-color merging with rare-region protection
- PNG, JPEG, and WebP upload (20 MB application limit)
- Logo, graphic and photo tracing presets
- Adjustable color count, detail, speckle reduction, and tracing corner settings
- VTracer-powered SVG conversion endpoint
- Compare, Vector, and Outlines views
- Zoom in, zoom out, fit-to-screen, and 1:1 controls
- SVG shape selection and region list\n- 3× PNG export through Sharp in addition to editable SVG
- Palette recoloring and manual source-to-target color merging\n- Configurable near-white vector-shape removal\n- Selected-shape rotate and scale transforms
- Delete selected shape and move selected shape with nudge controls
- Preview background choices and exact-white SVG shape removal
- Corner join controls, undo/redo history, and SVG download

## Image enhancement pipeline

The API auto-orients the uploaded raster, optionally applies a 3×3 median filter, resamples it with Lanczos3, applies restrained sharpening in photo mode, quantizes the raster to the selected palette size, and runs VTracer. Logo/graphic jobs can use polygon fitting for straighter segments; photo jobs retain spline fitting. A post-trace palette pass can consolidate similar solid hex fills while protecting tiny regions when Keep Small Details is enabled. This remains deterministic image processing, not an AI super-resolution model: upscaling improves sampling dimensions but cannot reconstruct detail absent from the source. Aggressive denoising or color merging can remove intentional details, so inspect the result before export.

## Editor limitations

The editor modifies the generated SVG in the browser session. It does not yet provide freehand path-node editing, drag-to-move, grouping, multi-select, true background segmentation, topology-aware region splitting, shared-boundary repair, or geometry reconstruction. The Corners panel changes SVG stroke joins only; it does not regenerate Bézier curves. EPS, PDF and DXF export are not yet implemented. Fit-to-screen is calculated from the SVG dimensions and canvas viewport.

## Tech stack

- Next.js App Router + React + TypeScript
- Tailwind CSS v4
- `@visioncortex/vtracer` (WebAssembly build)
- Lucide icons

## Local development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm start
```

## Vectorization API

`POST /api/vectorize` accepts multipart form data:

- `file`: PNG, JPEG, or WebP
- `mode`: `graphic` or `photo`
- `colors`: 2–64
- `detail`: 0–100
- `speckle`: 0–128
- `corner`: `sharp`, `medium`, or `smooth`

The route uses the official VTracer Node/WebAssembly API to return an SVG document. The file is processed in the application runtime and is not saved to persistent storage.

## Important architecture note

The interface is browser-based, but vectorization currently runs on a same-origin Next.js API route using VTracer's Node.js/WebAssembly build. Uploaded files are processed in the request and are not saved to persistent project storage. This is not yet fully client-only processing. A future optimization can move conversion into a dedicated browser Web Worker using a browser-targeted WASM build.

For public deployment, configure suitable request/body limits and rate limiting. The Vercel deployment plan and function duration limits should be checked against the expected image sizes and user traffic.

## Professional Vector Engine — development documents

Current development is focused exclusively on improving the vector engine. Screen-print color separation is deferred until the vector workflow is stable and validated.

- [Vector Engine Architecture](docs/MASTER_ENGINE_ARCHITECTURE.md)
- [বাংলা Vector Development Roadmap](docs/MASTER_ENGINE_ROADMAP_BN.md)
- [Vector V1 Scope and Acceptance Criteria](docs/V1_SCOPE.md)\n- [Professional Vector Studio Architecture and Feature Status](docs/PRO_VECTOR_STUDIO_ARCHITECTURE.md)

## License

Project source code: MIT. Third-party packages and model assets retain their respective licenses.
