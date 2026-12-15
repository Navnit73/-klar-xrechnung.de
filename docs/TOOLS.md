# Tool Catalog and Add-a-Tool Playbook

> Last reviewed: **2026-12-15**. The authoritative list is `src/lib/tools.ts` and the
> content files under `src/lib/tools/`. This page explains how the 30 tools are wired and how
> to change them safely.

## 1. Tool catalog

Categories and route slugs are part of the public URLs. Components live in
`src/components/tools/`; each route also imports `ToolPage` and `getTool(slug)!`.

### XRechnung (8 tools, 8 routes)

| Route | Tool name (`name`) | Component / props | Notes |
|---|---|---|---|
| `/xrechnung-generator` | XRechnung Generator | `InvoiceGenerator mode="xrechnung"` | UBL XRechnung 3.0.2 form, XML + optional PDF, standard/Klein/reverse tax modes |
| `/xrechnung-validator` | XRechnung Validator | `ValidatorTool target="xrechnung" allowPdf={false}` | XML only; custom validation report + JSON export |
| `/xrechnung-viewer` | XRechnung Viewer | `ViewerTool allowPdf={false} sampleMode="xrechnung"` | Preview, fields, raw XML, PDF/XML/JSON output |
| `/xrechnung-in-pdf-umwandeln` | XRechnung in PDF umwandeln | `XmlToPdfTool` | XRechnung XML → PDF/A-3B; optional XML attachment; blocks allowances/charges |
| `/xrechnung-pruefen` | XRechnung prüfen | `ValidatorTool target="xrechnung" allowPdf={false}` | Intent-variant of the validator with separate copy/SEO |
| `/xrechnung-lesen` | XRechnung lesen | `ViewerTool allowPdf={false} sampleMode="xrechnung"` | Intent-variant of the viewer |
| `/xrechnung-beispiel` | XRechnung Beispiel | `ExampleShowcase` | Downloadable standard/Klein/reverse UBL+PDF examples; links to validator |
| `/db-xrechnung-generator` | DB XRechnung Generator | `InvoiceGenerator mode="db"` | Prefilled DB buyer + Leitweg-ID `DB992-90009-96`; independent tool, not affiliated with DB |

### ZUGFeRD and PDF (5 tools, 5 routes)

| Route | Tool name | Component / props | Notes |
|---|---|---|---|
| `/zugferd-validator` | ZUGFeRD Validator | `ValidatorTool target="zugferd" allowPdf` | Accepts CII XML and PDF with embedded XML (factur-x.xml etc.) |
| `/zugferd-viewer` | ZUGFeRD Viewer | `ViewerTool allowPdf sampleMode="zugferd"` | PDF/XML input, visual preview, fields/XML tabs, exports |
| `/zugferd-pdf-erstellen` | ZUGFeRD PDF erstellen | `InvoiceGenerator mode="zugferd"` | Creates EN 16931 CII XML and PDF/A-3B with Factur-X embed |
| `/pdf-in-xrechnung-umwandeln` | PDF in XRechnung umwandeln | `ImportToXrechnungTool sourceType="pdf"` | Embedded XML first, otherwise PDF text extraction; review + generator candidate |
| `/zugferd-in-xrechnung-umwandeln` | ZUGFeRD in XRechnung umwandeln | `ImportToXrechnungTool sourceType="zugferd"` | PDF or CII XML input; conversion blockers shown; XRechnung candidate |

### Invoice and calculators (10 tools, 10 routes)

| Route | Tool name | Component | Notes |
|---|---|---|---|
| `/mehrwertsteuer-rechner` | Mehrwertsteuer-Rechner | `VatCalculator` | Net↔gross, 19/7/0 % |
| `/netto-brutto-rechner` | Netto-Brutto-Rechner | `NettoBruttoCalculator` | Net/gross calculator incl. 19/7/0 % |
| `/kleinunternehmer-rechnung-generator` | Kleinunternehmer-Rechnung | `InvoiceGenerator mode="kleinunternehmer"` | Locked § 19 mode, XML/PDF output, Klein note |
| `/kleinunternehmer-grenze-rechner` | Kleinunternehmer-Grenze | `KleinunternehmerGrenzeCalculator` | 25.000 € previous-year / 100.000 € current-year threshold check |
| `/skonto-rechner` | Skonto-Rechner | `SkontoCalculator` | Discount, payment amount, annualised skonto return |
| `/mahngebuehren-rechner` | Mahngebühren-Rechner | `MahngebuehrenCalculator` | Base rate, default interest, €40 flat fee, consumer/business switch |
| `/stundensatz-rechner` | Stundensatz-Rechner | `StundensatzCalculator` | Hourly rate from target income, monthly costs and billable hours; VAT toggle |
| `/rechnungsfristen-rechner` | Rechnungsfristen-Rechner | `RechnungsfristenCalculator` | 6-month invoice deadline, 30-day default, due dates |
| `/rechnungsnummer-generator` | Rechnungsnummer Generator | `RechnungsnummerGenerator` | Per-browser number circles in localStorage |
| `/rechnung-erstellen` | Rechnung online erstellen | `InvoiceGenerator mode="invoice"` | General form; outputs PDF, XRechnung XML, ZUGFeRD PDF |

### Compliance (7 tools, 7 routes)

| Route | Tool name | Component | Notes |
|---|---|---|---|
| `/ust-id-validator` | USt-ID Validator | `UstIdChecker` | Format/checksum + optional VIES via `/api/ust-id` |
| `/reverse-charge-checker` | Reverse-Charge-Checker | `ReverseChargeChecker` | Common B2B/EU/domestic scenarios; not a legal determination |
| `/e-rechnung-pflicht-check` | E-Rechnung Pflicht Check | `EinvoiceObligationChecker` | B2B/B2G/B2C roles and 2027/2028 thresholds |
| `/e-rechnung-formatberater` | E-Rechnung Formatberater | `FormatAdvisor` | XRechnung/ZUGFeRD/Peppol/PDF recommendation by context |
| `/rechnungspruefer` | Rechnungsprüfer | `InvoiceChecker` | § 14 UStG checklist + arithmetic; user-confirmed special cases |
| `/iban-pruefen` | IBAN prüfen | `IbanChecker` | IBAN MOD97 validation |
| `/gobd-aufbewahrungsrechner` | GoBD-Aufbewahrungsrechner | `GobdCalculator` | Retention class and earliest deletion date |

The three category counts (8/5/10/7) and total (30) are asserted in
`src/lib/__tests__/tools.test.ts`.

## 2. Content model per tool

Each object in `src/lib/tools/*.ts` follows `ToolDefinition` and is used for both UI and SEO:

```ts
{
  slug: "xrechnung-generator",        // route path, unique
  name: "XRechnung Generator",        // breadcrumb/sidebar/related label
  category: "xrechnung",              // xrechnung | zugferd | rechnung | compliance
  icon: "FileCode2",                  // IconName from components/icon.tsx
  title: "XRechnung Generator – kostenlos XML erstellen", // no site suffix; layout adds "| KlarRechnung"
  description: "XRechnung 3.0.2 als UBL-XML …",           // ≤ 160 chars
  h1: "XRechnung Generator – Rechnung als XML erstellen",
  lead: "Erstellen Sie …",
  featureList: ["…"],                 // SoftwareApplication schema + optional display
  sections: [{ title: "…", paragraphs: ["…"], bullets: ["…"] }],
  steps: ["…", "…", "…"],             // rendered as numbered steps
  faqs: [{ question: "…", answer: "…" }], // ≥ 3, FAQPage schema
  related: ["xrechnung-validator", "…"],  // must exist; sidebar links
  updated: "2026-12-15",              // ISO review date → "Stand", WebPage dateModified, sitemap lastmod
  sources: [SOURCES.ustg14],          // ≥ 1 official link from src/lib/sources.ts; "Quellen" card + schema citation
  featured: true,                     // home page featured list (optional)
  badge: "Beliebt",                   // card badge (optional)
}
```

Content quality rules:

- **Unique intent** per page; the validator/viewer/read/pruefen pages need distinct copy and
  metadata, even where they share an engine.
- **German UI copy** with `Sie` form and correct German orthography; legal precision over
  marketing claims.
- **No unsupported promises**: no "amtlich", "zertifiziert", "rechtsverbindlich" for the
  built-in validator. Use "Vorprüfung" and link to the limits.
- **FAQs**: 3+ questions; FAQPage structured data is emitted automatically.
- **Related links**: 2+ valid slugs; tests assert they exist, but choose genuinely relevant
  tools to keep internal linking useful.
- **Titles/descriptions**: unique, within the test limits, natural language; don't stuff
  keywords.
- **Trust row** is automatic (`Kostenlos`, `Ohne Anmeldung`, `Datensparsam`, `Stand
  Dezember 2026`).
- Legal/technical dates in copy must respect the refresh protocol in `AGENTS.md`/OPERATIONS.

## 3. Add a new tool

### 3.1 Add content

Append a `ToolDefinition` to the appropriate category file:

- `src/lib/tools/xrechnung.ts` — XRechnung/UBL category
- `src/lib/tools/zugferd.ts` — ZUGFeRD/CII/PDF category
- `src/lib/tools/rechnung.ts` — invoice/calculator category
- `src/lib/tools/compliance.ts` — compliance/privacy/USt category

No central registry edit is needed; `src/lib/tools.ts` spreads all four arrays and performs
duplicate-slug detection at module load.

### 3.2 Add the icon if necessary

Use an existing icon name if suitable. Otherwise extend the map in
`src/components/icon.tsx` and its type. Prefer already-used Lucide icons to avoid bundle
growth. The icon appears in cards/category headers and must be importable without weakening
client boundaries.

### 3.3 Add/choose the client tool

- Unique workflow: create `src/components/tools/<name>.tsx` with `"use client"` only when
  browser APIs/hooks are needed.
- Reuse existing engines/helpers: `InvoiceGenerator`, `ValidatorTool`, `ViewerTool`,
  `ImportToXrechnungTool`, `TextField`, `FileDropzone`, `money.ts`, `download.ts`, etc.
- Use the existing CSS classes; avoid inline styles and never introduce gradients.
- Every action must work: no toast-only/dummy buttons. Errors must be visible and German.
- Respect file limits (8 MB XML, 25 MB PDF) and client-side privacy.

### 3.4 Create the physical route

Add `src/app/<new-slug>/page.tsx`:

```tsx
import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { MyNewTool } from "@/components/tools/my-new-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("new-slug")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/new-slug",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <MyNewTool />
    </ToolPage>
  );
}
```

Use the direct import, not a dynamic lookup/route. The `!` is the project convention because
the registry tests guarantee all content entries are present.

### 3.5 Update counts and cross-site copy

- `src/lib/__tests__/tools.test.ts`: update total and category counts.
- Search for hardcoded totals: `30 Werkzeuge`, `30 Tools`, `30 kostenlose`, `30 von 30`, home
  hero, README, package description, tool directory/trust rows, docs/FEATURES. Some UI counts
  derive from `TOOLS.length`, but text is hardcoded in several places.
- Category pages/sections: `/tools` and home category register use the registry and category
  metadata; confirm the count/labels still render correctly.
- Update `docs/TOOLS.md`, `docs/FEATURES.md` (new feature ID/status), and `docs/ARCHITECTURE.md`
  if the route/component patterns change.
- Sitemap, footer, tools directory and related-tool links pick up the registry automatically.
- Home featured list is manual in `HOME_FEATURED_SLUGS` in `src/lib/tools.ts`; add there if
  featured.

### 3.6 Verify

```bash
npm run check
npm run build
```

Then open in a browser and test at 1440 px and 390 px. For invoice/XML/PDF changes, test
downloads and follow TESTING.md. Check the generated page's title/canonical/JSON-LD in the
built HTML if SEO was touched.

## 4. Change an existing tool

- **Copy/SEO only:** edit `src/lib/tools/<category>.ts`; run tests (title/description/full
  relation checks) and verify the route/page visually.
- **New input/output UI:** update the relevant component and all route instances that share
  it (e.g. `InvoiceGenerator` modes, validator targets, viewer modes).
- **New engine behavior:** update engine modules and tests first; then UI; then regenerate
  samples if generation changed; finally update docs/BUGS/FEATURES.
- **Removing a tool:** remove the content entry and route directory, update counts/tests/copy,
  and ensure no related links reference it. Remove its section from docs.

## 5. Shared engines and where to change them

| Change | Files |
|---|---|
| Invoice totals/tax modes/notes | `src/lib/invoice/money.ts`, `types.ts` |
| UBL XRechnung output | `src/lib/invoice/ubl.ts` |
| CII ZUGFeRD output | `src/lib/invoice/cii.ts` |
| XML parsing/profile detection/security | `src/lib/invoice/parse.ts` |
| Validation rules/codes | `src/lib/invoice/validate.ts` |
| Import blockers/candidate conversion | `src/lib/invoice/import.ts`, `import-utils.ts` |
| PDF invoice rendering/PDF-A/embedding | `src/lib/pdf/invoice-pdf.ts` |
| PDF attachment/text reading | `src/lib/pdf/read.ts` |
| Plain-PDF field heuristics | `src/lib/invoice/extract.ts` |
| File download/read helpers | `src/lib/download.ts` |
| VIES/USt-ID checks | `src/app/api/ust-id/route.ts`, `src/lib/ustid.ts` |
| IBAN check | `src/lib/iban.ts` |
| SEO/schema | `src/lib/seo.ts`, `src/lib/site.ts`, page files |

For an overview of how engines connect, see `ARCHITECTURE.md`; field-level semantics are in
`DATA-MODEL.md`.

## 6. Tool-level status references

The detailed status/open follow-ups for each tool family are tracked in `FEATURES.md`; known
bugs/limitations (e.g. PDF import heuristic limits, unsupported credit notes, validator scope)
are in `BUGS.md`. Use those IDs in commits/PRs and update the tracker when a limitation is
resolved.
