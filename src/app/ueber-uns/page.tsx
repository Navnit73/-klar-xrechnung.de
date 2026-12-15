import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { SOURCES } from "@/lib/sources";
import { pageMetadata } from "@/lib/seo";
import { SITE, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Über uns – wer hinter KlarRechnung steht",
  description:
    "Wer KlarRechnung betreibt, wie die Inhalte entstehen und geprüft werden, auf welche Quellen wir uns stützen und wo die Grenzen der Tools liegen.",
  path: "/ueber-uns",
});

const PRIMARY_SOURCES = [
  SOURCES.ustg14,
  SOURCES.ustg27,
  SOURCES.ustdv34a,
  SOURCES.kositXrechnung,
  SOURCES.ferdZugferd,
  SOURCES.ao147,
];

export default function UeberUnsPage() {
  const op = SITE.operator;
  return (
    <main id="main">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Über KlarRechnung",
          url: absoluteUrl("/ueber-uns"),
          inLanguage: "de-DE",
          about: { "@type": "Organization", name: SITE.name, url: SITE.url },
        }}
      />
      <div className="container legal-page">
        <h1>Über KlarRechnung</h1>
        <p className="legal-lead">
          KlarRechnung bündelt kostenlose Werkzeuge rund um E-Rechnung, XRechnung, ZUGFeRD
          und Umsatzsteuer – für Selbstständige, kleine Unternehmen und Buchhaltungsteams.
        </p>
        <div className="legal-content">
          <h2>Wer KlarRechnung betreibt</h2>
          <p>
            Verantwortlich für Angebot und Inhalte ist {op.name}. Die vollständigen
            Anbieterangaben finden Sie im <Link href="/impressum">Impressum</Link>. Sie
            erreichen uns per E-Mail an <a href={`mailto:${op.email}`}>{op.email}</a>.
          </p>

          <h2>Wie die Inhalte entstehen</h2>
          <p>
            Jede Tool-Seite und jeder <Link href="/ratgeber">Ratgeber</Link> stützt sich auf
            Gesetzestexte und die Veröffentlichungen der zuständigen Stellen. Die genutzten
            Quellen sind auf jeder Seite verlinkt, und das Datum „Stand“ zeigt, wann der Inhalt
            zuletzt geprüft wurde. Ändern sich Gesetze, Fristen oder Standards, aktualisieren
            wir die betroffenen Seiten.
          </p>
          <p>Zu den wichtigsten Grundlagen gehören:</p>
          <ul>
            {PRIMARY_SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>

          <h2>Wie die Tools arbeiten</h2>
          <p>
            Rechnungsdaten werden direkt in Ihrem Browser verarbeitet und nicht auf unsere
            Server übertragen. Die einzige Ausnahme ist die USt-IdNr.-Prüfung, die die
            angegebene Nummer an den VIES-Dienst der EU-Kommission weitergibt. Details stehen in
            der <Link href="/datenschutz">Datenschutzerklärung</Link>.
          </p>

          <h2>Grenzen der Werkzeuge</h2>
          <div className="legal-box">
            <p>
              Die Prüfungen von KlarRechnung sind eine Vorprüfung und keine zertifizierte
              KoSIT-Validierung. {SITE.legalNotice}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
