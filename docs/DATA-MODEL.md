# Data Model, XML and Validation Rules

> Last reviewed: **2026-12-15**. Authoritative source files are linked in each section; if
> this document and code disagree, fix the document after confirming the code and tests.

## 1. Core invoice types

Defined in `src/lib/invoice/types.ts`.

### `InvoiceData`

| Field | Type | Meaning |
|---|---|---|
| `invoiceNumber` | string | BT-1; required |
| `issueDate` | ISO date string | BT-2; required |
| `deliveryDate` | ISO date string? | BT-72; required by the XRechnung rules when supplied/needed |
| `dueDate` | ISO date string | BT-9; optional fallback for payment terms |
| `buyerReference` | string | BT-10; **required for XRechnung** (BR-DE-15), used as Leitweg-ID for B2G/DB |
| `paymentTerms` | string | Free text; XRechnung Skonto lines must use `#SKONTO#TAGE=…` syntax |
| `iban`, `bic?` | string | Payment account; IBAN format is checked when present |
| `notes` | string? | Invoice notes / legal notes |
| `currency` | ISO currency code | UI/converter use EUR; validation warns for other currencies |
| `paymentMeansCode` | UNCL4461 string | Usually `58`; generator form exposes common codes |
| `taxMode` | `standard \| kleinunternehmer \| reverseCharge` | Drives category/rate/exemption and legal note |
| `exemptionReason` | string? | Used for category E when not Kleinunternehmer |
| `seller`, `buyer` | `InvoiceParty` | See below |
| `lines` | `InvoiceLine[]` | At least one line required for generation/validation |

### `InvoiceParty`

Fields: `name`, `street`, `postalCode`, `city`, `country` plus optional `email`, `phone`,
`contactName`, `vatId`, `taxNumber`, `sellerId` (BT-29 buyer-assigned seller ID),
`legalRegistrationId` (BT-30/BT-47), `electronicAddress` (BT-34/BT-49) and
`electronicAddressScheme` (EAS).

Rules worth remembering:

- For XRechnung, seller contact (`contactName`, `phone`, `email`), endpoints for both parties
  and a seller identification (VAT ID, seller ID or legal register ID) are validated in
  addition to the EN 16931 base fields.
- Cross-border EU reverse charge requires a buyer VAT ID in practice; the validator warns
  when `taxMode === "reverseCharge"` and `buyer.vatId` is empty.
- The generated XML uses `electronicAddress` + scheme when present, otherwise falls back to
  `email` with scheme `EM`. In B2G workflows the buyer reference is normally the Leitweg-ID;
  the DB mode prefills `DB992-90009-96`.

### `InvoiceLine`

`id`, `name`, optional `description`, `quantity`, `unit` (UN/ECE Rec 20 code such as `C62`,
`HUR`, `DAY`), `unitPrice` (net, currency units), `taxRate` (percent) and optional
`taxCategory` (import-only in practice). The generator derives the category from
`taxMode`/`taxRate`; imported lines may carry an explicit category.

### `InvoiceTotals`, `TaxGroup`

`computeTotals()` returns per-line net/tax/gross cents, tax groups, and invoice totals.
`payableCents` currently equals `netCents + taxCents` for generated invoices. Validation also
reads a parsed invoice's reported totals (line extension, tax exclusive, tax inclusive, tax
total, payable, prepaid, rounding, allowances, charges) so it can check consistency rather
than trusting the parser's recomputation.

### `ParsedInvoice`

`syntax`, `root`, `customizationId`, profile fields, type code, reported per-line net cents,
normalised `data`, computed `totals`, `reportedTotals`, `reportedTaxGroups`, allowance/charge
flags, warnings and raw XML. A parse failure throws `InvoiceParseError`; callers surface the
message. The parser does not return a partially parsed invoice on format errors.

### `InvoiceValidationReport`

Target, detected format/profile, syntax, customization ID, derived valid/status flags, issue
list and parsed invoice (when parsing succeeded). Each issue has `code`, `label`, `status`
(`pass|fail|warn|info`), message and optional field. `valid` means **no `fail` issues**;
warnings still yield `status: "warnings"`.

### `ToolDefinition`

`slug`, `name`, `category`, `icon`, `title`, `description`, `h1`, `lead`, `featureList`,
`sections` (title, paragraphs, optional bullets), `steps`, `faqs`, `related` (slugs),
`featured?`, `badge?`. See [`TOOLS.md`](TOOLS.md).

## 2. Tax modes, categories and notes

`resolveTaxCategory()` in `src/lib/invoice/money.ts`:

| Mode | Category behaviour | Rate | Legal note |
|---|---|---|---|
| `standard` | `S` when rate > 0; `E` when rate = 0 (or an explicit imported `taxCategory` is present) | line rate | `exemptionReason` or the § 4 default for E |
| `kleinunternehmer` | always `E` | forced 0 % | `KLEINUNTERNEHMER_NOTE` (Gemäß § 19 UStG …) |
| `reverseCharge` | always `AE` | forced 0 % | `reverseChargeNoteFor(buyer.country)`: § 13b wording only for DE, otherwise generic Reverse Charge |

`resolveTaxExemptionReason()` similarly returns reverse-charge wording for AE, the
Kleinunternehmer note for E in Klein mode, or the configured/default § 4 reason.

The constants and helpers (`XRECHNUNG_CUSTOMIZATION_ID`, `ZUGFERD_CUSTOMIZATION_ID`,
`KLEINUNTERNEHMER_NOTE`, `STANDARD_EXEMPTION_REASON`, `reverseChargeNoteFor`,
`reverseChargeReasonFor`, `legalNoteForInvoice`) are the single source for generated notes.
Do not inline duplicate legal wording in components.

Supported **generation** tax categories are S, E and AE. The parser/validator understand
additional EN 16931 categories (K, G, O, L, M), but some are only soft-checked and imports
are deliberately blocked when they fall outside S/E/AE.

## 3. Rounding and decimal rules

- Internal amounts are integer cents in `computeTotals()`; display uses German formatting
  (`1.234,56 €`) and XML uses decimal strings with a dot (`1234.56`).
- Line net cents = `Math.round(quantity * toCents(unitPrice))`; line tax = `Math.round(net *
  rate / 100)` for category S. Totals sum the rounded line values.
- Invoice totals are `net = Σ line net`, `tax = Σ line tax`, `gross = net + tax`.
- Validation uses a **1-cent tolerance** for comparisons because sources commonly round
  displayed amounts.
- `parseNumberInput()` accepts `1.234,56`, `1,234.56`, `12,5`, etc. Do not write ad-hoc
  number parsing in new tools; use this helper for German user input.
- `formatEURFromCents`, `formatMoneyInput`, `formatEUR`, `formatNumberDE` are the display
  helpers.

## 4. Dates and time

- Internally dates are ISO `YYYY-MM-DD` strings. Use `isValidISODate`, `addDays`, `addMonths`,
  `todayISO` (Europe/Berlin) and `dateToGerman` from `src/lib/invoice/dates.ts`.
- UBL writes `IssueDate`/`DueDate` as ISO dates. CII uses UN/EDIFACT 102 formatting
  (`YYYYMMDD`) via `dateToCII`.
- HTML date inputs render according to the user's browser locale; the underlying value stays
  ISO. Automated screenshots may show US formatting if the test browser locale is en-US.
- Content dates (site freshness, example dates, legal thresholds) are static and pinned; see
  the refresh protocol in `AGENTS.md` and `OPERATIONS.md`.

## 5. XML generation

### UBL / XRechnung

File: `src/lib/invoice/ubl.ts`. Output is UBL 2.1 syntax with XRechnung 3.0.2 customization
ID `urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0` and profile
`urn:fdc:peppol.eu:2017:poacc:billing:01:1.0`.

Notable mappings:

- Invoice type `380`; currency `DocumentCurrencyCode`; buyer reference at invoice level.
- Seller/buyer postal address, contact (seller), electronic endpoint, VAT registration
  (`schemeID="VA"`), tax number (`schemeID="FC"`), legal registration ID.
- Payment means + IBAN/BIC; payment terms; line items; tax totals by category/rate.
- Allowances/charges are not generated by the tool UI.
- `generateInvalidSampleUbl()` intentionally mutates a valid sample (e.g. removes buyer
  reference / breaks totals) for validator demos. Do not use it for production invoices.

### CII / ZUGFeRD

File: `src/lib/invoice/cii.ts`. Output is UN/CEFACT CrossIndustryInvoice with
`ZUGFERD_CUSTOMIZATION_ID = urn:cen.eu:en16931:2017`, EN 16931 profile, D16B structure
elements used by the ZUGFeRD/Factur-X ecosystem. `generateCiiInvoice()` maps the same data,
tax modes, line/category totals, endpoints, seller contact and legal notes to CII.

The generated ZUGFeRD sample PDF embeds this XML as `factur-x.xml` at conformance `EN
16931`. The user-facing content distinguishes profiles (BASIC/BASIC WL cannot carry all
EN 16931 data; the generator targets EN 16931).

### XML builder hygiene

`src/lib/invoice/xml-builder.ts` is a small tag/escaping helper. Keep escaping in one place.
`parseNumberInput()` is not appropriate for XML; use `formatCentsXML`, `formatRateXML`,
`quantityXML` and `dateToCII`.

## 6. Parsing and profile detection

File: `src/lib/invoice/parse.ts`.

- `prepareXml()` trims and strips a UTF-8 BOM.
- `checkXmlWellFormed()` rejects empty files, any `<!DOCTYPE`/`<!ENTITY` (case-insensitive),
  then validates well-formedness with `fast-xml-parser`'s `XMLValidator`.
- The parser removes namespace prefixes (`removeNSPrefix: true`) and has
  `processEntities: true`, `htmlEntities: false`, `parseTagValue: false`,
  `parseAttributeValue: false`. Entity processing is required for correct display of names
  like `Muster & Partner GmbH`; DTD/entity expansion is prevented by the earlier rejection.
- Recognised roots: UBL `Invoice` and CII `CrossIndustryInvoice`. UBL `CreditNote` throws
  `FORMAT-03` with a German "Gutschriften werden derzeit nicht unterstützt" message. Other
  roots throw `FORMAT-02`.
- XML without a recognised root, malformed XML and empty files throw `InvoiceParseError`.
- `describeProfile()` recognises XRechnung 3.0.2, older XRechnung 2.x, Factur-X profile IDs
  and ZUGFeRD EN 16931. Profile labels appear in reports/viewers; they are not a substitute
  for target validation.
- `isXrechnungProfile()` is an exact match for the current XRechnung 3.0.2 ID;
  `isZugferdProfile()` accepts CII EN 16931/Factur-X IDs. A future XRechnung 4.0 requires a
  deliberate update (see BUGS/FEATURES).

### Reported values

The parser extracts reported line amounts and tax groups and the reported legal monetary
totals. The validator uses these to detect invoices whose sums are internally inconsistent.
The parser also scans for allowances/charges; those flags drive warnings, PDF disabling in
the viewer and conversion blockers.

## 7. Conversion and import rules

File: `src/lib/invoice/import.ts`. `buildImportCandidate(parsed)` returns:

- `data`: an editable `InvoiceData` candidate if conversion is allowed;
- `blockingErrors`: German explanations for each reason it cannot be converted;
- `directXrechnungXml`: original XML when the source is already XRechnung 3.0.2;
- `sourceLabel`.

Blocking conditions (unless explicitly changed with tests and docs):

1. Invoice type code not `380` (credit notes/special types not supported).
2. CII source with zero lines (e.g. BASIC WL data not sufficient for XRechnung).
3. Currency not `EUR`.
4. Allowances or charges present (not mapped into the generated XRechnung).
5. Any tax category outside S/E/AE; AE mixed with other categories.
6. Empty line list.

When allowed, the candidate removes line-level `taxCategory` (generator re-derives it),
cleans generated legal notes (§ 19 / reverse-charge lines) so they are not duplicated, and
forces line rates to zero for Klein/reverse-charge modes. It is displayed in the generator
for review; users must not assume the candidate is valid until the generator and/or
validator says so. Direct XRechnung sources can be downloaded unchanged.

`src/lib/invoice/import-utils.ts` re-exports the constants needed by the import module.
`src/components/tools/import-to-xrechnung.tsx` orchestrates XML/PDF input, direct download,
field review, gap display and the generator handoff for the two import routes.

## 8. Validation semantics

File: `src/lib/invoice/validate.ts`; entry point `validateInvoiceXml(rawXml, { target })`.

Targets:

- `xrechnung`: requires the exact XRechnung 3.0.2 customization ID and XRechnung-specific
  rules (BR-DE contact/endpoints/BR-DE-15 etc.). The product's generator and samples are
  UBL 2.1; a CII file is only accepted if it satisfies the same XRechnung rules, including
  the business-process identifier. A ZUGFeRD/EN 16931 document fails profile check (`BT-24`).
- `zugferd`: targets ZUGFeRD/Factur-X (normally CII) with a ZUGFeRD/Factur-X profile.
  Normal UBL/XRechnung inputs fail the profile check. Known edge case: profile detection is
  ID-based, so a synthetic UBL document carrying a Factur-X/ZUGFeRD profile ID can slip
  through BT-24; see TECH-12 in BUGS.md.
- `auto`: detects any supported UBL/CII invoice; shows a warning for unknown profile IDs
  rather than target-specific hard failure.
- The validator never calls the network and does not use XSD, Schematron or a PDF/A validator.

It checks, among other rules:

- well-formed XML, expected namespace, supported root, target-compatible profile;
- invoice number/date/type/currency, buyer reference (XRechnung), payment terms/fälligkeit,
  Skonto hash-line format for XRechnung;
- seller/buyer names, cities, postal codes, countries; street soft warning;
- seller contact name/phone/email; endpoint addresses and schemes (XRechnung);
- seller identification via VAT ID/seller ID/register ID and tax identifier;
- buyer VAT ID for reverse charge; payment means/code; IBAN syntax; seller/buyer VAT ID
  format/checksum for the given country (checksum only for DE);
- line presence, required names, positive quantities, unit codes, category/rate coherence;
- reported line sums vs quantity × unit price (1-cent tolerance), tax group rates/tax/amounts,
  exemption reasons for E/AE, tax group vs line groups, and sum checks for BT-106/109/112/115
  and BT-110 plus allowances/charges where present.

It **does not** provide:

- official XSD/Schematron validation or KoSIT conformance certification;
- PDF/A-3 conformance validation;
- VIES confirmation of VAT validity (it only checks format/check digit, and for DE the
  checksum);
- tax/legal advice.

Report statuses: a fact is a pass when its condition holds. The report is valid only if no
issue has `fail`; `warn` produces `"warnings"`. Do not change this semantics without updating
the UI result labels and tests.

## 9. PDF generation and reading

### Generation — `src/lib/pdf/invoice-pdf.ts`

- `generateInvoicePdf(data, { embeddedXml? })`:
  - fetches local Inter fonts (`/fonts/Inter-Regular.ttf`, `/fonts/Inter-Bold.ttf`; other
    weights are copied for future use);
  - creates an A4 PDF, draws header/party blocks/lines/totals/notes/footer with multi-page
    support;
  - sets title, author, subject, language and creator metadata;
  - for `zugferd`, calls `embedFacturX(...)` with conformance `EN 16931` and defaults
    `factur-x.xml`;
  - for `xrechnung`, attaches the XML as `xrechnung.xml` with
    `AFRelationship.Alternative` and calls `convertToPDFA({ conformance: "3B" })`;
  - for no embedded XML, calls `convertToPDFA({ conformance: "3B" })`.
- `generateInvoicePdf` returns `Uint8Array`. Callers create blobs/downloads; do not write
  files server-side.
- Font fetch fails with a German error if assets are missing; postinstall must have copied
  them.

### Reading — `src/lib/pdf/read.ts`

- `extractPdfAttachments()` uses `@cantoo/pdf-lib` to read attachments.
- `pickInvoiceXmlAttachment()` prefers `factur-x.xml`, `zugferd-invoice.xml`,
  `xrechnung.xml`, `zugferd.xml`, `invoice.xml`, then looks for an invoice-like XML among
  attachments.
- `extractEmbeddedInvoiceXml()` returns selected XML, filename and all attachment names.
- `extractPdfText()` uses `pdfjs-dist` with local worker, all pages, groups text items by
  baseline (2.5-unit tolerance), sorts left→right and joins with spaces/newlines. It is a
  layout heuristic, not OCR.
- `fileKind()`/`isPdfBytes()` and size limits help reject obviously wrong files before
  parsing.

### PDF text extraction heuristics — `src/lib/invoice/extract.ts`

This is intentionally conservative and incomplete:

- Recognises German/English invoice-number and reference labels, date labels, common net/gross/tax
  labels, IBAN via `validateIban`, first email, first German phone pattern, and German
  USt-IdNr. occurrences (listed for manual assignment).
- `findLabeledValue()` searches up to 220 characters after a label for a token containing both
  letters and digits. This reduces false matches in multi-column PDFs (e.g. avoiding "Tel."
  or a postal code), but means purely numeric invoice numbers/references are not extracted.
- **Does not fill seller/buyer names or addresses**, does not assign ambiguous seller/buyer
  VAT IDs, and collapses all detected amounts into **one** summary line (`quantity 1`,
  unit price computed net). The one-line rule is deliberate and stated in the UI.
- The extraction result is only a prefill for the reviewed generator. It is not a compliant
  invoice conversion by itself.

See BUGS.md for known limitations and rationale. Any improvement needs tests in
`src/lib/invoice/__tests__/engine.test.ts` plus manual browser checks with plain and
ZUGFeRD PDFs.

## 10. Browser-local state

Only the invoice-number generator persists anything:

- localStorage key: `klar-rechnung-nummernkreise-v1`
- Value: JSON object mapping `${prefix}|${year}|${digits}` → `{ next: number, last: string | null }`
  (e.g. `{ "RE|2026|4": { "next": 2, "last": "RE-2026-0001" } }`).
- It stores a per-browser/per-circle counter; it is not a server sequence, does not prevent
  collisions across devices and must not be presented as multi-user invoicing software.
- Initial SSR render uses safe defaults; a deferred effect reads localStorage and the current
  year on the client. Keep effects SSR-safe; do not cause hydration mismatches.

No other tool persists invoice data. Downloads/copies use blobs/clipboard; nothing is uploaded.

## 11. Example data

`src/lib/invoice/examples.ts`:

- `createDemoInvoice(mode)` returns a complete German demo for `standard`,
  `kleinunternehmer`, `reverseCharge`, or `db` (DB variant prefilled with buyer reference
  `DB992-90009-96`, buyer Deutsche Bahn AG and a 30-day term).
- `createBlankInvoice()` returns an empty form with standard defaults (payment means `58`,
  payment term "Zahlbar innerhalb von 14 Tagen ohne Abzug.", EUR).
- Demo dates are fixed to late 2026. Changing them requires regenerating the checked-in
  assets via `npm run examples` and re-running external checks. All demo identities use
  `example` email domains and clearly fictional details; do not replace them with real
  personal data.

## 12. Known data-model constraints

- Single currency (EUR) in UI/generation/conversion.
- Normal invoices (type 380) only; credit notes and special invoice types are not generated
  as first-class documents.
- No line-level discounts/allowances; no document-level allowances/charges in the builder
  UI. Validation can warn on them but conversion blocks them.
- No multi-rate "custom" UI beyond the supported 19/7/0 options and imported line rates in
  some views. Rates are percentages represented as numbers (e.g. `19`).
- Official XSD/Schematron and PDF/A validation are external checks.
- The parser is namespace-prefix-tolerant for prefixes, but expects EN 16931-style structures
  and current profiles; radically different UBL/CII profiles may not yield useful results.
- See BUGS.md for the live list.
