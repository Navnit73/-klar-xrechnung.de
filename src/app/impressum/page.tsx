import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Impressum",
  description: "Impressum und Anbieterkennzeichnung von KlarRechnung.",
  path: "/impressum",
});

export default function ImpressumPage() {
  const op = SITE.operator;
  return (
    <main id="main">
      <div className="container legal-page">
        <h1>Impressum</h1>
        <p className="legal-lead">
          Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG) sowie § 18 Abs. 2
          Medienstaatsvertrag (MStV).
        </p>
        <div className="legal-content">
          <h2>Anbieter</h2>
          <p>
            {op.name}
            <br />
            {op.street}
            <br />
            {op.postalCode} {op.city}
            <br />
            {op.country}
          </p>

          <h2>Kontakt</h2>
          <p>
            E-Mail:{" "}
            <a href={`mailto:${op.email}`}>{op.email}</a>
            {op.phone ? (
              <>
                <br />
                Telefon: {op.phone}
              </>
            ) : null}
          </p>

          <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
          <p>
            {op.name}, {op.street}, {op.postalCode} {op.city}, {op.country}
          </p>

          {op.vatId ? (
            <>
              <h2>Umsatzsteuer-Identifikationsnummer</h2>
              <p>{op.vatId}</p>
            </>
          ) : null}

          <h2>Art des Angebots</h2>
          <p>
            KlarRechnung stellt kostenlose Online-Werkzeuge rund um
            E-Rechnungen, XRechnung, ZUGFeRD, Rechnungserstellung und
            Umsatzsteuer bereit. Die Werkzeuge dienen der Information und der
            technischen Unterstützung. Sie ersetzen keine Steuerberatung, keine
            Rechtsberatung und keine Buchführung.
          </p>

          <h2>Streitbeilegung</h2>
          <p>
            Wir sind nicht verpflichtet und nicht bereit, an
            Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
            teilzunehmen. Das gesetzliche Recht, gerichtliche Hilfe in Anspruch
            zu nehmen, bleibt unberührt.
          </p>

          <h2>Haftung für Inhalte</h2>
          <p>
            Die Inhalte dieser Website werden mit großer Sorgfalt erstellt.
            Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte
            können wir jedoch keine Gewähr übernehmen. Als Diensteanbieter sind
            wir für eigene Inhalte auf diesen Seiten nach den allgemeinen
            Gesetzen verantwortlich. Wir sind jedoch nicht verpflichtet,
            übermittelte oder gespeicherte fremde Informationen zu überwachen
            oder nach Umständen zu forschen, die auf eine rechtswidrige
            Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung
            der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben
            hiervon unberührt.
          </p>

          <h2>Haftung für Links</h2>
          <p>
            Unsere Website enthält Links zu externen Websites Dritter, auf
            deren Inhalte wir keinen Einfluss haben. Deshalb können wir für
            diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte
            der verlinkten Seiten ist stets der jeweilige Anbieter oder
            Betreiber der Seiten verantwortlich. Rechtswidrige Inhalte waren
            zum Zeitpunkt der Verlinkung nicht erkennbar. Eine permanente
            inhaltliche Kontrolle der verlinkten Seiten ist ohne konkrete
            Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei
            Bekanntwerden von Rechtsverletzungen entfernen wir solche Links
            unverzüglich.
          </p>

          <h2>Urheberrecht</h2>
          <p>
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf
            diesen Seiten unterliegen dem deutschen Urheberrecht. Die
            Vervielfältigung, Bearbeitung, Verbreitung und jede Art der
            Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der
            schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
            Downloads und Kopien dieser Website sind nur für den privaten,
            nicht kommerziellen Gebrauch gestattet. Soweit die Inhalte auf
            dieser Website nicht vom Betreiber erstellt wurden, werden die
            Urheberrechte Dritter beachtet.
          </p>
        </div>
      </div>
    </main>
  );
}
