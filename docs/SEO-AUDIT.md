# SEO Audit — KlarRechnung (pre-launch)

Date: 2026-12-15. Method: static analysis of the source plus the prerendered HTML from
`npm run build` (41 routes, all static). Not live: no crawl of a deployed domain, no
Search Console/CrUX data, and no Lighthouse run (a lab performance score is still open).

**Estimated SEO health: 81/100**

| Category (weight) | Score | Summary |
|---|---|---|
| Technical (22%) | 88 | Static HTML, canonical on every page, sitemap and robots correct, strong security headers |
| Content (23%) | 70 | Unique 600–1,100 words per tool, but trust signals (E-E-A-T) are weak |
| On-page (20%) | 90 | Unique titles and descriptions, one H1 per page, every tool reachable in one click |
| Schema (10%) | 80 | Rich, valid JSON-LD; some types earn no rich results |
| Performance (10%) | 75* | Static and self-hosted font; 180–245 KB gzipped JS per page (*not measured) |
| AI search readiness (10%) | 75 | Server-rendered text and FAQs; no llms.txt, few cited sources |
| Images (5%) | 90 | No `<img>` without alt text; one shared OG image for all pages |

## What already works

- All 30 tool pages are prerendered static HTML (`○` in the build); the content is crawlable without JS.
- Every indexable page has a self-referencing canonical URL, exactly one H1, a unique `<title>`
  (47–61 characters) and a unique meta description (123–154 characters).
- `/sitemap.xml` lists every page; `/robots.txt` allows everything except `/api/` and points to the sitemap.
- 404 page is `noindex`. HSTS, CSP, nosniff and Referrer-Policy are set; `X-Powered-By` is off.
- Tool pages carry SoftwareApplication, FAQPage, BreadcrumbList and WebPage JSON-LD; `/tools` carries CollectionPage/ItemList.
- Pages that look alike are not duplicates. 3-word phrase overlap: `xrechnung-validator`/`xrechnung-pruefen` 18%,
  `xrechnung-viewer`/`xrechnung-lesen` 17%, `xrechnung-generator`/`rechnung-erstellen` 36%. Keyword cannibalization is low risk.

## Findings

### Critical (blocks launch)

1. **Impressum shows placeholders.** The built `/impressum` page contains `[Vor- und Nachname bzw. Firma ergänzen]`,
   `[Straße und Hausnummer ergänzen]`, `[PLZ]` and `[Ort]`. German law (§ 5 DDG) requires a valid
   Impressum, and for tax and invoice content (YMYL) it is the main trust signal for the operator.
   Fix: done — operator data is hardcoded in `src/utils/site-config.ts`.
2. **Canonicals, sitemap and OG URLs fall back to `https://www.klar-rechnung.de`.** That domain is the
   fallback in `src/lib/site.ts` (now `SITE_URL` in `src/utils/site-config.ts`). If the site launches on any other host,
   every canonical URL points to a foreign domain and the pages will not be indexed.
   Fix: set `SITE_URL` in `src/utils/site-config.ts` to the real host, and redirect the non-`www` host (or the reverse) with a 301.

### High

3. **Weak E-E-A-T for tax/legal content.** There is no "Über uns" page, no named author or reviewer,
   and only 4 outbound links to official sources across 30 tools (BMF, Bundesbank, XEinkauf).
   Fix: add an "Über uns / Redaktion" page. Link the legal basis for each claim, e.g. § 14 UStG and § 19 UStG
   on gesetze-im-internet.de, the BMF letters and KoSIT. Show "geprüft von …" if a tax advisor reviews the content.
4. **No informational content to rank for research queries.** Searches such as "E-Rechnung Pflicht 2027"
   and "Unterschied XRechnung ZUGFeRD" bring in far more traffic than the tool searches, but the site has only tool pages.
   Fix: add a small guide section (`/ratgeber/...`), 5–10 pages that link to the matching tools.

### Medium

5. **Hard-coded freshness dates.** The sitemap `lastModified` (`2026-12-15`) and the WebPage `dateModified`
   are the same constant on every page. Google ignores `lastmod` values that are not believable.
   Fix: store a `updated` date per tool in its definition and use it in both places.
6. **Titles at the edge of truncation.** `db-xrechnung-generator`, `mahngebuehren-rechner` and
   `reverse-charge-checker` are 61 characters including " | KlarRechnung"; Google may cut them. Shorten them by 5–10 characters.
7. **One shared OG image for all pages.** Social and Discover previews look identical.
   Fix: generate one per tool with `opengraph-image.tsx` (Next.js built-in).
8. **JS weight.** Even the homepage, which is mostly links, loads 182 KB of gzipped JS (mostly the
   React/Next.js runtime); tool pages load 191–244 KB. This is acceptable, but run Lighthouse/PageSpeed
   on the deployed site to confirm mobile LCP and INP.

### Low / Info

9. FAQPage rich results are shown only for government and health sites since 2023, so they will not appear
   here. Keep the markup, because it still helps AI answer engines.
10. SoftwareApplication only gets a rich result when it has `aggregateRating`/`review`. Do not invent ratings.
11. Organization schema: the `logo` is an SVG (a 112×112+ PNG is safer) and there is no `sameAs`.
    Add `sameAs` once social or LinkedIn profiles exist.
12. `host` in robots.txt is a Yandex-only directive; it is harmless.
13. No `/llms.txt`. It is optional and Google ignores it; it is cheap to add.

## Action plan

| When | Do |
|---|---|
| Before launch | attach the apex domain to the Worker (see #2); submit sitemap in Google Search Console and Bing Webmaster Tools |
| Week 1–2 | #3 Über-uns page + official source links, #6 shorten titles |
| Month 1 | #4 guide section, #5 per-tool dates, #7 per-tool OG images |
| After launch | #8 PageSpeed/CrUX check, then monitor Search Console coverage and queries |

## Status (2026-12-15)

| # | Status |
|---|---|
| 1 | Done — operator data in `src/utils/site-config.ts` |
| 2 | Fixed — `src/proxy.ts` 301-redirects `http://` and the apex host to `SITE_URL`; both hosts must be attached to the Worker |
| 3 | Fixed — `/ueber-uns`; every tool and guide shows "Quellen & Rechtsgrundlagen" from `src/lib/sources.ts` (URLs checked to load); `citation` in JSON-LD. No named author yet: add one when a reviewer exists |
| 4 | Fixed — `/ratgeber` with 6 guides (Article schema), linked from the footer, `/ueber-uns` and the matching tool pages |
| 5 | Fixed — `updated` per tool/guide drives "Stand", `dateModified` and sitemap `lastmod` |
| 6 | Fixed — the three titles are now 53–55 characters including the suffix |
| 7 | Fixed — prerendered `/og/[slug]` image per tool and guide |
| 8–10 | No change needed (see findings) |
| 13 | Fixed — `/llms.txt` |
| 11, 12 | Open (low) |

Also corrected while writing the guides: the tool copy said Kleinunternehmer must issue
e-invoices from 2027/2028. Under § 34a UStDV (JStG 2024) they are exempt from issuing and only
need to be able to receive them. Fixed in the `e-rechnung-pflicht-check` FAQ and in the
`kleinunternehmer-rechnung-generator` section and FAQ.
