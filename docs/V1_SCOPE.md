# Master Graphics Engine V1 — Scope and Acceptance Criteria

## Product goal

A browser-based professional foundation combining the existing image-to-vector workflow with a first usable screen-print separation workflow.

## Included

### Existing vector workflow to preserve
- PNG/JPEG/WebP upload within configured limits.
- Graphic and photo presets.
- Color count, detail, speckle, corner and current enhancement controls.
- VTracer SVG generation.
- Compare/vector/outlines preview.
- Current SVG recoloring, shape selection, delete/nudge, undo/redo and SVG download.

### Vector V1 improvements
- Extract API parameter validation and image preparation into independently testable modules.
- SVG output validation and shape/color statistics.
- Regression fixtures for logo, flat artwork and photo samples.
- Clear warnings for low resolution, excessive complexity and lossy palette reduction.

### Separation V1
- Spot color palette reduction and plate generation.
- Index color separation with configurable color count.
- Channel list with visibility, name and preview color.
- Composite preview from generated plates.
- Transparent PNG export for individual plates.
- Consistent plate dimensions and alignment.

## Explicitly out of scope for V1

- Claiming Illustrator-equivalent editing.
- Native .AI file generation.
- Fully automatic simulated-process separation.
- Advanced ICC/ink/substrate calibration.
- FM/stochastic and hybrid halftone.
- Automatic perfect underbase for every artwork.
- Cloud accounts, billing and permanent server-side asset storage.

## Acceptance criteria

1. Existing vectorization works for supported files and settings.
2. Invalid, oversized and unsupported uploads fail with clear errors.
3. Spot and Index separation produce deterministic, inspectable channels.
4. Every plate has the same pixel dimensions and a common origin.
5. Composite preview can be reconstructed from exported plates and documented ink colors.
6. PNG exports preserve transparency and exact dimensions.
7. Long operations do not freeze the workspace UI.
8. Tests cover parameter limits, empty masks, single-color images, transparency, gradients and large images.
9. Export metadata reports dimensions and intended physical output settings.
10. No production-readiness claim is made before prepress and actual print validation.

## Release gate

V1 can be called a working professional foundation only after automated tests pass, existing vector behavior has no regression, and representative exported separation plates are reviewed in a real prepress workflow.
