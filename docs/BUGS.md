# Bugs, Limitations and Launch Blockers

> Last reviewed: **2026-12-15**. This file records what is **not** fully solved as well as
> intentional scope limits. Use it to avoid re-discovering known issues or overstating
> product compliance. Fixed defects are kept at the bottom for regression context.

## Status vocabulary

| Status | Meaning |
|---|---|
| **LAUNCH BLOCKER** | Must be resolved by/for the site owner before a public launch |
| **RISK** | Not a live functional defect currently, but a known reliability/security/compliance risk |
| **LIMITATION** | Deliberate or accepted scope boundary; UI/docs should disclose it |
| **OPEN** | Known defect that should be fixed (severity/priority noted per item) |
| **FIXED** | Resolved; regression references kept below |

## A. Launch blockers

### BLK-01 — Legal operator data is still placeholder content

- **Status:** LAUNCH BLOCKER
- **Where:** `src/lib/site.ts` (`SITE.operator` defaults), `src/app/impressum/page.tsx`,
  `src/app/datenschutz/page.tsx`, `src/app/nutzungsbedingungen/page.tsx`, `.env.example`
- **What:** `NEXT_PUBLIC_OPERATOR_*` defaults contain bracketed placeholders
  (`[Vor- und Nachname bzw. Firma ergänzen]`, `[Straße und Hausnummer ergänzen]`, `[PLZ]`,
  `[Ort]`). The Impressum visibly shows them. The browser/VIES/legal references in the privacy
  policy must be reviewed for the actual deployment.
- **Why it matters:** German Impressum/DDG and privacy obligations require real, complete
  operator/contact information; placeholder legal pages must not be published.
- **Resolution:** Owner supplies real name/address/phone/VAT (if applicable), contact email
  and domain; set `.env.local`; rebuild; have a human review the legal pages.
- **Not a code defect by itself:** the env-based configuration is intentional, but the
  site is **not launch-ready** until it is filled.

### BLK-02 — Demo domain, contact email and brand are not confirmed as owned

- **Status:** LAUNCH BLOCKER (owner decision)
- **Where:** `src/lib/site.ts` defaults, `.env.example`, metadata/JSON-LD/sitemap/robots
- **What:** Default URL `https://www.klar-rechnung.de`, email
  `kontakt@klar-rechnung.de` and brand "KlarRechnung" are project placeholders. Domain/DNS,
  email deliverability and trademark/name availability must be confirmed by the owner.
- **Resolution:** Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL`; rebuild; confirm
  brand/domain rights before marketing.

### BLK-03 — Legal review of privacy/terms against production deployment is outstanding

- **Status:** LAUNCH BLOCKER
- **Where:** `src/app/datenschutz/page.tsx`, `src/app/nutzungsbedingungen/page.tsx`,
  `src/app/impressum/page.tsx`
- **What:** The pages describe the shipping architecture (no analytics, local browser
  processing, VIES proxy, localStorage). Hosting logs, any future analytics/processors,
  retention and international transfer details must be checked for the actual provider and
  deployment.
- **Resolution:** Qualified human review; update pages if hosting changes. Do not add
  analytics/CDNs without updating legal docs.

## B. Known limitations (intentional / disclosed scope)

### LIM-01 — In-browser validation is not official KoSIT/XSD/Schematron validation

- **Status:** LIMITATION
- **Where:** `src/lib/invoice/validate.ts`, validator tools
- **What:** The validator checks a curated subset of EN 16931/XRechnung rules and some PEPPOL
  rules. It does not run official XSD or Schematron validation, does not certify KoSIT
  conformance, and does not validate PDF/A packaging.
- **Disclosure:** Validator result UI and tool copy label it a "Vorprüfung" and explain the
  limits. Do not remove those warnings or claim official certification.
- **Next step:** A server-side integration with the official validator could be a future
  feature (FEATURES P1/P2) but would require infrastructure, data-privacy review and clear
  labeling.

### LIM-02 — UBL credit notes (`CreditNote`) are unsupported

- **Status:** LIMITATION
- **Where:** `src/lib/invoice/parse.ts` (throws `FORMAT-03` for `CreditNote`), rejection logic
  in `buildImportCandidate`
- **What:** The generators create normal invoices (type 380); viewer/validator/converter do
  not process credit notes. The validator reports a clear "Gutschriften werden derzeit nicht
  unterstützt" error.
- **Impact:** Correction invoices/credit notes must be created elsewhere.
- **Next step:** add a first-class credit-note model and type-code handling (FEATURES).

### LIM-03 — Allowances/charges and line-level discounts are outside the generation/conversion paths

- **Status:** LIMITATION
- **Where:** `src/lib/invoice/import.ts` (blocking errors), `src/lib/pdf/invoice-pdf.ts`,
  `src/components/tools/xml-to-pdf-tool.tsx`, `src/components/tools/viewer-tool.tsx`
- **What:** The app's forms do not create line-level discounts or document-level allowances/
  charges. The converter blocks invoices that contain them. The validator warns and relaxes
  some line/aggregate checks; the viewer disables PDF export when allowances/charges are
  detected. Import/PDF generation therefore cannot silently lose them.
- **Impact:** Invoices with discounts/charges must be handled manually or in other software.
- **Next step:** support EN 16931 allowance/charge charges at line and document level with
  dedicated totals and tests.

### LIM-04 — Plain PDF import is a heuristic prefill, not OCR or full parsing

- **Status:** LIMITATION
- **Where:** `src/lib/invoice/extract.ts`, `src/components/tools/import-to-xrechnung.tsx`
- **What:**
  - no OCR; scanned/image-only PDFs are rejected/unsupported;
  - extracts invoice number, dates, buyer reference, IBAN, first email/phone, net/gross
    context and German USt-ID occurrences with heuristics;
  - does **not** set seller/buyer names or addresses;
  - detects USt-ID numbers but intentionally does not assign them to seller/buyer;
  - collapses detected amounts into **one** summary line (quantity 1, computed net); tax
    rate defaults to the first recognised rate;
  - `findLabeledValue()` requires a token containing both letters and digits (so purely
    numeric numbers/references are left blank);
  - visual multi-column layouts can interleave labels/values; e.g. a phone number could sit
    next to another label;
  - first email/phone in the PDF is assigned to the seller even if the buyer's contact
    appears first — always verify contact fields.
  - PDFs with no extractable text or embedded XML produce an error and need manual entry.
- **Disclosure:** The review panel lists found fields and warns that names, addresses and
  positions must be checked. The result is only a prefill for `InvoiceGenerator`.
- **Next step:** see FEATURES backlog (better extraction/OCR/field attribution). New heuristics
  need fixture tests and browser checks.

### LIM-05 — Single currency (EUR) in UI and converters

- **Status:** LIMITATION
- **Where:** `src/components/tools/invoice-generator.tsx` (draft currency defaults to EUR),
  `src/lib/invoice/import.ts`, calculators
- **What:** The tool forms generate/convert EUR invoices; imported non-EUR documents are
  blocked by the converter (currency check) and flagged as a warning by the validator.
- **Next step:** multi-currency display/rounding and FX policy would be a larger change.

### LIM-06 — Standard VAT rates and single-line form focus

- **Status:** LIMITATION
- **Where:** generator form (`19`, `7`, `0` options), `VAT_RATES = [19, 7, 0]`
- **What:** The UI offers standard German rates 19/7/0 and tax modes standard/Klein/reverse.
  Imported invoices can carry other rates/categories, but conversion is blocked outside
  S/E/AE. No custom rate UI, no complex mixed-rate entry beyond multiple lines.
- **Next step:** explicit custom rate/category UI only with validation/mapping updates.

### LIM-07 — Reverse-charge checker covers common scenarios, not every § 13b constellation

- **Status:** LIMITATION
- **Where:** `src/components/tools/reverse-charge-checker.tsx`
- **What:** The orientation tool models common B2B/EU/domestic service cases and an optional
  building-cleaning confirmation. It cannot determine place of supply, goods-specific
  reverse-charge categories (e.g. scrap, gas/electricity, emissions allowances, certain
  mobile devices), or contractual details. It is not tax advice and asks users to verify.
- **Next step:** additional scenario questions would require clear legal sourcing and review.

### LIM-08 — E-Rechnung obligation and format advisor are static decision aids

- **Status:** LIMITATION
- **Where:** `src/components/tools/einvoice-obligation-checker.tsx`,
  `src/components/tools/format-advisor.tsx`, `src/lib/tools/compliance.ts`
- **What:** The obligation checker uses simplified assumptions (domestic B2B/B2G/B2C roles,
  prior-year total turnover threshold, invoice year) and content dated December 2026. It does
  not query the BMF/law or handle every special case. The format advisor recommends formats
  (including Peppol) but the app does not transmit Peppol or produce Peppol BIS XML.
  The recipient's actual capabilities/profiles must be confirmed.
- **Next step:** legal updates at scheduled review dates; a Peppol generator/transport is a
  separate feature (FEATURES).

### LIM-09 — Peppol is recommended but not implemented

- **Status:** LIMITATION
- **Where:** `src/components/tools/format-advisor.tsx`
- **What:** Advice may name Peppol BIS Billing 3.0 for a Peppol channel, but no Peppol XML
  export or access-point connection exists. The user must use a Peppol-enabled service for
  that route.
- **Next step:** feature backlog item (Peppol BIS generation / transmission), with access-point
  and privacy design.

### LIM-10 — USt-ID/VIES checks are not a qualified BZSt confirmation

- **Status:** LIMITATION
- **Where:** `src/components/tools/ustid-checker.tsx`, `src/app/api/ust-id/route.ts`,
  `src/lib/ustid.ts`
- **What:** Format/check digit validation is local; the optional VIES query confirms EU VAT
  registration via the EU service. It is not the German BZSt qualified confirmation and can
  be unavailable or stale. The UI notes this. VIES name/address may be absent.
- **Next step:** BZSt eVATR integration could be a future feature; requires credentials/legal
  and operational review.

### LIM-11 — Invoice-number generator persists only in the browser

- **Status:** LIMITATION
- **Where:** `src/components/tools/rechnungsnummer-generator.tsx`
- **What:** Uses localStorage key `klar-rechnung-nummernkreise-v1` with per-prefix/year/digit
  counters. It is not a server sequence, cannot coordinate multiple users/devices and is lost
  when browser storage is cleared. There is no conflict detection or audit trail.
- **Disclosure:** Tool copy should not imply ERP-grade numbering. Keep it as a helper.

### LIM-12 — No accounts, history, storage or backend

- **Status:** LIMITATION (deliberate privacy-focused scope)
- **Where:** entire app
- **What:** No login, saved invoices, invoice inbox, database or audit log. Refreshing loses
  form data unless a feature persists explicitly. This is intentional for the current
  privacy-first, no-upload model.
- **Next step:** only consider under a privacy/legal product decision; avoid silent analytics.

### LIM-13 — `Rechnungsprüfer` is checklist/arithmetic, not legal verification

- **Status:** LIMITATION
- **Where:** `src/components/tools/invoice-checker.tsx`
- **What:** The § 14 UStG checker relies on user-confirmed checkboxes and amount fields. It
  cannot verify that required invoice content is actually present, whether tax rates are
  substantively correct, or whether the document is valid in a specific transaction. It
  uses format/check-digit validation for USt-IDs and basic arithmetic.
- **Disclosure:** Tool text says it replaces neither tax nor legal advice.

### LIM-14 — Calculator outputs are commercial/legal orientation, not advice

- **Status:** LIMITATION
- **Where:** VAT, net/gross, Skonto, Mahngebühren, Stundensatz, Rechnungsfristen,
  Kleinunternehmer-Grenze, GoBD calculators
- **What:** Results depend on user inputs and simplified assumptions (e.g. 360-day skonto
  year, standard base rate default, retention classes, no special contractual terms).
  Thresholds/rates are pinned to the December 2026 baseline. Some calculators deliberately
  ignore edge cases (e.g. consumer-specific rules, partial payments, special retention
  cases).
- **Next step:** content/legal refresh process; add documented assumptions for major
  calculations if users request more detail.

### LIM-15 — Sample data and screenshots are static

- **Status:** LIMITATION
- **Where:** `src/lib/invoice/examples.ts`, `public/beispiele/`, `preview/`
- **What:** Samples use fictional companies/addresses/USt-IDs and fixed late-2026 dates.
  Screenshots/docs may show placeholder legal data and demo values. Regenerate samples after
  engine changes; do not treat them as production invoices. USt-IDs are fictional examples
  and could theoretically coincide with real identifiers; use only as demo material.
- **Next step:** content refresh when dates/rates change; sample review before launch.

### LIM-16 — German content is the only locale; technical docs are English

- **Status:** LIMITATION (product decision)
- **Where:** all `src/lib/tools/*.ts`, pages
- **What:** There is no language switcher, i18n framework or English content. Docs and
  code comments are English. The German UI is the product; do not mix untranslated English
  strings into visible copy unless they are established German business terms (e.g.
  XRechnung, ZUGFeRD, Reverse Charge, Peppol).

## C. Technical risks, debt and known weak spots

### TECH-01 — No browser/e2e/component test suite or CI

- **Status:** RISK / OPEN
- **Where:** repository has only Vitest node tests; no CI config.
- **What:** Browser flows (downloads, PDF.js under CSP, VIES, local state, accessibility) were
  manually verified during the initial build, but are not protected by regression tests.
  Production readiness would benefit from Playwright/axe and a CI job.
- **Next step:** features backlog (`FT` items); a future change should add a proper e2e suite
  rather than the removed ad hoc scripts.

### TECH-02 — Time-sensitive legal/content dates are manual and duplicated

- **Status:** PARTLY FIXED (2026-12-15) — tools and guides now carry their own `updated` date,
  used for "Stand", `dateModified` and sitemap `lastmod`. Remaining manual dates below.
- **Where:** `src/lib/site.ts` (`lastUpdated`, `copyrightYear`), per-item `updated` fields, `src/app/sitemap.ts` (`lastModified`), homepage kicker,
  tool content, examples, docs.
- **What:** Updating legal content requires touching multiple places; `dateModified` and
  sitemap dates are hardcoded. There is no automatic content freshness check. A missed date
  can leave misleading "Stand" or SEO timestamps. The current site pins December 2026.
- **Next step:** follow the refresh protocol; consider a single date source/constant and a
  checklist test if dates are centralized.

### TECH-03 — CSP uses `'unsafe-inline'`

- **Status:** RISK (security hardening)
- **Where:** `next.config.ts`, CSP.
- **What:** Inline scripts/styles are permitted for Next hydration/inline styling. This
  weakens XSS mitigation. There is no known XSS bug currently; React escapes text and JSON-LD
  escapes `<`.
- **Next step:** nonce/hash-based CSP experiment with Next 16; verify PDF worker/fonts and
  generated inline scripts.

### TECH-04 — VIES rate limiting is process-local

- **Status:** RISK
- **Where:** `src/app/api/ust-id/route.ts`
- **What:** 10 requests/minute per IP uses an in-memory `Map`, resets on process restart and
  is not shared across serverless instances. IP comes from `x-forwarded-for`/`x-real-ip` and
  assumes the hosting proxy is configured correctly. Public production needs platform-level
  limiting/abuse controls.
- **Next step:** platform rate limiting/origin checks; optional shared cache; document any
  hosting-specific controls.

### TECH-05 — Official validator configurations are external and manual

- **Status:** RISK / maintenance
- **Where:** docs/TESTING, external KoSIT/veraPDF/Mustang tools.
- **What:** No external validator is bundled or automated. The app's current validator may
  lag new releases/CIUS rules. XML/PDF verification results are only as current as the
  manually installed configuration/version.
- **Next step:** scheduled/manual external validation job and documented configuration
  versions; track XRechnung 4.0/ZUGFeRD 2.6 timing.

### TECH-06 — Large input/response performance is not stress-tested

- **Status:** RISK (unquantified)
- **Where:** browser PDF/XML processing. Limits are 8 MB XML / 25 MB PDF.
- **What:** Large XML/PDF files may block the main thread or consume substantial memory,
  especially with many PDF pages/lines. No performance benchmarks are recorded. The files
  stay client-side, so failures affect only the user's tab, not the server.
- **Next step:** define acceptable size limits/benchmarks; add UX loading states if needed
  (many already exist); consider worker offload for parsing/validation if needed.

### TECH-07 — PDF/A conformance is library-generated and externally verified only

- **Status:** RISK (verification)
- **Where:** `src/lib/pdf/invoice-pdf.ts`
- **What:** `convertToPDFA({ conformance: "3B" })` and Factur-X embedding produce PDF/A-3B
  output, but the checked-in automated tests don't run veraPDF; validation was manual.
  Library/version upgrades could regress conformance.
- **Next step:** automated PDF/A validator job with fixtures; rerun veraPDF/Mustang after
  renderer/font/library changes.

### TECH-08 — First-party copy contains many hardcoded counts and dates

- **Status:** RISK (maintenance)
- **Where:** home hero, tool directory, README, package description, docs, sample dates.
- **What:** Adding/removing a tool or changing dates can leave "30 Werkzeuge" or 2026/2027
  references stale. Some UI numbers derive from `TOOLS.length`, but prose is hardcoded.
- **Next step:** grep for counts when tool registry changes; use the refresh protocol for
  dates; keep docs/test updates in the same change.

### TECH-09 — Plain-PDF extraction can still mis-assign first email/phone to seller

- **Status:** OPEN (low/medium data-quality bug)
- **Where:** `src/lib/invoice/extract.ts` lines around `emailMatch`/`phoneMatch`.
- **What:** The extractor takes the first email and first German phone number and assigns them
  to `seller.email`/`seller.phone`. In layouts where buyer contact details appear first or
  a service provider's email appears in a footer before the seller block, this can prefill
  the wrong party. The user is told to review, but this is a correctness risk.
- **Mitigation:** review those fields manually; names/addresses are left blank.
- **Next step:** attribute contact fields to labels/parties more carefully, or leave them
  blank until assignment is confident; add fixture tests.

### TECH-10 — Numeric-only invoice numbers/references are not extracted

- **Status:** OPEN (low)
- **Where:** `src/lib/invoice/extract.ts` `findLabeledValue`.
- **What:** requiring a token with both letters and digits prevents obvious false matches
  (phone/postal code) in multi-column PDFs but misses valid purely numeric references.
- **Mitigation:** user enters them manually; gaps appear.
- **Next step:** context-aware fallback with strong date/amount/phone filters and tests.

### TECH-11 — No explicit anti-CSRF/origin check on VIES proxy

- **Status:** OPEN (low)
- **Where:** `src/app/api/ust-id/route.ts`.
- **What:** The POST route has no origin/CSRF token check; a cross-origin form/no-cors request
  may be able to consume VIES quota (read-only, no state). The route rejects invalid JSON and
  rate-limits but does not verify Origin/Referer.
- **Next step:** if abused, add Origin allowlist and platform-level limits; ensure that
  direct API users are intended to be supported before locking down.

### TECH-12 — ZUGFeRD target profile detection can accept a synthetic UBL with Factur-X profile ID

- **Status:** OPEN (low; validator correctness edge case)
- **Where:** `src/lib/invoice/parse.ts` `isZugferdProfile()`, `src/lib/invoice/validate.ts`
  `validateFormat()`.
- **What:** `isZugferdProfile()` accepts Factur-X/ZUGFeRD-like customization IDs regardless
  of syntax unless the ID is XRechnung. A normal UBL XRechnung is rejected correctly, but a
  synthetic UBL document carrying e.g. `urn:factur-x.eu:1p0:en16931` passed the ZUGFeRD target
  profile check during investigation (no syntax guard). This is an unlikely input, but it
  means BT-24 alone does not enforce CII.
- **Disclosure:** ZUGFeRD tools are documented/intended for CII and PDF with embedded CII.
  Do not rely on this edge case.
- **Next step:** require CII for the ZUGFeRD target (or otherwise enforce embedded syntax) and
  add a regression test. See FEATURES Q-013.

## D. Fixed defects (regression context)

These are resolved. Keep the associated tests when refactoring.

| ID | Fixed issue | Where / regression evidence |
|---|---|---|
| FIX-01 | XML entities were not decoded (`Muster &amp; Partner GmbH` stayed literal; re-generation risked double escaping) | `parse.ts` entity processing; `engine.test.ts` "decodes XML entities correctly on import" |
| FIX-02 | Plain-PDF label scan picked adjacent column text (invoice number became "Tel.", buyer reference became a postcode) | `extract.ts` localized candidate search; test "handles labels and values that are visually interleaved in PDF text" |
| FIX-03 | Plain-PDF import assigned the first DE USt-ID (buyer's) to the seller field | removed auto-assignment; detected IDs listed for manual mapping; same interleaving test asserts seller VAT ID stays empty |
| FIX-04 | Valid IBAN in plain-PDF text was missed due to whitespace/boundary handling | scan + `validateIban()`; PDF text extraction test asserts the IBAN |
| FIX-05 | Reverse-charge notes always used § 13b wording, even for EU/foreign buyers | country-aware `reverseChargeNoteFor`/`reverseChargeReasonFor`; test "uses a general reverse-charge note for EU customers" |
| FIX-06 | Accessibility: muted text contrast failures and logo accessible-name/visible-label mismatch | token/contrast adjustments and removed redundant logo aria-label; axe (WCAG A/AA) clean on all routes at baseline |
| FIX-07 | Mobile horizontal overflow caused by an unbreakable XRechnung URN | `overflow-wrap:anywhere` on prose/FAQ content; mobile route sweep showed no overflow |
| FIX-08 | VAT calculator displayed a duplicated currency sign (`€ €`) because a non-breaking space prevented `replace` | formatting fixes in calculators; manual smoke output showed single € |
| FIX-09 | Redundant per-line field labels made item rows unnecessarily tall/cluttered | CSS hides non-header line labels; visual verification |
| FIX-10 | XRechnung reference samples failed/warned official KoSIT (Kleinunternehmer BR-CO-26, UBL-CR-601) | seller legal registration/PartyIdentification added; exemption reason moved to group level; all three XRechnung examples passed KoSIT |
| FIX-11 | Special-case invoice checker always warned about Klein/reverse-charge notes without letting users confirm them | confirmations and buyer VAT ID field added to `invoice-checker.tsx`; result is now based on user-confirmed content |
| FIX-12 | ESLint treated the generated PDF.js worker in `public/` as first-party source and emitted hundreds of errors | `public/**` and `scripts/**` ignored in `eslint.config.mjs`; lint baseline clean |
| FIX-13 | Tool content included typos and inaccurate copy (e.g. "Klischen", wrong claim that reverse-charge checker uses USt-ID input, generic § 13b wording) | content review + targeted copy fixes; keep content reviews in future changes |

## E. How to add or change an entry

1. Use a stable ID (`BLK-`, `LIM-`, `TECH-`, `FIX-`). Do not reuse IDs.
2. State status, affected files/routes, impact, disclosure/workaround and the next step.
3. If it is a functional bug, add a minimal reproduction to TESTING or a regression test in
   the relevant `__tests__` folder.
4. Link the relevant feature/tracker ID in FEATURES.
5. When fixed, move it from sections B/C to section D or mark it FIXED in place with the
   commit/date and test reference. Keep the short "why it happened" if useful.

> Note: BUGS.md intentionally uses candid language. Product copy must stay appropriate for
> end users; this file is for maintainers/agents.
