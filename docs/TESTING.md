# Testing and Verification

> Last reviewed: **2026-12-15**. Current baseline: **19 Vitest tests** in 2 files.
> No browser/component test suite is checked in.

## 1. Commands

```bash
npm test          # Vitest (all ../**/*.test.ts)
npm run test:watch
npm run typecheck # tsc --noEmit
npm run lint      # ESLint (Next config + TypeScript)
npm run check     # lint + typecheck + tests
npm run examples  # regenerate XML/PDF assets in public/beispiele
npm run build     # production build; also catches server/client boundary errors
```

Tests run in Node. They read checked-in samples from `public/beispiele/`; run them from the
repository root. There is no vitest config file; current tests use relative imports rather
than the `@/` alias.

## 2. What is tested today

`src/lib/invoice/__tests__/engine.test.ts` (15 tests):

- standard demo calculation with mixed 19 % / 7 % lines, Kleinunternehmer and reverse-charge
  zero-tax totals;
- UBL XRechnung generation and validation for standard/Klein/reverse;
- invalid UBL sample detection (`BR-DE-15`, `BR-CO-15`);
- XML entity decoding round-trip (`&amp;` → `&`) on import;
- EU reverse-charge generic note (not § 13b) for non-DE buyers;
- target-format mismatch (CII in XRechnung validator, UBL in ZUGFeRD validator);
- CII EN 16931 generation/validation for ZUGFeRD;
- DOCTYPE rejection;
- ZUGFeRD → editable XRechnung candidate conversion;
- PDF text extraction from a sample text blob and interleaved label/value real-world pattern;
- IBAN and German USt-ID format/check-digit rules;
- checked-in XML examples remain valid for their targets.

`src/lib/__tests__/tools.test.ts` (4 tests):

- exactly 30 tools and unique slugs;
- category counts 8 XRechnung / 5 ZUGFeRD / 10 invoice / 7 compliance;
- related-tool links resolve and don't self-reference;
- all SEO titles (+ suffix) ≤ 66 chars, descriptions ≤ 160, and minimum section/FAQ counts.

### Not currently covered

- React component rendering, client event flows, localStorage, downloads, clipboard;
- PDF.js text-extraction success in a browser with the local worker/CSP;
- actual PDF byte layout or PDF/A conformance in automated tests;
- browser accessibility in CI;
- VIES network call/error handling;
- end-to-end routing/SEO HTML assertions;
- performance/load tests.

The initial build did have manual browser QA and axe checks (below), but because the QA scripts
were removed from the repository, those results are a **manual baseline**, not a regression
gate. Adding Playwright/e2e tests is tracked in FEATURES.

## 3. Browser QA baseline (initial build, 2026-12-15)

The following was verified with Playwright in Chromium against the production build:

- all 35 page routes — one H1 each, no console errors, no failed page resources;
- mobile 390 × 844 layout — no horizontal document overflow across routes; header `<details>`
  menu opens; long URNs wrap;
- XRechnung generator — default demo generates XML and PDF downloads; XML validated externally;
- XRechnung validator — valid sample → "Bestanden"; invalid sample → failure report;
- ZUGFeRD validator — checks plain CII and extracts the XML attachment from the PDF;
- Viewer tools — invoice preview, fields tab, raw XML tab; PDF download;
- XRechnung XML → PDF/A-3B download;
- plain PDF → XRechnung flow: PDF.js worker under CSP extracts text, review appears, generator
  receives visible fields (invoice number, dates, reference, IBAN, net amount);
- ZUGFeRD-in-XRechnung conversion flow and direct XML output;
- PDF → numbers/downloads for all generator modes (invoice/xrechnung/zugferd/Klein/DB);
- calculators: VAT, net/gross, Skonto, Mahngebühren, Stundensatz, deadlines, GoBD, threshold,
  invoice number persistence, USt-ID/VIES, IBAN, tools search;
- generated PDFs passed **veraPDF** as PDF/A-3b; XML passed KoSIT; ZUGFeRD PDF passed
  **Mustang**;
- axe (WCAG 2.0/2.1 A + AA tags) reported 0 violations across all 35 route default states after
  contrast/label fixes.

Playwright and `@axe-core/playwright` are not in `devDependencies` now. If you add e2e/axe to
the repository, add them as dev dependencies and make the tests start their own server/port
rather than depending on a manually running process.

## 4. External reference validators

These tools are deliberately **not bundled** and are not installed by `npm install`. They are
the stronger compliance checks used during maintenance of XML/PDF generation.

| Tool | Used version during initial validation | What it checks |
|---|---|---|
| KoSIT Validator | 1.6.3 with XRechnung configuration `2026-08-31` | Official XRechnung Schematron scenarios (plus XSD depending on invocation) |
| veraPDF | 1.30.4 | PDF/A conformance (reported `3b`) |
| Mustang CLI | 2.27.0 | ZUGFeRD/Factur-X validation including embedded XML and PDF/A |

### Running them (install separately)

```bash
# KoSIT: adapt jar/config paths to your local installation
java -jar /path/to/validator.jar \
  -s /path/to/config/scenarios.xml \
  -r /path/to/config \
  -h public/beispiele/xrechnung-beispiel.xml

# veraPDF
verapdf --format text public/beispiele/xrechnung-beispiel.pdf

# Mustang (validates the ZUGFeRD sample PDF)
java -jar /path/to/mustang.jar --action validate --source public/beispiele/zugferd-beispiel.pdf
```

During the initial build, XRechnung standard/Kleinunternehmer/reverse-charge samples and
generated UBL outputs passed the KoSIT XRechnung scenario configuration; generated PDF/A-3B
files passed veraPDF 3b; and the generated `zugferd-beispiel.pdf` was reported valid by
Mustang (including embedded Factur-X XML). The CII builder output was also checked against the
UN/CEFACT D16B XSD during development. A CII variant with the XRechnung CII profile was
separately checked against KoSIT's `EN16931 XRechnung (CII)` scenario during initial setup;
the product itself emits ZUGFeRD/EN 16931 profile CII, not XRechnung CII. Re-run these checks whenever you change XML builders, parser,
notes, file names, fonts, layout or embedding.

**Do not** infer compliance from `npm test` alone. Do not claim certified validation in the UI
or docs based on a local subset check. The XRechnung 4.0 / ZUGFeRD 2.6 ±1.10 transitions are
explicitly tracked in FEATURES/OPERATIONS; keep validator configs current when you re-verify.

## 5. Regression triggers

| Change | Required verification |
|---|---|
| `types.ts`, `money.ts`, dates, totals | Update/add tests; check demo totals and XML output |
| UBL/CII builders, notes, seller IDs | `npm test`; `npm run examples`; KoSIT/Mustang; inspect samples |
| Parser or validation rules | Tests for valid, invalid and format-target cases; validate samples |
| Import conversion | Tests for every blocking condition; browser test both import routes |
| PDF renderer/embedding/fonts | `npm run examples`; veraPDF; Mustang for ZUGFeRD; visual check |
| PDF extraction/plain-PDF prefill | Unit test label patterns; browser test plain PDF and ZUGFeRD PDF; review values |
| API route | Browser/curl VIES test with a valid and invalid USt-ID; check 400/429/502 paths |
| UI/CSS | 390 px mobile, keyboard/focus, axe or equivalent contrast/labels check |
| SEO content | Title/description tests; inspect built HTML for canonical; check sitemap inclusion |
| Legal/date claims | Follow the refresh protocol in OPERATIONS/AGENTS; check all date surfaces |

## 6. Manual test scripts and useful sample files

Sample inputs used by tools and tests:

- `public/beispiele/xrechnung-beispiel.xml` — standard XRechnung/UBL
- `...-kleinunternehmer.xml` — § 19 case
- `...-reverse-charge.xml` — EU reverse-charge case
- `xrechnung-beispiel.pdf` — readable PDF without embedded XML
- `xrechnung-beispiel-fehlerhaft.xml` — deliberate rule failures for validator demo
- `zugferd-beispiel.xml` / `.pdf` — CII XML and PDF/A-3B with embedded `factur-x.xml`
- `rechnung-beispiel.pdf` — plain invoice PDF used by the PDF-text import demo
- `zugferd-beispiel-kleinunternehmer.xml` / `...-reverse-charge.xml`

`npm run examples` regenerates these through `scripts/generate-examples.ts`; review generated
dates/numbers and consider legal sensitivity before committing regenerated assets. The
external validator results are not produced by that script.

## 7. Adding tests

- Pure invoice logic belongs in `src/lib/invoice/__tests__/` (Vitest).
- Registry/content assertions belong in `src/lib/__tests__/`.
- The current tests use relative imports and no DOM environment. If you add React component
  tests, configure the environment and aliases explicitly (Vitest config/JSDOM or equivalent)
  rather than relying on the existing zero-config setup.
- For XML/PDF regressions, prefer a small fixture that isolates the failure, e.g. interleaved
  PDF text labels (already tested) or an invalid UBL mutation. Do not add large binary fixtures
  if an in-memory string/bytes fixture can express the case.
- Add new test rows/IDs to the docs/feature tracker when a previously untested path gets
  coverage.

## 8. CI status

There is no CI workflow or test runner configuration in this repository. A minimal CI job
should run `npm ci`, `npm run check` and `npm run build`; add browser/external validation as a
separate scheduled/manual job rather than making normal PRs depend on Java reference tools.
This is tracked in FEATURES and is a release-quality gap, not a product defect.
