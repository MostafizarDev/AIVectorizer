# Master Graphics Engine — উন্নয়ন রোডম্যাপ

**লক্ষ্য:** Professional Web-based Image-to-Vector ও Screen Print Color Separation Platform।

## বর্তমান অবস্থা

AIVectorizer-এ ইতিমধ্যে Next.js, React, TypeScript, VTracer WASM, Sharp এবং SVG editing workspace আছে। তাই নতুন করে শূন্য থেকে শুরু নয়; বর্তমান Vector Engine সংরক্ষণ করে ধাপে ধাপে সম্প্রসারণ করাই সঠিক পথ।

## Phase 0 — Audit ও Foundation

- [x] Repository metadata ও মূল configuration পরীক্ষা
- [x] README, package.json, main workspace, vector API route, layout ও CSS পরীক্ষা
- [x] Existing vector processing pipeline শনাক্ত
- [x] Screen-print processing অনুপস্থিত—এটি নিশ্চিত
- [x] আলাদা feature branch তৈরি
- [ ] বাকি component ও deployment configuration audit
- [ ] baseline build, lint ও regression tests চালানো

## Phase 1 — Shared Core

- Image/document type definitions
- Color conversion utilities
- Mask and channel data model
- Worker message protocol
- Processing job lifecycle
- Validation and structured warnings

**Acceptance:** UI থেকে বিচ্ছিন্নভাবে core functions test করা যাবে।

## Phase 2 — Vector Engine Stabilization

- Existing VTracer adapter আলাদা module-এ নেওয়া
- Sharp preparation pipeline testable করা
- SVG validation ও statistics
- Palette/path quality warnings
- Regression fixtures
- Export validation

**Acceptance:** বর্তমান Graphic ও Photo workflow আগের মতো কাজ করবে এবং test suite-এ regression থাকবে না।

## Phase 3 — Screen Print Separation V1

ক্রম:
1. Spot color separation
2. Individual plate preview
3. Index color separation
4. Composite preview
5. Channel rename/reorder/visibility
6. Transparent PNG plate export

**Acceptance:** প্রতিটি plate-এর dimension একই, alignment ঠিক এবং composite preview পুনরায় তৈরি করা যাবে।

## Phase 4 — Print Production

- AM halftone
- LPI, angle, dot shape ও output DPI
- Underbase mask
- Choke/spread
- Registration marks
- High-resolution TIFF
- PDF output sheet

**Acceptance:** Output dimensions, effective DPI, channel registration ও halftone parameters automated tests-এ যাচাই হবে।

## Phase 5 — Workspace Integration

- Vector / Separation workspace modes
- Layer ও channel panel
- Before/after preview
- Non-blocking processing
- Undo/redo for supported edits
- Local project save/load

## Phase 6 — Release QA

- ৩০–৫০টি licensed/reference test artwork
- Logo, flat graphic, photo, dark garment ও light garment test
- Large image memory test
- Browser compatibility
- Export application validation
- Real screen-print test run

## পরবর্তী সংস্করণ

- Simulated process separation
- CMYK refinement ও color management
- FM/stochastic ও hybrid halftone
- Advanced vector node editing
- Printer/ink/substrate profiles
- Batch processing

## Development নীতি

- কোনো fake processing বা inactive button নয়।
- Existing vector workflow না ভেঙে incremental refactor।
- প্রতিটি feature-এর unit test ও sample output।
- unsupported feature UI-তে available বলে দেখানো যাবে না।
- Print-ready claim করার আগে বাস্তব prepress/press validation আবশ্যক।
