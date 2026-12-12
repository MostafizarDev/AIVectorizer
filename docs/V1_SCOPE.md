# Vector Engine V1 — Scope and Acceptance Criteria

## Product goal

A professional browser-based raster-to-vector application. V1 focuses exclusively on vector quality, vector editing foundations and reliable vector export. Screen-print separation is intentionally deferred to a later project phase.

## Existing functionality to preserve

- PNG/JPEG/WebP upload with server-side validation and size limits.
- Graphic and photo vectorization.
- Sharp-based orientation, Lanczos resampling and palette preparation.
- VTracer-powered SVG generation.
- Compare, vector and outlines views.
- SVG shape selection, recoloring, deletion, nudging, undo/redo and SVG download.

## Current vector improvements in this branch

- Centralized, bounded vector settings parser.
- Dedicated Logo tracing mode, in addition to Graphic and Photo.
- Logo mode avoids photo sharpening and dithering, uses tighter geometry settings and defaults to preserving small palette colors.
- Vector response metadata includes path, shape and color counts.
- Workspace displays vector output metrics after processing.

## Vector Engine V1 development scope

### Image preparation
- EXIF orientation and dimension validation.
- High-quality resampling with explicit maximum dimensions.
- Mode-specific image preparation.
- Palette reduction with predictable settings.
- Transparency and background behavior documented and tested.

### Vector reconstruction
- Logo, flat graphic and photo presets.
- Path and shape statistics.
- SVG validity and safety checks.
- Curve/path optimization with measurable complexity.
- Color-region and small-object controls.
- Background removal as a separately testable feature.
- Quality warnings for low-resolution or overly complex input.

### Editing
- Region selection and recoloring.
- Layer/region visibility and ordering foundations.
- Geometry transforms with undo/redo.
- Progressive path-node editing and grouping after the core is stable.

### Export
- SVG as the primary editable output.
- PNG preview export.
- PDF/EPS compatibility evaluated and validated before being advertised.
- Export must preserve aspect ratio and document dimensions.

## Explicitly deferred

- Screen-print spot/index/CMYK separation.
- Halftone, underbase, choke/spread and trapping.
- Print production sheets and registration marks.
- Native Adobe Illustrator .AI file generation.
- Claiming full Illustrator equivalence.

## Acceptance criteria

1. Existing Graphic and Photo modes continue to work.
2. Logo mode is selectable and uses a distinct processing profile.
3. Invalid and oversized uploads return clear errors.
4. SVG output is valid and its path/shape/color metrics are reported.
5. The original uploaded image is never overwritten.
6. Large processing tasks do not freeze the workspace UI; worker migration is a release requirement for fully client-side processing.
7. A golden fixture set covers logos, flat artwork, line art and photos.
8. Exported SVGs open correctly in browsers and are checked in Illustrator/Inkscape.
9. No screen-print feature is presented as available until its own implementation and tests exist.

## Release gate

V1 is releasable only after automated regression checks, browser testing, representative SVG compatibility checks and performance measurements. Current GitHub commits have not yet been run through a local build or browser test.
