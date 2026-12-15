# Architecture

> Last reviewed: **2026-12-15**. See [`INDEX.md`](INDEX.md) for the docs map.

## 1. System shape

KlarRechnung is a small, mostly static Next.js App Router application. Pages are server
components. All interactive invoice processing lives in client components and browser
libraries. There is no database, authentication, file storage, queue, analytics or
tracking service.

```text
Browser
  │
  ├─ Server-rendered page shell (German copy, SEO metadata, JSON-LD, navigation)
  │
  ├─ Client tool island ("use client")
  │    ├─ local file input (XML / PDF)
  │    ├─ parse + validate + generate in memory
  │    ├─ read/write PDFs (PDF-lib, PDF.js)
  │    └─ download/copy via blob or clipboard
  │
  └─ POST /api/ust-id  ──────────────►  EU VIES REST API
       (only user data sent to a server)      (server-side, no persistence)

Runtime: one Next.js Node server (or Vercel equivalent) for pages + API route.
Static assets: public/fonts, public/beispiele, public/pdf.worker.min.mjs, OG image.
```

**Privacy consequence:** invoice contents stay in the browser. Do not introduce a route that
uploads XML/PDF data, a logging call that includes parsed invoice data, or a third-party
analytics script. The USt-ID number is the only deliberate server-side user input.

## 2. Technology stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16.5.1 (App Router) | `cacheComponents: true`, `partialPrefetching: true`; see `next.config.ts` |
| UI runtime | React 19.3.1 | Server components for pages; client components for tools |
| Language | TypeScript 5 | Strict project setup; run `npm run typecheck` |
| Styling | Hand-written CSS | `src/app/globals.css`; no Tailwind, no UI kit |
| Icons | `lucide-react` via local `Icon` map | `src/components/icon.tsx` |
| UI font | Manrope variable via `@fontsource-variable/manrope` | Self-hosted by the package |
| PDF font | Inter TTFs | `/public/fonts/Inter-{Regular,Bold,Medium,SemiBold}.ttf`; copied by postinstall |
| PDF generation | `@cantoo/pdf-lib` + `@cantoo/fontkit` | PDF/A-3B, embedded fonts, Factur-X embedding and attachments |
| PDF attachment/text reading | `@cantoo/pdf-lib` + `pdfjs-dist` | PDF.js worker served from `/pdf.worker.min.mjs` |
| XML | `fast-xml-parser` | UBL/CII parsing; DOCTYPE/ENTITY rejected first |
| Tests | Vitest 4 | pure engine and registry tests; no DOM test environment |
| Asset scripts | Node + `tsx` + Python/Pillow (OG only) | `scripts/` |
| Font source for PDF | `@expo-google-fonts/inter` | postinstall copy step; no runtime network fetch of Google Fonts |

Next.js 16 has breaking changes. Consult `node_modules/next/dist/docs/` before using
unfamiliar APIs. Do not assume Next 13/14/15 behavior.

## 3. Repository map

```text
src/
  app/
    layout.tsx             root layout, fonts, global metadata, org/website JSON-LD
    page.tsx               home
    globals.css            design tokens + all component/page CSS
    <tool-slug>/page.tsx   30 physical tool routes
    tools/page.tsx         searchable tool directory
    impressum|datenschutz|nutzungsbedingungen/page.tsx
    api/ust-id/route.ts    VIES proxy (server)
    sitemap.ts|robots.ts|manifest.ts|icon.svg
    not-found.tsx|error.tsx
  components/
    tool-page.tsx          shared SEO hero + workspace + prose/FAQ/aside template
    tool-card.tsx          cards/grid
    tools-explorer.tsx     client search/filter for /tools
    site-header.tsx, site-footer.tsx, logo.tsx, icon.tsx, json-ld.tsx, breadcrumbs.tsx
    tools/                 30 interactive tools + shared form/preview helpers
  lib/
    tools/*.ts             content definitions (the SEO + registry source)
    tools.ts               registry API (TOOLS, getTool, related/featured)
    tool-categories.ts     category metadata
    tool-types.ts          ToolDefinition contract
    seo.ts                 metadata + schema builders
    site.ts                site identity, operator/env data, shared date
    invoice/               types, money, dates, UBL/CII, parser, validator, examples, import, extraction
    pdf/                   invoice PDF/A-3B renderer + PDF attachment/text readers
    iban.ts, ustid.ts      format/checksum helpers
    download.ts            file read/download/clipboard/format helpers
  public/
    beispiele/             generated XML/PDF samples
    fonts/                 postinstall-copied Inter TTFs
    pdf.worker.min.mjs     postinstall-copied PDF.js worker
    og-image.png, icon-192/512.png, icon-maskable-512.png, brand/logo-mark(.svg|-512.png)
  scripts/
    prepare-assets.mjs     postinstall asset copy
    generate-icons.mjs     brand mark → icon.svg, favicon.ico, apple-icon.png, manifest/logo PNGs
    generate-examples.ts   regenerate public/beispiele
    generate-og.py         regenerate public/og-image.png (Python + Pillow)
  preview/                 screenshots for README/release review
  docs/                    this documentation set
```

`AGENTS.md` and `CLAUDE.md` at the repository root are AI entry points. Do not remove the
Next-managed blocks from `AGENTS.md`.

## 4. Routing and static generation

### Tool pages

Each tool has a **physical** route, e.g. `src/app/xrechnung-generator/page.tsx`:

```tsx
import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { InvoiceGenerator } from "@/components/tools/invoice-generator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-generator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-generator",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <InvoiceGenerator mode="xrechnung" />
    </ToolPage>
  );
}
```

Why physical routes?

- Each route directly imports only its own client component (per-route code splitting).
- Every tool page is statically generated with complete SEO content.
- No dynamic `[slug]` route means no accidental missing-slug pages or server rendering
  required for metadata.
- The tool registry still supplies copy, relations, featured flags and counts.

Shared client tools appear on multiple SEO routes (intentional):

| Client component | Routes |
|---|---|
| `InvoiceGenerator` | `/xrechnung-generator` (mode xrechnung), `/rechnung-erstellen` (invoice), `/zugferd-pdf-erstellen` (zugferd), `/kleinunternehmer-rechnung-generator` (kleinunternehmer), `/db-xrechnung-generator` (db) |
| `ValidatorTool` | `/xrechnung-validator`, `/xrechnung-pruefen`, `/zugferd-validator` |
| `ViewerTool` | `/xrechnung-viewer`, `/xrechnung-lesen`, `/zugferd-viewer` |
| `ImportToXrechnungTool` | `/pdf-in-xrechnung-umwandeln` (sourceType pdf), `/zugferd-in-xrechnung-umwandeln` (sourceType zugferd) |

The two XRechnung validator routes differ in intent/content (SEO), not engine. Same for the
viewer. Keep their metadata and copy distinct.

### Other pages/routes

| Route | Rendering | Notes |
|---|---|---|
| `/` | static | landing page; featured tools from `getFeaturedTools()` |
| `/tools` | static shell + client explorer | search/category filter over all `TOOLS` |
| `/impressum`, `/datenschutz`, `/nutzungsbedingungen` | static | legal pages; operator env values |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon.svg` | metadata routes | sitemap covers every tool + static page |
| `/api/ust-id` | dynamic route handler (POST) | VIES proxy; no persistence; rate-limited |
| unknown URLs | static not-found | |

`next build` produces static pages for all page routes and a dynamic route handler for the
API. If you add a page, page-level metadata must use `pageMetadata({ title, description,
path })` (or explicit equivalent) so canonical/OpenGraph/Twitter fields are complete.

## 5. Tool content, registry and SEO

The site's content and internal linking are driven by `ToolDefinition`:

- `src/lib/tool-types.ts` — contract (slug, name, category, icon, title, description, h1,
  lead, featureList, sections, steps, faqs, related, updated, sources, featured, badge).
- `src/lib/sources.ts` — verified official source links (laws, KoSIT, FeRD, VIES, BZSt,
  Bundesbank) shared by tools, guides and `/ueber-uns`.
- `src/lib/guides.ts` — `/ratgeber/[slug]` guide articles (Article schema); each lists the
  tools it links to, and tool pages link back to the guides that reference them.
- `scripts/generate-og-images.tsx` — build-time 1200×630 social image per tool/guide → `public/og/<slug>.png`
  (`next/og`, Inter TTFs from `public/fonts`); `pageMetadata({ image })` points at it.
- `src/app/llms.txt/route.ts` — plain-text site index generated from tools and guides.
- `src/lib/tools/{xrechnung,zugferd,rechnung,compliance}.ts` — all German copy per tool.
- `src/lib/tools.ts` — flatten into `TOOLS`, detect duplicate slugs at module load, expose
  `getTool`, `getToolsByCategory`, `getRelatedTools`, `getFeaturedTools`.
- `src/lib/__tests__/tools.test.ts` — asserts 30 tools, category counts, valid relations,
  unique title/description limits and FAQ/section minimums.

Each tool page is wrapped by `ToolPage`, which renders:

1. Breadcrumb (`Start → Alle Tools → <tool>`), category label, H1, lead, trust row
2. The interactive tool (`children`) in the workspace section
3. Prose sections, step list, FAQ `<details>` list and a related-tools/asides sidebar
4. JSON-LD for `SoftwareApplication`, `FAQPage`, `BreadcrumbList`, `WebPage`

`RootLayout` adds global `Organization` and `WebSite` JSON-LD, metadata defaults, Manrope,
the header/footer and a skip link. The home page and tools directory add their own page-level
metadata; they are not `ToolPage` instances.

### Metadata rules

- `ToolDefinition.title` must not include the site suffix; the layout adds `| KlarRechnung`.
  The test asserts `title + " | KlarRechnung"` is ≤ 66 characters.
- `description` ≤ 160 characters (asserted).
- Each tool needs a unique slug, H1 and title/description.
- `pageMetadata()` builds canonical, OpenGraph (locale `de_DE`), Twitter card and the shared
  `/og-image.png`.
- The metadata base comes from `NEXT_PUBLIC_SITE_URL` and is embedded at build time. Rebuild
  after changing it.
- Sitemap and robots use the same `SITE.url`.

### Adding/removing a tool

Follow the full playbook in [`TOOLS.md`](TOOLS.md). In particular, changing the tool count
means updating `src/lib/__tests__/tools.test.ts`, any "30 Werkzeuge" user-facing copy,
README/package description and `docs/FEATURES.md`. Sitemap/Footer/Home/Tools directory pick
up the registry automatically.

## 6. Invoice engine data flow

```text
User file / form
      │
      ├─ validator-tool ──► parse.ts ──► validate.ts ──► validation report + JSON download
      │
      ├─ viewer-tool ─────► parse.ts ──► preview/fields/XML tabs ──► PDF/XML/JSON export
      │
      ├─ import-tool ─────► PDF bytes ──► pdf/read.ts (attachments, text extraction)
      │                       XML bytes ──► parse.ts ──► buildImportCandidate()
      │                       └─► InvoiceGenerator(mode target, initialData)
      │
      └─ invoice-generator ─► computeTotals() ─► ubl.ts | cii.ts
                              └─► validateInvoiceXml() in client
                              └─► generateInvoicePdf() ──► PDF/A-3B (+ XML attachment/embed)
```

Key modules:

| Module | Responsibility |
|---|---|
| `src/lib/invoice/parse.ts` | Well-formedness + security gate, namespace-tolerant UBL/CII parser, profile detection, reported totals |
| `src/lib/invoice/validate.ts` | Custom validation rules by target (`xrechnung`, `zugferd`, `auto`) |
| `src/lib/invoice/money.ts` | German/international number parsing, cent math, tax modes/categories, totals |
| `src/lib/invoice/ubl.ts` | UBL XRechnung 3.0.2 builder |
| `src/lib/invoice/cii.ts` | CII EN 16931 / ZUGFeRD builder |
| `src/lib/invoice/import.ts` | Convert parsed invoice into editable `InvoiceData` or explain blockers/direct passthrough |
| `src/lib/invoice/extract.ts` | Conservative text heuristics for plain PDFs |
| `src/lib/invoice/examples.ts` | Static demo/blank invoice factories |
| `src/lib/pdf/invoice-pdf.ts` | Manual PDF layout, PDF/A-3B conversion, Factur-X/XML embedding |
| `src/lib/pdf/read.ts` | PDF attachment selection, text extraction with PDF.js |

### File limits and error states

- XML input: 8 MB (`readFileAsText` default/call sites)
- PDF input: 25 MB (`readFileAsBytes` default/call sites)
- Unsupported/encrypted/scanned PDFs return visible errors; no silent fallback that discards
  user content.
- Conversion blockers are shown explicitly; see `buildImportCandidate()` and
  `docs/DATA-MODEL.md`.

### PDF/A-3B and attachments

- The renderer draws the invoice on A4 with embedded local Inter fonts.
- All generated files are converted to PDF/A-3B. With ZUGFeRD mode, the CII XML is embedded
  as Factur-X at EN 16931 conformance. With XRechnung mode, the UBL XML is attached as an
  `Alternative` attachment and PDF/A-3B conversion is applied.
- Plain invoice PDFs are PDF/A-3B without embedded XML.
- Fonts and the PDF.js worker are copied by `scripts/prepare-assets.mjs` on postinstall.
  They are local files; remote font/CDN URLs would violate CSP and privacy assumptions.

## 7. API route: `/api/ust-id`

- Server-only route handler in `src/app/api/ust-id/route.ts`.
- POST body `{ "vatId": "<country code + number>" }`.
- Validates format/checksum via `src/lib/ustid.ts`; rejects malformed requests with 400.
- Rate limit: 10 requests/minute per derived IP, in memory (per process).
- Calls EU VIES REST API with a 12-second timeout; returns `{ vies: { valid, name, address,
  requestDate, userError } }` or a friendly error (502/429).
- Responses are `no-store`; no server-side persistence, logging of IDs, or caching layer.
- **Operational caveat:** in serverless/multi-instance deployments the in-memory limit is
  per instance and `x-forwarded-for` is only a best-effort IP source. See SECURITY.

## 8. Styling and interaction design

- Design tokens live at the top of `src/app/globals.css` (navy, green, muted greys, surfaces,
  radii, focus, etc.). The visual direction is flat fintech: navy/white/grey with green
  accents, **no gradients or glass effects**.
- CSS is global and semantic; components use `class` names defined there. There is no
  Tailwind, CSS-in-JS, or component library. Add shared tokens/classes instead of inline
  style-like duplication where practical.
- Page shell: `site-header`, `tool-hero`, `tool-workspace` (tool grid), `tool-content`
  (prose/FAQ/sidebar), `site-footer`; the tool workspace uses a two-column layout on large
  screens and stacks on mobile.
- Accessibility expectations: single H1 per page, labelled form fields, visible focus states,
  semantic buttons/links, skip link, contrast verified with axe during initial build.
- Contrast tokens: `--green` #0b7a57 (white text 5.3:1), `--control-border` (3.2:1 for inputs
  and secondary buttons), `--focus` blue ring (white on dark sections), `--disabled-*`.
- Button states live in one CSS block after the variants: `:hover`, `:active`, `:focus-visible`,
  `:disabled` (neutral grey), `aria-busy="true"` (spinner, keeps variant colour),
  `data-state="success" | "error"`. Copy actions use `CopyButton` / `useCopyState`
  (`src/components/tools/copy-button.tsx`), which also announces the result via `role="status"`.
- Semantic colours: green = success/valid, amber = warning, red = error, blue = info/focus
  (`status-*`, `notice-*`, `badge-*`). Do not
  regress these. See TESTING for the current (manual) verification baseline.
- Mobile behavior: header nav collapses into a `<details>` mobile menu; line-item grid and
  prose stacks; long URNs use defensive wrapping. Check 390 px after UI changes.

## 9. Statics, caching and Next 16 behavior

- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, strict mode and custom
  security headers.
- Pages are statically generated. Avoid module-level or server-render `new Date()` values
  that would change output without an explicit content update. Pinned dates are intentional:
  `SITE.lastUpdated`, `SITE.copyrightYear`, `dateModified` and sitemap `lastModified`.
- Client components may use browser dates/timeouts in effects, but beware hydration
  mismatches. Example: the invoice-number generator defers `localStorage` reads and current
  year initialization to a timer in an effect and renders a stable default first.
- The PDF.js worker path must match `public/pdf.worker.min.mjs` and CSP
  `worker-src 'self' blob:`. Do not replace it with a CDN.
- `postinstall` copies the PDF worker and Inter font files. A fresh install without
  postinstall will break PDF rendering; rerun `npm install` (or `node
  scripts/prepare-assets.mjs`).

## 10. Non-goals and deliberate constraints

- No backend storage/account/history, no e-invoice inbox, no Peppol transmission.
- No server-side validation of uploaded invoices.
- No tracking/analytics/cookies for product behavior. (Hosting-level access logs are
  outside app control.)
- No automatic legal advice or tax advice; disclaimers are part of the product.
- The in-browser checks are preliminary; this is stated in the UI and docs. Official XML
  schema validation and PDF/A validation require external tools.
- Do not add support by silently discarding unsupported invoice constructs. Prefer explicit
  blocking errors and UI guidance.

## 11. Extension points

- **New tool page** → add content to `src/lib/tools/*`, create client component and physical
  route, update tests/README/tool-count copy. See TOOLS.
- **New invoice field** → extend `InvoiceData`/party/line types, totals, both XML builders,
  parser, validator, generator form, viewer fields and PDF renderer; add tests and
  regenerate samples.
- **New tax category/mode** → update types, `resolveTaxCategory`, `resolveTaxExemptionReason`,
  XML mapping, totals, validation and import blockers. Be explicit about which categories
  generators support.
- **New PDF format** → add embedding logic in `src/lib/pdf/invoice-pdf.ts` and validation of
  supported inputs in tool UI; verify PDF/A with external tools.
- **New server API** → only if essential; document data flow, add rate limiting/validation,
  update SECURITY/privacy/legal pages. Default answer is no new server processing.
