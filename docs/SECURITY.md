# Security and Privacy Boundaries

> Last reviewed: **2026-12-15**. This document describes the application's current controls
> and known gaps. It is not a security certification.

## 1. Trust model

### Untrusted input

- Uploaded XML, UBL/CII invoice data, PDF files and PDF attachments
- Text entered into forms (invoice data, VAT IDs, IBANs, numbers)
- The VIES API response
- Environment-provided operator/contact/domain values (public build-time content)

### Trusted / first-party

- Application source and static assets checked into this repository
- Tool copy, FAQ, SEO and legal text written by maintainers
- Fixed API destinations (the EU VIES host) and self-hosted fonts/worker
- Generated XML/PDF output produced by the app's own builders

The browser is the main processing boundary for invoice contents. Browser-side processing
prevents server-side storage/leakage of invoice files, but it does not make untrusted files
safe by itself: parser bugs in browser dependencies can still be triggered locally. Keep
PDF/XML libraries current and treat file input as hostile.

## 2. Data flows

| Interaction | Where data goes | Persistence |
|---|---|---|
| XRechnung generator, XML viewer, XML→PDF, ZUGFeRD PDF creation | Entirely in browser memory | None; user downloads files |
| Validator (XML or ZUGFeRD PDF) | Entirely in browser (PDF.js reads embedded XML/text) | None |
| Plain PDF → XRechnung | Entirely in browser; PDF text read locally | None |
| ZUGFeRD → XRechnung | Entirely in browser | None |
| Invoice number generator | `localStorage` only | `klar-rechnung-nummernkreise-v1` per browser |
| USt-ID VIES check | Browser → same-origin `POST /api/ust-id` → `ec.europa.eu` VIES REST endpoint | No server persistence; browser response not stored |
| Page visits | No app-level analytics/tracking/cookies | Hosting access logs may exist (outside app code) |

No invoice data is sent to a server. The only deliberate user-input egress is the USt-ID
value submitted to the VIES proxy.

## 3. Environment and secret handling

- There are no environment variables. Site URL, contact email and operator data are hardcoded
  in `src/utils/site-config.ts` and are public by design.
- Never put a secret (API key, token, private key) in that file or anywhere in this repository.
  The app currently requires no server secrets.
- If a future feature needs server credentials, use non-public env variables and document the
  new data flow here and in the privacy policy.

## 4. Browser and HTTP security controls

Configured in `next.config.ts`:

- `poweredByHeader: false`
- Content-Security-Policy:
  - `default-src 'self'`
  - `script-src 'self' 'unsafe-inline' https://*.clarity.ms` (`'unsafe-eval'` additionally only when
    `NODE_ENV !== "production"`)
  - `style-src 'self' 'unsafe-inline'`
  - `img-src 'self' data: blob: https://*.clarity.ms https://c.bing.com`
  - `font-src 'self' data:`
  - `connect-src 'self' https://*.clarity.ms https://c.bing.com` (Microsoft Clarity, loaded in `src/app/layout.tsx`)
  - `worker-src 'self' blob:`
  - `frame-src 'self' blob:`
  - `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`,
    `manifest-src 'self'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` disables camera, microphone, geolocation, payment and USB
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

Important limits:

- `'unsafe-inline'` is present because Next.js injects inline bootstrap/hydration scripts and
  because some in-page styles are inline. It weakens CSP against XSS compared with a
  nonce/hash-based policy. Revisit with a nonce-based CSP when feasible.
- The CSP is **not** a replacement for output encoding. React escapes rendered text; the one
  intentional `dangerouslySetInnerHTML` use is `src/components/json-ld.tsx`, which serializes
  trusted JSON-LD and escapes `<` to `\u003c`. Do not pass user-controlled data into JSON-LD.
- `frame-src`/`worker-src` permit blob/self resources used by local PDF handling. Do not add
  arbitrary remote script, font, worker or frame origins.
- The app does not support third-party embedded widgets/analytics. Do not add them.

## 5. XML input handling

- Size limit: **8 MB** via `readFileAsText`.
- Before parsing, `checkXmlWellFormed`:
  - strips BOM/whitespace;
  - rejects empty input;
  - rejects any `<!DOCTYPE` or `<!ENTITY` declaration (case-insensitive);
  - validates well-formedness with `fast-xml-parser`.
- `XMLParser` is configured with `removeNSPrefix`, entity processing on, HTML entities off,
  no automatic value coercion. Rejecting DTDs prevents custom entity expansion/XXE-style
  abuse; standard XML entities such as `&amp;` are decoded for correct data.
- The parser reads only expected UBL/CII structures; unsupported roots fail with a German
  error. No XSLT execution, external entity loading or network access occurs.
- **Do not** switch to a parser configuration that resolves external entities or DTDs. If
  XML handling changes, add a regression test for `<!DOCTYPE`/`<!ENTITY`.

## 6. PDF input handling

- Size limit: **25 MB** via `readFileAsBytes`.
- PDF attachments are read with `@cantoo/pdf-lib`; XML found in known attachment names is
  selected. PDF text extraction uses `pdfjs-dist` with the local worker
  `/pdf.worker.min.mjs`.
- No server sees PDF bytes. PDF metadata/attachments can be malicious; treat them as untrusted
  input and keep both libraries updated.
- Plain-PDF extraction is heuristic and produces visible suggestions requiring review. It
  intentionally avoids assigning ambiguous seller/buyer VAT IDs and leaves names/addresses
  empty. Do not make automatic extraction appear more certain than review allows.
- Encrypted/scanned PDFs without usable text/attachment return errors; no OCR. Do not add an
  external OCR/LLM service without a privacy/design decision and documentation.
- PDF generation only uses local fonts/assets. Do not fetch remote fonts (CSP and privacy).
- Use the PDF magic-byte helper (`isPdfBytes`) in addition to extension checks when adding
  PDF-upload paths.

## 7. VIES proxy (`POST /api/ust-id`)

Code: `src/app/api/ust-id/route.ts`.

### Controls

- POST only; JSON body parsed in a try/catch; malformed requests → `400`.
- USt-ID format/check-digit validation before any outbound call; invalid German checksums
  are rejected locally.
- Country and number are encoded into a **fixed** EU VIES URL; no user-provided URLs, headers
  or arbitrary outbound hosts → no SSRF vector from the request body.
- In-memory rate limit: **10 requests / 60 seconds per derived IP**; returns `429` when
  exceeded. Map entries are pruned when the map grows beyond 2,000.
- Outbound call uses a 12-second timeout, `cache: "no-store"`, Accept JSON and a fixed app
  User-Agent. Response errors map to friendly German messages.
- Responses set `Cache-Control: no-store`; no datastore, queue or server log of VAT IDs is
  written by this route.
- The route is not a general proxy: it does not accept a URL or arbitrary path.

### Residual risks / limits

- The rate limit is per Node process. Serverless/multi-replica deployments do not share the
  map, so the effective limit scales with instances.
- IP derivation trusts the first `x-forwarded-for` value; in deployments where proxies do not
  sanitize that header, clients can influence partitioning. Add platform-level rate limiting
  for public production use.
- The endpoint has no CSRF token or authentication. It is a read-only lookup with no server
  side effects, but a third-party page could try to consume quota via no-cors requests. If
  this becomes a problem, add origin checks and/or platform rate limiting.
- VIES is an external service: availability, data quality and response interpretation are
  outside our control. The app states that a VIES hit is not a qualified BZSt confirmation.
- No caching means repeated checks consume the fixed rate limit and may be slower.

## 8. Downloads, clipboard and print

- Blob downloads use a temporary object URL revoked after 1.5 s; filenames pass through
  `safeFileName()`.
- Clipboard uses the async Clipboard API when secure-context available, with a temporary
  textarea fallback. No automatic clipboard access on page load.
- Print actions invoke `window.print()`; no document is sent anywhere.
- Do not add server-side download APIs for invoice files.

## 9. Dependency and supply-chain notes

- Runtime PDF/XML libraries are third-party packages; keep them patched and review release
  notes. In particular `pdfjs-dist`, `@cantoo/pdf-lib`, `@cantoo/fontkit` and
  `fast-xml-parser` process untrusted files.
- `postinstall` runs `scripts/prepare-assets.mjs`, which copies the PDF.js worker and Inter
  TTF assets into `public/`. Inspect dependency lifecycle scripts when adding packages.
- Fonts: Inter/Manrope are self-hosted open-font families; verify licenses when replacing.
- Avoid adding remote CDNs, analytics, error-reporting SDKs or sketchy scrapers: they conflict
  with the privacy model and CSP.
- No secrets or real customer data belong in sample files, screenshots or docs. Samples use
  `.example` domains and fictional identities.

## 10. Security checklist for changes

- [ ] Does the change process invoice/PDF content server-side? If yes: stop and reconsider.
- [ ] Does it add a network destination? Update CSP, privacy docs and this file.
- [ ] Does it parse a new file format? Add size/type limits, error handling, and confirm it
      runs client-side.
- [ ] Does it add HTML injection? Avoid `dangerouslySetInnerHTML` except trusted JSON-LD.
- [ ] Does it add or change rate limiting/auth for a public API?
- [ ] Does it expose secrets through `NEXT_PUBLIC_*` env vars or `src/utils/site-config.ts`?
- [ ] Are dependencies current and reviewed?
- [ ] Does legal/privacy copy still match the actual data flow?
- [ ] Is the server route bound to fixed hosts and sanitized inputs?

## 11. Known hardening items

Tracked in `FEATURES.md` / `BUGS.md`:

- replace `'unsafe-inline'` CSP with a nonce/hash approach where Next 16 permits;
- platform-level rate limiting for `/api/ust-id` in multi-instance production;
- optional origin checks for the VIES proxy;
- dependency fuzzing/security regression tests for crafted XML/PDF inputs;
- automated browser tests to prevent a11y/security header regressions.

No known authentication/authorization system exists in this app; do not add admin surfaces
without a security design. Public legal pages and env-provided operator data are intentionally
public and should not include secrets.
