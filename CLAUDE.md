# Claude Code — Project Entry Point

This repository is **KlarRechnung**, a German Next.js e-invoicing utility platform.
The canonical, maintained AI guide is [`AGENTS.md`](AGENTS.md). Read it first, then
[`docs/INDEX.md`](docs/INDEX.md). The managed Next.js blocks at the top of `AGENTS.md` are
written by Next.js; do not remove them.

## Quick facts

- **Stack:** Next.js 16.5.1 (App Router), React 19, TypeScript, custom CSS, Vitest.
- **Scope:** 30 German tool pages for XRechnung, ZUGFeRD, VAT/invoice calculators and
  compliance. Browser-side processing; no accounts, database, analytics or tracking.
- **Only server-side user data flow:** `POST /api/ust-id` → EU VIES lookup.
- **No Tailwind, no gradients/glassmorphism.** Design tokens and all styles live in
  `src/app/globals.css`.
- **UI language:** German. **Docs/code comments:** English.
- **Do not claim certified KoSIT validation.** The validator is a preliminary custom rule
  check and the site says so.

## Core commands

```bash
npm run check      # ESLint + TypeScript + Vitest
npm run build      # production build
npm run dev        # local development
npm test           # Vitest
npm run examples   # regenerate sample XML/PDF assets
```

The repository directory name may contain a space. Quote shell paths.

## Read before changing code

| Area | Start with |
|---|---|
| System design and data flow | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| Invoice types, XML, tax math, validation, import | [`docs/DATA-MODEL.md`](docs/DATA-MODEL.md) |
| Adding/changing a tool page | [`docs/TOOLS.md`](docs/TOOLS.md) |
| Tests and external validators | [`docs/TESTING.md`](docs/TESTING.md) |
| Security and privacy boundaries | [`docs/SECURITY.md`](docs/SECURITY.md) |
| Environment, legal content, deployment | [`docs/OPERATIONS.md`](docs/OPERATIONS.md) |
| Current defects/limitations | [`docs/BUGS.md`](docs/BUGS.md) |
| Feature status/roadmap | [`docs/FEATURES.md`](docs/FEATURES.md) |

## Non-negotiables

- Keep invoice/PDF data local to the browser; do not add upload, analytics or tracking flows.
- Keep all user-facing copy German, professional and consistent with the existing design.
- Keep XML `DOCTYPE`/`ENTITY` rejection and 8 MB XML / 25 MB PDF limits.
- Do not silently drop unsupported invoice data in converters; report blocking errors.
- Update the relevant docs/tracker and add regression tests before finishing a change.

## Current launch blockers

The `.env.example` values for site URL, contact email and legal operator details are
placeholders/demo values. The Impressum still shows bracket placeholders until the owner
configures real data. See [`docs/BUGS.md`](docs/BUGS.md) and
[`docs/OPERATIONS.md`](docs/OPERATIONS.md).
