# Feature Tracker

> Last reviewed: **2026-12-15** · Release baseline: **0.1.0** · Product: KlarRechnung.
> This is the product/feature tracker. Defects and limitations have separate IDs in
> [`BUGS.md`](BUGS.md); route/component mapping is in [`TOOLS.md`](TOOLS.md).

## Status legend

| Status | Meaning |
|---|---|
| **Done** | Implemented, tested, and present in the product (disclosed limitations may still apply) |
| **In progress** | Actively being implemented; not ready to announce |
| **Planned** | Agreed next work with enough definition to schedule |
| **Later** | Valuable but not scheduled; needs more thought/priority |
| **Parked** | Deliberately not doing now; may violate current product constraints |
| **Blocked** | Cannot proceed without an owner/external decision |

## 1. Tool features (30 tools — all shipped in 0.1.0)

Routes and implementation mapping are in TOOLS.md. "Done" means the advertised page flow is
implemented; known limits are linked in the notes.

| ID | Feature / tool | Status | Notes / open limits |
|---|---|---|---|
| FT-001 | XRechnung Generator (UBL 3.0.2) | Done | Form modes standard/Klein/reverse; XML+PDF; demo data; LIM-06/08 |
| FT-002 | XRechnung Validator | Done | Custom subset; not official KoSIT — LIM-01 |
| FT-003 | XRechnung Viewer | Done | Preview/fields/XML, exports; XML-only route |
| FT-004 | XRechnung XML → PDF/A-3B | Done | Optional XML attachment; blocks charges/allowances — LIM-03 |
| FT-005 | XRechnung prüfen (SEO variant) | Done | Same engine as validator, distinct route/copy |
| FT-006 | XRechnung lesen (SEO variant) | Done | Same engine as viewer, distinct route/copy |
| FT-007 | XRechnung examples | Done | Standard/Klein/reverse XML + PDF assets |
| FT-008 | DB XRechnung Generator | Done | Leitweg-ID prefilled; independent, not affiliated with DB |
| FT-009 | ZUGFeRD Validator | Done | PDF/XML, extracts embedded XML — LIM-01 |
| FT-010 | ZUGFeRD Viewer | Done | PDF/XML, preview/fields/XML; no original visual PDF rendering |
| FT-011 | ZUGFeRD PDF Creator | Done | EN 16931 CII embedded (Factur-X); PDF/A-3B |
| FT-012 | Plain PDF → XRechnung | Done (with limitations) | Heuristic text extraction/prefill; no OCR/names/addresses — LIM-04 |
| FT-013 | ZUGFeRD → XRechnung converter | Done (with limitations) | Blocks unsupported constructs — LIM-02/03/05 |
| FT-014 | Mehrwertsteuer-Rechner | Done | 19/7/0 net↔gross |
| FT-015 | Netto-Brutto-Rechner | Done | Net/gross line calculator |
| FT-016 | Kleinunternehmer invoice generator | Done | Locked § 19 mode; XML/PDF; client-side |
| FT-017 | Kleinunternehmer threshold checker | Done | 25k/100k thresholds; content date pinned |
| FT-018 | Skonto-Rechner | Done | Effective annual return with 360-day convention |
| FT-019 | Mahngebühren-Rechner | Done | Base rate/40 € flat fee/consumer switch |
| FT-020 | Stundensatz-Rechner | Done | Target income, costs, billable hours |
| FT-021 | Rechnungsfristen-Rechner | Done | 6-month issuing rule + payment due logic |
| FT-022 | Rechnungsnummer Generator | Done | localStorage per-browser counter — LIM-11 |
| FT-023 | Rechnung online erstellen | Done | PDF/XRechnung/ZUGFeRD outputs; EUR only |
| FT-024 | USt-ID Validator + VIES | Done | Format/checksum + optional live VIES — LIM-10 |
| FT-025 | Reverse-Charge-Checker | Done | Common scenarios only — LIM-07 |
| FT-026 | E-Rechnung Pflicht Check | Done | Static decision aid based on Dec 2026 baseline — LIM-08 |
| FT-027 | E-Rechnung Formatberater | Done | Recommends formats incl. Peppol; no Peppol export — LIM-09 |
| FT-028 | Rechnungsprüfer (§ 14 UStG) | Done | User-confirmed checklist + arithmetic — LIM-13 |
| FT-029 | IBAN-Prüfung | Done | MOD97 check in browser |
| FT-030 | GoBD-Aufbewahrungsrechner | Done | Retention classes, earliest deletion date — LIM-14 |

## 2. Platform and quality capabilities

| ID | Capability | Status | Evidence / notes |
|---|---|---|---|
| PF-01 | German native UX, premium flat design | Done | 30 tool pages; custom CSS tokens; no gradients/Tailwind |
| PF-02 | SEO metadata, canonicals, OG/Twitter, schema | Done | `pageMetadata` + JSON-LD schemas; 43 canonical page URLs; per-page OG images pre-generated to `/og/<slug>.png` |
| PF-03 | Sitemap, robots, manifest, OG image | Done | sitemap 43 URLs with per-page `lastmod`; robots disallows `/api/`; `/llms.txt` |
| PF-04 | Browser-side invoice/PDF processing | Done | No invoice upload; only VIES on server |
| PF-05 | Secure-ish XML handling (no DTD/entity expansion) | Done | DOCTYPE/ENTITY rejection; 8 MB limit; test coverage |
| PF-06 | PDF/A-3B creation + Factur-X/XRechnung embedding | Done | Manually validated (veraPDF/Mustang); automated check missing (Q-003) |
| PF-07 | VIES proxy with rate limiting/timeout | Done | 10/min/IP in-memory; platform hardening open (Q-005) |
| PF-08 | Responsive/mobile layout + accessibility baseline | Done | Manual 390 px sweep + axe clean baseline; no CI (Q-002) |
| PF-09 | Unit tests for engine and registry | Done | 23 tests, 2 files; `npm run check` |
| PF-10 | Example asset generation | Done | `npm run examples`; KoSIT/veraPDF/Mustang manual checks |
| PF-11 | Environment/legal configuration plumbing | Partial | `src/utils/site-config.ts` → `SITE`; operator data set, legal review pending (BLK-01/02) |
| PF-12 | Legal pages | Partial | Impressum/Datenschutz/Nutzungsbedingungen exist; human legal review outstanding (BLK-03) |
| PF-13 | Docs for maintainers/AI agents | Done | AGENTS.md, CLAUDE.md, docs/ (this set) |
| PF-14 | Browser QA scripts / automated e2e | Planned | Manual baseline done; scripts removed (Q-002) |
| PF-15 | CI pipeline | Planned | No CI config (Q-001) |
| PF-16 | Production monitoring | Partial | Hosting-level only; no app analytics by design |
| PF-17 | Ratgeber (6 guides), Über-uns page, cited sources on every tool | Done | `src/lib/guides.ts`, `src/lib/sources.ts`; SEO audit items #3–#7, #13 |

## 3. Product roadmap / backlog

Priorities are proposals; the site owner should confirm priorities. Legal/data privacy review is
required before any feature that changes data flow.

### P0 — Pre-launch / owner decisions

| ID | Item | Status | Notes |
|---|---|---|---|
| P0-01 | Fill legal operator/contact/domain env values | Planned (blocked on owner) | BLK-01/02 |
| P0-02 | Human legal review of legal pages | Planned (blocked on owner) | BLK-03 |
| P0-03 | Confirm brand/domain/trademark/email | Planned (blocked on owner) | BLK-02 |

### P1 — High-value product improvements

| ID | Item | Status | Why / constraints |
|---|---|---|---|
| FT-031 | Credit note (UBL CreditNote/CII type 381) support | Planned | Needed for corrections; requires new data model/XML branches, validation and tests — currently LIM-02 |
| FT-032 | Line/document allowances, charges and discounts | Planned | Common invoice construction; needs totals + validation + import/PDF support — LIM-03 |
| FT-033 | Better PDF import: names, addresses, line tables, contact attribution, OCR | Planned (phased) | Current importer is a conservative prefill — LIM-04/TECH-09 |
| FT-034 | PDF → ZUGFeRD workflow | Planned | Input PDF/text → CII + Factur-X; reuse extraction with review |
| FT-035 | Official XSD/Schematron validation option | Planned | Likely server-side/opt-in; explicit "official" labeling; privacy impact |
| FT-036 | XRechnung 4.0 support | Planned | Depends on final spec/config; keep 3.0.2 until then; refresh validators/content |
| FT-037 | ZUGFeRD/Factur-X version/profile selection (e.g. 2.6/1.10) | Planned | Validate with recipient/version requirements; update samples and guidance |
| FT-038 | Peppol BIS export (no transmission) | Later | Format generation vs Peppol network access are separate; format advisor already recommends Peppol |
| FT-039 | Optional invoice templates/branding for PDF | Later | User-uploaded logos would complicate privacy/PDF/A; separate design needed |
| FT-040 | BZSt eVATR qualified confirmation | Later | Third-party API/auth/terms and privacy review — LIM-10 |

### P2 — Quality, operations, larger extensions

| ID | Item | Status | Notes |
|---|---|---|---|
| Q-001 | CI pipeline (`npm ci`, `check`, `build`) | Planned | No CI today |
| Q-002 | Playwright e2e + axe regression suite in CI | Planned | Manual baseline only; must start own server, use test fixtures |
| Q-003 | Automated external validation job (KoSIT/veraPDF/Mustang) | Planned | Separate scheduled/manual job; pin validator config versions |
| Q-004 | Nonce/hash CSP without `unsafe-inline` | Later | TECH-03; test Next hydration + PDF worker |
| Q-005 | Platform/origin rate limiting for VIES | Planned | TECH-04/TECH-11 |
| Q-006 | Performance/memory benchmarks for large files | Planned | TECH-06 |
| Q-007 | Centralized content date/SEO date automation | Later | TECH-02; keep pinned content reproducible |
| Q-008 | Structured extraction/validation fixtures for more layouts | Planned | Needed with FT-033 |
| Q-009 | Accessibility automated checks in CI | Planned | Q-002 |
| Q-010 | English/localized content | Parked | Product currently deliberately German-only — LIM-16 |
| Q-011 | Accounts, invoice history, server storage | Parked | Conflicts with current privacy/no-upload model; requires explicit product decision |
| Q-012 | Multi-currency invoices | Later | LIM-05; FX and legal/rounding policy needed |
| Q-013 | Enforce CII syntax in ZUGFeRD target profile detection | Planned | TECH-12; add regression test |

### Larger / not now

| ID | Item | Status | Notes |
|---|---|---|---|
| X-01 | OCR for scanned PDFs | Later | Requires a privacy-compatible service or in-browser OCR engine; large scope |
| X-02 | Peppol transmission/access point | Later | Requires provider/access-point integration and operational/legal review |
| X-03 | E-invoice inbox/e-invoice receiving | Later | Entirely new product/data-flow; not justified by current tool-focused scope |
| X-04 | User accounts / saved invoices | Parked | Privacy-first model; would need auth/security/legal architecture |
| X-05 | English UI / multiple languages | Parked | Confirm SEO/brand strategy first |

## 4. Definition of done for tracker items

A feature moves to **Done** only when:

- the user-facing flow works end-to-end in a browser (not only engine functions);
- `npm run check` and `npm run build` pass;
- XML/PDF-related changes have reference-validator evidence where relevant;
- new limitations are disclosed in tool copy and added to `BUGS.md` if unresolved;
- tests cover new logic where practical; gaps are explicit;
- `TOOLS.md`/`ARCHITECTURE.md`/`DATA-MODEL.md` and any legal/date surfaces are updated;
- mobile and accessibility checks are repeated for UI work;
- no privacy regression (no invoice uploads, analytics, tracking, remote fonts/CDNs).

## 5. Tracker maintenance

- Change status in place; add a short note with date and supporting evidence when a status
  changes materially (e.g. "P1 — moved to In progress 2027-01-10").
- Prefer adding new IDs instead of recycling; keep `LIM`/`TECH` links to `BUGS.md`.
- Split large items (e.g. OCR/extraction) into smaller deliverables before starting.
- Update the docs status snapshot in `docs/INDEX.md` when the release baseline/tool count or
  test baseline changes.

## 6. Milestones / release notes

### 0.1.0 — initial baseline (2026-12-15)

- 30 tools across 4 categories; 6 guides; 43 page routes; SEO metadata/JSON-LD/sitemap/robots/manifest.
- XRechnung 3.0.2 UBL generator/validator/viewer/PDF; ZUGFeRD/Factur-X CII validator/viewer/
  PDF/Converts; PDF→XRechnung; ZUGFeRD→XRechnung.
- Client-side PDF/A-3B generation with local fonts + embedded XML; PDF attachment/text
  extraction.
- VIES proxy, rate limiting, security headers/CSP.
- 19 unit tests; manual browser and axe QA; external KoSIT/veraPDF/Mustang verification.
- Documentation set added (AGENTS/CLAUDE/docs).
- Known launch blockers: owner/legal/domain configuration (see BUGS).
