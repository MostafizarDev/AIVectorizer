# Vector Engine — বাংলা Development Roadmap

**বর্তমান লক্ষ্য:** Professional Image-to-Vector Web Application।  
**গুরুত্বপূর্ণ সিদ্ধান্ত:** এই পর্যায়ে শুধু Vector Engine উন্নত হবে। Screen Print Color Separation, Halftone, Underbase ও Print Production পরবর্তী আলাদা Phase-এ থাকবে।

## Repository audit থেকে যা নিশ্চিত

বর্তমান AIVectorizer-এ Next.js, React, TypeScript, Sharp, VTracer WASM এবং SVG editor রয়েছে। Graphic ও Photo mode, image enhancement, palette reduction, SVG preview/editing এবং SVG download ইতিমধ্যে আছে।

বর্তমান সীমাবদ্ধতা:
- Vectorization Next.js Node API route-এ চলে; পুরোপুরি browser-only নয়।
- Advanced path-node editing, grouping, drag-to-move ও geometry reconstruction এখনো নেই।
- Logo-specific tracing preset আগে ছিল না।
- Automated test suite ও golden image benchmark এখনো যাচাই করা হয়নি।

## Phase 1 — Vector Foundation

- [x] Vector-only development branch তৈরি
- [x] Centralized vector settings parser যোগ
- [x] Logo / Graphic / Photo mode আলাদা করা
- [x] Output path, shape ও color metrics response-এ যোগ
- [x] Workspace-এ processing metrics দেখানো
- [ ] Local build, lint ও browser regression test
- [ ] Logo/graphic/photo golden sample set

## Phase 2 — Image Analysis

- Input dimension ও image quality analysis
- Transparency/background analysis
- Edge and region analysis
- Noise and small-object analysis
- Color palette diagnostics
- User-friendly processing warnings

## Phase 3 — Vector Reconstruction Quality

- Logo tracing refinement
- Flat illustration tracing refinement
- Photo vectorization refinement
- Bézier/path optimization measurement
- Duplicate/overlapping region diagnostics
- SVG validity and complexity checks

## Phase 4 — Editing Workspace

- Region/layer visibility
- Layer ordering
- Better selection and transforms
- Path node editing
- Grouping and multi-selection
- Non-destructive editing history

## Phase 5 — Export & Performance

- SVG export validation
- PNG preview export
- PDF/EPS compatibility investigation and validation
- Web Worker processing migration
- Large image memory profiling
- Browser compatibility testing

## Phase 6 — Professional QA

কমপক্ষে ৩০–৫০টি test artwork:
- Logo ও brand mark
- Flat vector-style illustration
- Line art
- Complex multi-color graphic
- Portrait ও photographic image

প্রতিটি test-এ source, expected characteristics, actual SVG, path count, color count, file size এবং manual quality review থাকবে।

## পরবর্তী সময়ে

Vector Engine স্থিতিশীল হওয়ার পরেই Screen Print Color Separation নিয়ে আলাদা development শুরু হবে।

## নিয়ম

- Existing working Vectorizer নষ্ট করা যাবে না।
- UI-তে যে feature নেই, সেটিকে আছে বলা যাবে না।
- প্রতিটি নতুন algorithm benchmark ও regression test পাস করবে।
- শুধু path count কম হলেই vector quality ভালো—এমন ধরে নেওয়া যাবে না।
- Print separation এই branch-এর scope নয়।
