# KlarRechnung – E-Rechnung-Tools für Deutschland

![Startseite von KlarRechnung](preview/startseite.png)

KlarRechnung ist eine SEO-fokussierte, produktionsnahe Next.js-Plattform mit **30 kostenlosen Werkzeugen** rund um XRechnung, ZUGFeRD, Rechnungserstellung, Umsatzsteuer und Compliance. Die Tools laufen überwiegend vollständig im Browser. Rechnungsdaten werden dabei nicht an den Server übertragen.

## Vorschau

Weitere Screenshots liegen im Ordner [`preview/`](preview/): Startseite (Desktop und Mobil), XRechnung Generator und XRechnung Prüfbericht.

## Funktionen

### XRechnung
- XRechnung 3.0.2 Generator (UBL) mit Pflichtfeldprüfung, PDF-Vorschau und Demo-Daten
- XRechnung Validator / XRechnung prüfen
- XRechnung Viewer / XRechnung lesen
- XRechnung in PDF umwandeln (optional mit eingebetteter XML)
- XRechnung-Beispiele zum Download
- DB XRechnung Generator mit vorbelegter Leitweg-ID

### ZUGFeRD und Konvertierung
- ZUGFeRD Validator für PDF und CII-XML
- ZUGFeRD Viewer
- ZUGFeRD-PDF erstellen (Profil EN 16931 mit eingebetteter factur-x.xml)
- PDF in XRechnung umwandeln mit Extraktion, Review und Bearbeitung
- ZUGFeRD in XRechnung umwandeln

### Rechnung und Rechner
- Rechnung online erstellen (PDF, XRechnung oder ZUGFeRD)
- Kleinunternehmer-Rechnung nach § 19 UStG
- Mehrwertsteuer-Rechner, Netto-Brutto-Rechner
- Kleinunternehmer-Grenze, Skonto, Mahngebühren, Stundensatz, Rechnungsfristen
- Rechnungsnummer-Generator mit lokalem Nummernkreis

### Prüfung und Compliance
- USt-ID-Validator mit optionaler VIES-Live-Abfrage
- Reverse-Charge-Checker
- E-Rechnung Pflicht Check
- E-Rechnung Formatberater
- Rechnungsprüfer nach § 14 UStG
- IBAN-Prüfung
- GoBD-Aufbewahrungsrechner

## Technik

- Next.js 16.5.1 (App Router, React 19, TypeScript, Cache Components)
- Eigene CSS-Design-Tokens statt UI-Framework (keine Gradients, kein Glassmorphism)
- `@cantoo/pdf-lib` + `@cantoo/fontkit` für PDF/A-3B und Factur-X-Einbettung
- `pdfjs-dist` für die lokale Textextraktion aus PDFs
- `fast-xml-parser` für das Einlesen von UBL- und CII-XML
- Vitest für die Tests der Rechen- und XML-Engine

## Lokale Entwicklung

Voraussetzung: Node.js ≥ 20.9 (entwickelt mit Node 24).

```bash
npm install
npm run dev
```

Die Anwendung läuft standardmäßig unter `http://localhost:3000`.

```bash
npm run check       # ESLint, TypeScript und Vitest
npm run build       # Produktionsbuild
npm run start       # Produktionsserver
npm test            # Vitest
npm run examples    # XML- und PDF-Beispieldateien neu erzeugen
npm run generate:og # Open-Graph-Bild erzeugen (benötigt Python + Pillow)
```

## Umgebungsvariablen

Kopieren Sie `.env.example` nach `.env.local` und setzen Sie insbesondere:

- `NEXT_PUBLIC_SITE_URL` – kanonische Domain; wird für Canonicals, Sitemap, Robots und strukturierte Daten verwendet.
- `NEXT_PUBLIC_CONTACT_EMAIL` – Kontaktadresse.
- `NEXT_PUBLIC_OPERATOR_*` – vollständige Anbieterangaben für das Impressum.

Die `NEXT_PUBLIC_*`-Werte werden zur Build-Zeit eingebettet. Nach einer Änderung ist ein neuer Build erforderlich. Die Platzhalter im Repository sind **vor dem Livegang** durch echte Angaben zu ersetzen.

## Rechtliche und fachliche Abgrenzung

- Die Tools sind keine Steuer-, Rechts- oder Buchhaltungsberatung.
- Der XRechnung Validator ist eine eigene Vorprüfung. Er ist **kein zertifizierter KoSIT-Validator** und ersetzt weder die XSD-/Schematron-Validierung noch die Prüfung der PDF/A-3-Konformität eines PDF-Umschlags.
- Gutschriften (UBL `CreditNote`), Zu-/Abschläge und fremde Währungen werden in den Konvertern bewusst nicht oder nur eingeschränkt verarbeitet. Die Oberfläche weist darauf hin.
- Die PDF-zu-XRechnung-Funktion ist keine OCR. Gescannte PDFs ohne Textebene werden abgelehnt.
- Die VIES-Abfrage nutzt die öffentliche REST-Schnittstelle der EU-Kommission über eine serverseitige Route (`/api/ust-id`). Sie bestätigt die Registrierung, ersetzt aber keine qualifizierte BZSt-Bestätigung.
- Die rechtlichen Angaben zu Fristen, Schwellenwerten und Steuersätzen sind auf dem Stand **Dezember 2026** und können sich ändern.

## Verifikation

Die XML-Ausgabe wurde während der Entwicklung zusätzlich mit externen Referenzwerkzeugen geprüft:

- **KoSIT Validator 1.6.3** mit der XRechnung-Konfiguration `2026-08-31`: Standard-, Kleinunternehmer- und Reverse-Charge-Beispiel valide.
- **veraPDF 1.30.4**: die erzeugten PDF-Beispiele sind `PDF/A-3b`-konform.
- **Mustang CLI 2.27.0**: das ZUGFeRD-Beispiel-PDF wird als valide erkannt (PDF/A-3b und XML).

Die automatisierten Tests unter `src/lib/invoice/__tests__` prüfen unter anderem:

- Summen- und Steuerberechnung,
- UBL- und CII-Erzeugung,
- XRechnung- und ZUGFeRD-Regelprüfung,
- XML-Entity-Decoding,
- Format- und Prüfzifferlogik,
- IBAN-Prüfung,
- PDF-Text-Extraktion und Import-Kandidaten.

## Projektstruktur

```
src/
  app/                 Routen, Metadata, Sitemap, Robots, API-Route
  components/          Header, Footer, Tool-Rahmen, UI-Komponenten
  components/tools/    Die 30 interaktiven Werkzeuge
  lib/invoice/         UBL/CII, Parser, Validator, Extraktion, Beispiele
  lib/pdf/             PDF/A-3-Erzeugung und PDF-Extraktion
  lib/tools/           Deutsche SEO-Inhalte je Werkzeug
  lib/tools.ts         Tool-Register und Hilfsfunktionen
scripts/               Asset-Vorbereitung, Beispieldateien, OG-Bild
public/                 Fonts, Beispiele, PDF.js-Worker, OG-Bild
```

## Deployment-Hinweise

- Empfohlen sind Vercel oder ein Node.js-Hosting mit Support für Next.js 16.
- Die VIES-Route benötigt ausgehenden HTTPS-Zugriff auf `ec.europa.eu`.
- Die Sicherheitsheader (CSP, X-Frame-Options, Permissions-Policy, HSTS) sind in `next.config.ts` konfiguriert.
- Große PDF-Dateien werden nur im Browser verarbeitet. Die Route `/api/ust-id` ist die einzige Stelle, an der eine Nutzereingabe den Server erreicht; sie ist auf 10 Abfragen pro Minute und IP begrenzt.
- Statische Dateien in `public/beispiele/` können vor dem Livegang durch eigene, geprüfte Beispielrechnungen ersetzt werden.

## Lizenz und Drittanbieter

Der Anwendungscode ist projektintern. Schriften (Inter, Manrope) stehen unter der SIL Open Font License. Die eingesetzten npm-Pakete unterliegen ihren jeweiligen Lizenzen; Details sind den Paket-Metadaten zu entnehmen.
