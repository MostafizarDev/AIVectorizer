# AIVectorizer — Professional Vector Studio Architecture

This document records the current implementation on `main` and the remaining work. It is intentionally explicit about implemented versus planned capabilities.

## Product scope

AIVectorizer is focused on raster-to-vector conversion and editable vector artwork. Screen-print color separation is out of scope until the vector workflow is stable.

## Current architecture

```text
Browser workspace
  ├─ Upload / Compare / Vector / Outlines
  ├─ Zoom, pan, shape selection, undo / redo
  ├─ Palette recolor and manual palette merge
  ├─ Background preview and near-white shape removal
  ├─ Region list, delete, nudge, rotate, scale
  └─ SVG and 3× PNG export
        │
        ├── POST /api/vectorize
        │     ├─ Sharp: orientation, resize, denoise, palette quantization
        │     ├─ VTracer WASM: raster-to-SVG tracing
        │     └─ CIE Lab Delta-E palette consolidation
        │
        └── POST /api/export/png
              └─ Sharp: SVG rasterization and PNG encoding
```

## Implemented modules

### 1. Raster preparation and tracing

- PNG, JPEG and WebP input; 20 MB upload limit.
- EXIF orientation correction.
- Lanczos resampling with an application-side 4096 px maximum side.
- Optional median denoising.
- Palette quantization and mode-specific photo / graphic / logo tracing presets.
- VTracer polygon fitting for logo and graphic workflows; spline fitting for photos.
- SVG diagnostics in response headers.

Upscaling increases sampling dimensions; it does not recover missing source detail. The current pipeline is deterministic image processing, not an AI super-resolution model.

### 2. Perceptual palette processing

- `lib/vector-engine/palette.ts` converts sRGB colors to CIE Lab.
- Palette proximity is measured with CIE76 Delta-E rather than raw RGB distance.
- Frequent colors become palette representatives.
- Rare regions can be protected during automatic merge.
- Manual palette merge and recolor are available in the editor.

This is a practical palette heuristic, not semantic AI understanding. It does not know whether two visually similar colors represent different semantic objects.

### 3. Browser vector editor

- Compare, Vector and Outlines views.
- Zoom, Space + drag pan, middle-mouse pan and fit-to-screen.
- SVG shape selection, recolor, delete, nudge, rotate and scale.
- Palette-wide recolor and explicit source-to-target color merge.
- Transparent / white / black preview backgrounds.
- Configurable near-white SVG shape removal.
- Undo / redo history.

### 4. Export

- Editable SVG download.
- 3× PNG raster export through the server-side Sharp route.
- Export endpoint accepts SVG markup only within a bounded payload and rejects script/event-handler content.

## Remaining feature roadmap

The following Vectorizer.AI-inspired capabilities are not yet implemented and must not be presented as available:

1. Semantic background segmentation and object masking.
2. True region split / merge based on vector topology.
3. Multi-select, group / ungroup and layer hierarchy.
4. Bézier node editing, add/remove node, smooth / cusp node conversion.
5. True geometric corner reconstruction and per-corner radius editing. Current stroke join controls are presentation attributes, not path reconstruction.
6. Shared-boundary vector graph and gap/overlap repair.
7. Circle, ellipse, rectangle and symmetry detection / fitting.
8. EPS, PDF and DXF exporters with format-specific geometry options.
9. Browser-side worker processing, job progress and cancellation.
10. Automated visual regression fixtures and a representative artwork benchmark suite.

## Quality and security principles

- Keep source raster immutable; all editing operates on a generated SVG copy.
- All destructive edits should be undoable.
- Avoid destructive color merging by default; preserve rare regions unless the user opts into stronger cleanup.
- Validate MIME type, file size, pixel dimensions and output size.
- Never claim AI inference when the code is deterministic image processing.
- Before release, run type-check, lint, production build, API tests and visual checks with flat logos, text, thin lines, gradients and photographic inputs.

## Validation status

GitHub source updates are committed on `main`. A local type-check, lint, production build and live browser / artwork benchmark have not been run as part of these source-only edits.
