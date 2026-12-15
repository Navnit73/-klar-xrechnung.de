# Operations, Environment and Content Maintenance

> Last reviewed: **2026-12-15**. For security details see [`SECURITY.md`](SECURITY.md); for
> test commands see [`TESTING.md`](TESTING.md).

## 1. Local setup and commands

Requirements: Node.js ≥ 20.9 (developed on Node 24) and npm. The repository folder may contain
spaces ("german invoice") — quote paths in shell commands.

```bash
npm install          # runs postinstall → copies PDF.js worker + Inter fonts to public/
npm run dev          # development server, default http://localhost:3000
npm run check        # ESLint + TypeScript + Vitest
npm run build        # production build
npm run start        # production server (default port 3000; set PORT to override)
npm test             # Vitest
npm run examples     # regenerate public/beispiele XML/PDF samples
npm run generate:og  # regenerate public/og-image.png (Python 3 + Pillow)
```

No database, migrations, external cache or background worker is required. At runtime the
only outbound dependency is the VIES API for `/api/ust-id`; all other tool processing is
client-side.

If `postinstall` is skipped, PDF rendering can fail or PDF.js features won't load because
`public/fonts/Inter-*.ttf` and `public/pdf.worker.min.mjs` are missing. Run
`node scripts/prepare-assets.mjs` manually in that case.

## 2. Environment variables

Create `.env.local` from `.env.example`. All variables are public build-time values:

| Variable | Purpose | Default in code |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | canonical origin for canonical links, sitemap, robots, JSON-LD, OpenGraph | `https://www.klar-rechnung.de` (demo/placeholder) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | contact email in legal pages/Organization schema | `kontakt@klar-rechnung.de` (demo) |
| `NEXT_PUBLIC_OPERATOR_NAME` | Impressum operator name | bracketed placeholder |
| `NEXT_PUBLIC_OPERATOR_STREET` | Impressum street | bracketed placeholder |
| `NEXT_PUBLIC_OPERATOR_POSTAL_CODE` | Impressum postal code | `[PLZ]` |
| `NEXT_PUBLIC_OPERATOR_CITY` | Impressum city | `[Ort]` |
| `NEXT_PUBLIC_OPERATOR_COUNTRY` | Impressum country | `Deutschland` |
| `NEXT_PUBLIC_OPERATOR_PHONE` | Impressum phone | empty |
| `NEXT_PUBLIC_OPERATOR_VAT_ID` | Impressum VAT ID if applicable | empty |

- Values are inlined at **build time**. Rebuild and redeploy after changing any of them.
- Do not use `NEXT_PUBLIC_*` for secrets. None are needed by the current application.
- The legal pages read these values from `src/lib/site.ts`. The operator block still contains
  bracket placeholders until real values are configured.
- Domain/email defaults are demo placeholders. Confirm ownership/trademark and set them before
  publishing.

## 3. Launch checklist (required before public launch)

### Owner input required

- [ ] Real operator name/address/phone (and VAT ID if applicable) in `.env.local`; review
      Impressum.
- [ ] Real contact email + domain (and brand/name confirmation) in `.env.local`.
- [ ] Legal review of Impressum, Datenschutz and Nutzungsbedingungen against the actual
      deployment (hosting, logs, VIES, any future analytics).
- [ ] Confirm data-protection references (hosting provider, VIES use, localStorage) and that
      the privacy text matches actual behavior.
- [ ] Confirm no unintended real personal data appears in samples/previews.

### Engineering

- [ ] `npm ci` succeeds and postinstall copied assets.
- [ ] `npm run check` and `npm run build` pass.
- [ ] Run representative browser flows (see TESTING) against the production build.
- [ ] Confirm `/sitemap.xml` uses the production origin and has 43 page URLs.
- [ ] Confirm `/robots.txt` points to the production sitemap and disallows `/api/`.
- [ ] Confirm canonical URLs and `<title>` on representative pages.
- [ ] Test `/api/ust-id` with a valid/invalid USt-ID and with VIES unavailable; ensure
      cross-border lookups work.
- [ ] Public files (fonts, PDF.js worker, sample XML/PDF, OG image) are served with correct
      types and no directory listing.
- [ ] Security headers present (CSP, HSTS, X-Frame-Options, etc.).
- [ ] Hosting rate limiting / egress policy for `/api/ust-id` decided; in-memory limits are
      per instance.
- [ ] Remove or replace demo domain/email/legal placeholders; do not launch with them.
- [ ] Plan for external validator config updates (XRechnung/ZUGFeRD) and content reviews.

## 4. Deployment

### Supported shape

- A Node.js hosting platform that supports Next.js 16 (Vercel recommended). The site is not a
  pure static export because `/api/ust-id` is a dynamic route handler and headers are set in
  `next.config.ts`.
- Build command: `npm run build`; start command: `npm run start`. Ensure the platform runs
  postinstall (default with npm install) so assets exist.
- Set all `NEXT_PUBLIC_*` variables in the hosting provider **before** building. They are
  compile-time values.
- Allow outbound HTTPS from the Node runtime to `ec.europa.eu` (VIES). If the network is
  blocked, format checks still work but VIES returns an error message.
- Node ≥ 20.9. No database migration or persistent disk is needed.

### Cloudflare Workers (free plan) via vinext

The repo is also set up for [vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
(beta), which builds the same `src/app` with Vite into a Cloudflare Worker. `next dev` /
`next build` keep working unchanged.

- Config: `vite.config.ts` (vinext + static-assets cache adapter, prerender all routes) and
  `cloudflare.config.ts` (Worker name `klar-rechnung`). Vitest uses its own empty
  `vitest.config.ts` so it does not load the Worker plugins.
- All pages are prerendered at build time and served as static assets, so they use no
  Worker CPU (the free plan allows 10 ms CPU per request). Only `/api/ust-id` and
  `/llms.txt` run in the Worker. Worker bundle ≈ 1.1 MB gzipped (free limit 3 MB).
- Social preview images are generated by `npm run og` into `public/og/<slug>.png`
  (gitignored). `prebuild`, `prebuild:vinext` and `deploy:vinext` run it automatically.
- Put the `NEXT_PUBLIC_*` values in `.env.local` (or the shell) before deploying; they are
  inlined at build time.
- Commands: `npm run dev:vinext`, `npm run build:vinext`, `npm run start:vinext` (local
  workerd preview), `npm run deploy:vinext` (needs `npx wrangler login` once). Deploys to
  `klar-rechnung.<subdomain>.workers.dev`; attach a custom domain in the Cloudflare dashboard.
- Both `next build` and `vite build` write `.next/types/`. If `npm run typecheck` fails on
  `.next/types/validator.ts` after switching builds, delete `.next/types` and rerun.
- The `/api/ust-id` rate limit is per Worker isolate (best effort). It keys on
  `CF-Connecting-IP`. Add a Cloudflare rate-limiting rule if abuse becomes an issue.

### HSTS/preload caution

The current config sends:
`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.
Use this only when the production domain and all subdomains are HTTPS-only. If you deploy to
a domain with HTTP subdomains or a staging subdomain on HTTP, adjust this header before
submitting to HSTS preload.

### Post-deploy smoke checks

1. `GET /` and several tool pages return 200 and render German content.
2. `/xrechnung-validator` loads a sample successfully; `/zugferd-validator` extracts the PDF
   XML.
3. `/xrechnung-generator` downloads XML/PDF; the XML validates against expected target
   checks.
4. `/api/ust-id` returns VIES result/expected error and does not cache.
5. `/sitemap.xml`, `/robots.txt`, `/og-image.png`, `/og/<slug>.png`, font files and `/pdf.worker.min.mjs` exist.
6. Check browser console/CSP on desktop and mobile.
7. Re-run external KoSIT/veraPDF/Mustang checks if the deployment included XML/PDF/engine
   changes; see TESTING.

Rollback is a redeploy of the previous build; there is no database state to restore. Because
there is no user content persistence, no data backup is required beyond the repository,
package lock and generated assets.

## 5. Legal content baseline

The site's content is dated **Dezember 2026** (`SITE.lastUpdated`). Treat the following as a
maintenance baseline, not as legal advice. Re-check primary sources before changing any of
these claims. The product UI deliberately repeats that tools are not tax/legal advice.

Current content assumptions (as of 2026-12-15):

- **B2B receiving:** businesses must be able to receive e-invoices since 1 January 2025.
- **B2B issuing transition:** 2025 and 2026 allow paper/PDF under the transition rules; from
  1 January 2027 businesses with prior-year total turnover above €800,000 must issue
  e-invoices; the remaining businesses transition through 2027; from 1 January 2028 the
  broader B2B e-invoice issuing obligation applies under the current plan.
- **B2G:** XRechnung is the relevant standard; B2C is not covered by the e-invoice mandate.
- **XRechnung:** 3.0.2 is current; 3.0 stays valid at least through 31 July 2027; XRechnung
  4.0 was announced for spring 2027. The generator targets UBL XRechnung 3.0.2.
- **ZUGFeRD/Factur-X:** Factur-X 1.10 / ZUGFeRD 2.6 were published on 8 December 2026, with
  application intended for 4 January 2027. The product targets the EN 16931 profile; profile
  and version requirements of the recipient still need checking.
- **Kleinunternehmer (§ 19 UStG):** thresholds of €25,000 previous-year total turnover and
  €100,000 current-year total turnover apply from 2025; the content treats them as continuing
  for 2026 unless law changes.
- **VAT rates:** 19 %, 7 % and 0 % are the supported standard/reduced/zero options in the UI.
- **Basiszinssatz:** 1.52 % since 1 July 2026; the calculator allows manual adjustment.
- **Retention (BEG IV):** 8 years for Buchungsbelege, 10 years for books/records, 6 years for
  commercial letters; transition for periods not expired by 31 December 2024.
- **Invoice deadline:** the calculator models the 6-month issuance rule and a 30-day payment
  default; consumer/business differences are explained in the tool copy.

Primary sources used by the project:

- KoSIT XRechnung versions and bundles: <https://xeinkauf.de/xrechnung/versionen-und-bundles/>
- BMF Umsatzsteuer portal: <https://www.bundesfinanzministerium.de/Web/DE/Themen/Steuern/Steuerarten/Umsatzsteuer/Umsatzsteuer.html>
- BMF monthly report on 2025 tax changes (reference for the transition/threshold context): <https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2025/01/Inhalte/Kapitel-2-Fokus/die-wichtigsten-steuerlichen-aenderungen-2025.html>
- Factur-X / FNFE: <https://fnfe-mpe.org/factur-x/factur-x_en/>
- Bundesbank basis rate: <https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820>
- EU VIES REST endpoint (via the server route): <https://ec.europa.eu/taxation_customs/vies/>

When a release, threshold or rate changes:

1. Verify against the primary source(s) and record the date.
2. Update affected `src/lib/tools/*.ts` copy, FAQs and examples.
3. Bump `updated` on every changed tool (`src/lib/tools/*.ts`) and guide (`src/lib/guides.ts`);
   that drives "Stand", `dateModified` and sitemap `lastmod`. Update `SITE.lastUpdated`/`copyrightYear`, the static-page date in `src/app/sitemap.ts`, the home
   freshness badge and any sample dates.
4. Regenerate samples (`npm run examples`), rerun `npm run check`/`npm run build`, and re-check
   external validators where XML/PDF output changed.
5. Update this section, BUGS/FEATURES and doc stamps.

If a legal question is uncertain, keep the tool conservative, show a clear warning and do
not invent a statutory position.

## 6. Maintenance schedule

- **Dependencies:** review regularly, especially Next, PDF/Xml libraries and fonts; re-run
  `npm audit`, `npm run check`, `npm run build`; browser-test PDF flows after updates.
- **Next.js upgrades:** consult `node_modules/next/dist/docs/` and the Next agent blocks;
  watch for `cacheComponents`/`partialPrefetching` behavior changes and AGENTS.md updates.
- **Legal/technical content:** review at least before 1 January 2027, spring 2027 (XRechnung
  4.0 window), 31 July 2027 (current XRechnung validity) and before 1 January 2028, or when
  BMF/KoSIT/FNFE publish changes. The site says "Stand Dezember 2026".
- **Validator configurations:** when a new XRechnung/ZUGFeRD release is relevant, update the
  external validation runbook/config and reassess generated profile IDs and validation rules.
  Do not silently label old-version output as current.
- **Samples:** regenerate after engine/data-format changes; review dates, amounts, seller IDs
  and legal notes before committing.
- **Docs:** update `AGENTS.md`, the relevant doc, `BUGS.md`, `FEATURES.md` and status dates
  with each behavior change.
- **Icons/branding:** edit the mark in `scripts/generate-icons.mjs`, run `npm run generate:icons`
  then `npm run generate:og` (the OG image embeds the mark); ensure
  `public/og-image.png` is 1200×630 and links from metadata still resolve.

## 7. Monitoring and incident response

- There is intentionally no app-level analytics/error reporting. Use hosting-level uptime
  checks and server logs within the privacy rules documented for the deployment.
- Watch for `POST /api/ust-id` 5xx/429 spikes; VIES is an external dependency and may be
  rate-limited or unavailable.
- If VIES is down, the UI should show the friendly format/lookup error; do not bypass format
  checks. If an outage is prolonged, consider temporarily disabling the lookup button with an
  explanation rather than changing the route to an unverified source.
- If a legal/regulatory change is identified, remove/qualify affected claims quickly and log
  the change in content dates; do not leave stale "current" dates.
- For security incidents (e.g. compromised dependency or malicious content injection), take
  the site offline or roll back, review the affected data flow, and rotate any secrets (none
  currently exist). Follow the trust-boundary notes in SECURITY.

## 8. Known operational gaps

- No CI or automated deploy pipeline in the repository yet.
- No automated external validator job.
- No platform-level rate limiting configured for the VIES proxy; in-memory limit only.
- Legal/operator data is not supplied in this checkout.
- Site content freshness is manually pinned; there is no CMS or automatic legal feed.
- No server-side error monitoring/alerting for VIES or build failures.

These are tracked in [`BUGS.md`](BUGS.md) and [`FEATURES.md`](FEATURES.md). The launch blockers
must be addressed by the site owner before public release.
