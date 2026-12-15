import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Datenschutzerklärung",
  description:
    "Informationen zur Verarbeitung personenbezogener Daten bei KlarRechnung – datensparsam und ohne Tracking.",
  path: "/datenschutz",
});

export default function DatenschutzPage() {
  const op = SITE.operator;
  const contact = SITE.contactEmail;
  return (
    <main id="main">
      <div className="container legal-page">
        <h1>Datenschutzerklärung</h1>
        <p className="legal-lead">
          Wir behandeln Ihre Daten datensparsam. Rechnungsdaten werden bei den
          meisten Werkzeugen ausschließlich in Ihrem Browser verarbeitet und
          nicht an uns übertragen.
        </p>
        <div className="legal-content">
          <h2>1. Verantwortlicher</h2>
          <p>
            Verantwortlich für die Datenverarbeitung auf dieser Website ist:
            <br />
            {op.name}
            <br />
            {op.street}
            <br />
            {op.postalCode} {op.city}
            <br />
            {op.country}
            <br />
            E-Mail: <a href={`mailto:${contact}`}>{contact}</a>
          </p>

          <h2>2. Hosting und Server-Logfiles</h2>
          <p>
            Beim Aufruf dieser Website verarbeitet der jeweilige
            Hosting-Dienstleister technisch notwendige Verbindungsdaten, etwa
            Ihre IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene
            Seite, Browsertyp und Betriebssystem. Diese Verarbeitung ist für die
            sichere und funktionsfähige Bereitstellung der Website erforderlich.
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.
          </p>
          <p>
            Die konkrete Speicherdauer der Server-Logfiles richtet sich nach den
            Einstellungen des Hosting-Dienstleisters. Wir nutzen die Logdaten
            nicht zur Identifikation einzelner Personen und führen sie nicht mit
            anderen Datenquellen zusammen.
          </p>

          <h2>3. Rechnungsdaten und Werkzeuge</h2>
          <p>
            Die Rechnungsgeneratoren, Validatoren, Viewer und Konverter
            verarbeiten Ihre Eingaben und Dateien lokal in Ihrem Browser. Dort
            erzeugte XRechnung- und ZUGFeRD-Dateien, PDFs und Prüfberichte werden
            nicht an KlarRechnung übertragen. Es findet keine Speicherung Ihrer
            Rechnungsdaten auf unseren Servern statt.
          </p>
          <p>
            Bitte beachten Sie, dass die von Ihnen heruntergeladenen Dateien auf
            Ihrem Gerät gespeichert werden und dort den Sicherheits- und
            Aufbewahrungspflichten unterliegen.
          </p>

          <h2>4. Optionale VIES-Abfrage bei der USt-ID-Prüfung</h2>
          <p>
            Die Formatprüfung einer USt-IdNr. erfolgt lokal in Ihrem Browser. Nur
            wenn Sie die Schaltfläche zur VIES-Abfrage auslösen, übermitteln wir
            die eingegebene USt-IdNr. an unseren Server und von dort an die
            Datenbank VIES der Europäischen Kommission. Dabei werden auch
            technische Verbindungsdaten wie Ihre IP-Adresse verarbeitet. Die
            USt-IdNr. wird von uns nicht dauerhaft gespeichert. Rechtsgrundlage
            ist Art. 6 Abs. 1 lit. b und lit. f DSGVO; die Abfrage dient der
            Authentifizierung Ihres Vertragspartners und der Betrugsprävention.
          </p>
          <p>
            Zur Begrenzung missbräuchlicher Abfragen verarbeiten wir Ihre
            IP-Adresse für kurze Zeit in einem serverseitigen Speicher (Rate
            Limit). Die Daten werden nicht mit anderen Informationen
            zusammengeführt. Weitere Informationen zu VIES finden Sie bei der
            Europäischen Kommission.
          </p>

          <h2>5. Lokale Speicherung im Browser</h2>
          <p>
            Der Rechnungsnummer-Generator speichert ausschließlich den
            Nummernkreis und den Zählerstand in der lokalen Speicherung Ihres
            Browsers (localStorage). Diese Angaben enthalten keine
            personenbezogenen Daten und werden nicht an uns übertragen. Sie
            können die lokalen Daten jederzeit über die Einstellungen Ihres
            Browsers löschen.
          </p>

          <h2>6. Cookies und Tracking</h2>
          <p>
            Wir setzen keine Cookies zu Analyse- oder Marketingzwecken ein und
            verwenden keine Tracking-Dienste. Es werden keine Profile gebildet.
          </p>

          <h2>7. Kontakt per E-Mail</h2>
          <p>
            Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre
            E-Mail-Adresse und den Inhalt Ihrer Nachricht, um Ihre Anfrage zu
            beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b oder lit. f
            DSGVO. Die Daten werden gelöscht, sobald die Anfrage abschließend
            bearbeitet ist und keine gesetzlichen Aufbewahrungspflichten
            entgegenstehen.
          </p>

          <h2>8. Ihre Rechte</h2>
          <ul>
            <li>Auskunft über Ihre gespeicherten personenbezogenen Daten (Art. 15 DSGVO)</li>
            <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
            <li>Löschung (Art. 17 DSGVO)</li>
            <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
            <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)</li>
          </ul>
          <p>
            Sie haben außerdem das Recht, bei einer Datenschutz-Aufsichtsbehörde
            Beschwerde einzulegen (Art. 77 DSGVO).
          </p>

          <h2>9. Sicherheit und Aktualität</h2>
          <p>
            Wir treffen technische und organisatorische Maßnahmen, um Ihre Daten
            gegen Verlust, Zerstörung, Manipulation und unberechtigten Zugriff
            zu schützen. Die Website wird über eine verschlüsselte Verbindung
            (HTTPS) bereitgestellt.
          </p>
          <p>
            Diese Datenschutzerklärung wird angepasst, wenn sich die Website
            oder die rechtlichen Rahmenbedingungen ändern.
          </p>
          <p className="fine-print">
            Stand: {SITE.lastUpdated}. Diese Erklärung ist eine allgemeine
            Information und keine Rechtsberatung.
          </p>
        </div>
      </div>
    </main>
  );
}
