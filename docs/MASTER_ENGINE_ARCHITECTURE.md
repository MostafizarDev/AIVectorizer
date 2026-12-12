# Master Graphics Engine — Architecture

**Status:** Architecture baseline (not an implementation claim)  
**Target:** Professional web application  
**Base repository:** AIVectorizer  
**Strategy:** Preserve the current vectorizer and extend it through modular processing packages.

## 1. Repository audit baseline

The current repository already contains:

- Next.js App Router, React 19, TypeScript, Tailwind CSS 4.
- `@visioncortex/vtracer` WebAssembly package and a `POST /api/vectorize` route.
- Sharp-based orientation, Lanczos resampling, palette reduction and image preparation.
- Graphic/photo presets, configurable colors/detail/speckle/corner settings.
- Browser-side SVG preview and editing: fill recoloring, shape selection, delete, nudge, undo/redo, background preview and SVG download.
- A 20 MB upload limit and a 4096 px maximum processing side in the current vectorization route.

Known current limitations documented in the repository:

- Vectorization runs in a Node.js Next.js API route, not fully in a browser worker.
- The editor does not yet offer true Bézier node editing, grouping, multi-select, drag-to-move or geometry reconstruction.
- No screen-print separation, halftone, underbase, trapping or print-production export pipeline is present in the audited files.

## 2. Architecture principles

1. Preserve existing working vectorization behavior while adding new modules.
2. Keep UI, domain logic, processing algorithms and export code separate.
3. Make processing deterministic and testable wherever possible.
4. Keep original image data immutable; every operation produces a new result or document state.
5. Use browser workers for CPU-heavy client-side tasks so the UI remains responsive.
6. Do not move everything to Rust/WASM prematurely. Start with typed TypeScript modules and existing VTracer WASM; introduce custom Rust/WASM only after profiling identifies a bottleneck or a browser-compatible native implementation is justified.
7. Treat print parameters as calibrated production settings, not universal promises. Mesh, ink, substrate, press, exposure and dot gain affect results.

## 3. Proposed system

```text
apps/
  web/                       # Next.js application and workspace UI
packages/
  document-model/             # Artwork, layer, channel and operation types
  image-core/                 # Decode, dimensions, masks, transforms, color utilities
  vector-engine/              # VTracer adapter, palette prep, SVG analysis/optimization
  separation-engine/          # Spot, index and CMYK channel generation
  halftone-engine/            # AM first; FM/hybrid later
  print-production/           # Underbase, choke/spread, trapping, registration
  export-engine/              # SVG, PNG, TIFF, PDF export adapters
  shared-ui/                  # Reusable UI controls and panels
workers/
  image.worker.ts             # Worker protocol and CPU-heavy image operations
tests/
  fixtures/                   # Licensed/reference test artwork
  vector/
  separation/
  halftone/
  export/
docs/
```

This is a target structure. Move existing files incrementally; do not perform a large risky rewrite in one commit.

## 4. Runtime boundaries

### Browser
- Workspace, canvas, selection, layer/channel visibility, preview and local project state.
- Web Workers for operations that can run client-side.
- IndexedDB for optional local project persistence.
- File System Access API only as progressive enhancement; always retain download fallback.

### Next.js server
- Optional fallback for workloads that exceed browser memory or unsupported browser capabilities.
- Strict file validation, size limits, rate limiting and request timeouts.
- No permanent upload storage by default.

### Processing core
- Typed input/output contracts independent of React and Next.js.
- Each algorithm returns structured metadata, warnings and output artifacts.
- Version every preset and algorithm configuration for reproducibility.

## 5. Shared document model

A project should contain:
- Source asset metadata (name, MIME type, pixel dimensions, checksum).
- Color space and profile metadata when available.
- Ordered layers with visibility, opacity and blend metadata.
- Vector objects or raster masks as appropriate.
- Separation channels with ink name, color preview, plate bitmap, angle, frequency and dot shape.
- Operation history and engine/preset version.
- Export settings and validation warnings.

Do not store huge image buffers in React state. Keep binary assets in worker-managed memory or IndexedDB and pass IDs/transferable buffers.

## 6. Vector engine

Initial implementation:
- Preserve current VTracer adapter and Sharp preparation pipeline.
- Extract parameter normalization and image preparation into testable modules.
- Add structured warnings for likely poor input quality, palette reduction and output complexity.
- Add SVG validation, path/shape statistics and export tests.

Later:
- Background/foreground masks, improved segmentation, editable path operations and optional custom Rust/WASM geometry algorithms.

## 7. Separation engine

Implement as independent stages:
1. Decode and normalize source.
2. Choose color strategy: spot, index or process.
3. Generate color masks/plates.
4. Apply ink ordering and optional garment/substrate settings.
5. Generate underbase/highlight masks when selected.
6. Apply choke/spread and trapping.
7. Generate halftone plates.
8. Validate dimensions, alignment, plate count and export metadata.

Initial supported methods should be Spot and Index. Add CMYK after color conversion and plate behavior are validated. Simulated process is a later milestone because it requires more sophisticated color/ink modeling.

## 8. Halftone and print production

Start with deterministic AM halftone:
- Explicit output pixel dimensions and physical size.
- LPI, angle, dot shape and threshold controls.
- Stable channel origin and registration.
- Documented sampling and antialiasing behavior.

FM/stochastic and hybrid screens are later work. Do not expose unsupported controls as if they already work.

Underbase, choke/spread and trapping must operate on masks/plates and be tested at final output resolution. Include preview warnings where a setting may close fine gaps or remove narrow details.

## 9. Export contracts

- SVG: editable vector document.
- PNG: preview and transparent plate raster.
- TIFF: high-resolution plate output; validate bit depth, compression, alpha and dimensions.
- PDF: production sheet with page size, plate placement, registration and metadata.
- EPS: optional compatibility export after external application validation.
- Native AI authoring is not a V1 promise.

Every export must preserve intended physical dimensions and report effective DPI.

## 10. Quality gates

Every algorithm needs:
- Unit tests for edge cases and parameter bounds.
- Golden-image fixtures with expected output.
- Determinism checks where applicable.
- Dimension and alignment assertions.
- Performance and memory benchmarks.
- Manual print validation for production-critical changes.

A successful HTTP response is not proof of print quality. Validate exported plates in actual prepress/RIP software and on press before claiming production readiness.
