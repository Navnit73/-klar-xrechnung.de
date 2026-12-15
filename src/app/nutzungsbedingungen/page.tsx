import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nutzungsbedingungen",
  description:
    "Nutzungsbedingungen für die kostenlosen E-Rechnung-Tools von KlarRechnung.",
  path: "/nutzungsbedingungen",
});

export default function NutzungsbedingungenPage() {
  return (
    <main id="main">
      <div className="container legal-page">
        <h1>Nutzungsbedingungen</h1>
        <p className="legal-lead">
          Für die Nutzung der kostenlosen Werkzeuge auf KlarRechnung gelten die
          folgenden Bedingungen.
        </p>
        <div className="legal-content">
          <h2>1. Geltung und Anbieter</h2>
          <p>
            Diese Nutzungsbedingungen gelten für alle Werkzeuge und Inhalte
            unter der Website von KlarRechnung. Mit der Nutzung der Website
            erklären Sie sich mit diesen Bedingungen einverstanden. Abweichende
            Bedingungen des Nutzers werden nicht Vertragsbestandteil.
          </p>

          <h2>2. Leistungsumfang</h2>
          <p>
            KlarRechnung stellt kostenlose Online-Werkzeuge zur Unterstützung
            bei der Erstellung, Prüfung und Darstellung von Rechnungen und
            E-Rechnungen bereit. Die Werkzeuge werden ohne Anmeldung
            bereitgestellt. Ein Anspruch auf ständige Verfügbarkeit, Fehlerfreiheit
            oder auf bestimmte Arbeitsergebnisse besteht nicht.
          </p>
          <p>
            Wir können Inhalte, Werkzeuge und Funktionen jederzeit ändern,
            einschränken oder einstellen, soweit dies für den Nutzer zumutbar
            ist. Einzelne Werkzeuge können auf Daten Dritter (z. B. VIES)
            zugreifen; deren Verfügbarkeit und Richtigkeit liegt außerhalb
            unseres Einflussbereichs.
          </p>

          <h2>3. Keine Steuer- oder Rechtsberatung</h2>
          <p>
            Die Inhalte und Ergebnisse der Werkzeuge dienen ausschließlich der
            allgemeinen Information und technischen Unterstützung. Sie stellen
            keine Steuerberatung, Rechtsberatung, Buchhaltung oder gutachterliche
            Stellungnahme dar. Insbesondere ersetzen die Prüfungen keine
            rechtsverbindliche Konformitätsprüfung durch den KoSIT-Validator
            oder andere zertifizierte Systeme und keine Prüfung der steuerlichen
            Gültigkeit einer USt-IdNr.
          </p>
          <p>
            Fristen, Steuersätze und Pflichten können sich durch Gesetzes-
            änderungen verschieben. Prüfen Sie die für Ihren Einzelfall
            maßgeblichen Vorschriften und lassen Sie sich bei Bedarf von
            Steuerberatung oder Rechtsanwält:innen beraten.
          </p>

          <h2>4. Pflichten des Nutzers</h2>
          <ul>
            <li>Sie sind für die Richtigkeit und Vollständigkeit der von Ihnen eingegebenen Daten verantwortlich.</li>
            <li>Sie stellen sicher, dass Sie zur Verarbeitung der von Ihnen hochgeladenen Rechnungen und personenbezogenen Daten berechtigt sind.</li>
            <li>Sie dürfen die Werkzeuge nicht missbräuchlich, automatisiert in unverhältnismäßigem Umfang, rechtswidrig oder in einer Weise nutzen, die die Sicherheit oder Funktionsfähigkeit der Website beeinträchtigt.</li>
            <li>Sie prüfen heruntergeladene Rechnungen und XML-Dateien vor dem Versand und vor der Archivierung.</li>
          </ul>

          <h2>5. Rechnungsdaten und Dateien</h2>
          <p>
            Die von den Werkzeugen verarbeiteten Rechnungsdaten werden bei
            den meisten Werkzeugen ausschließlich lokal in Ihrem Browser
            verarbeitet. Sie sind für die Aufbewahrung der von Ihnen erzeugten
            Dateien verantwortlich. Wir übernehmen keine Verantwortung für den
            Verlust von Daten.
          </p>

          <h2>6. Haftung</h2>
          <p>
            Wir haften unbeschränkt für Vorsatz und grobe Fahrlässigkeit sowie
            nach dem Produkthaftungsgesetz. Bei leicht fahrlässiger Verletzung
            wesentlicher Vertragspflichten haften wir auf den bei
            Vertragsabschluss vorhersehbaren, vertragstypischen Schaden,
            höchstens jedoch auf den Betrag, den Sie für die Nutzung des
            kostenlosen Angebots gezahlt haben. Im Übrigen ist die Haftung bei
            leichter Fahrlässigkeit ausgeschlossen. Die Haftung für Schäden aus
            der Verletzung von Leben, Körper oder Gesundheit bleibt unberührt.
          </p>
          <p>
            Die Werkzeuge sind kostenlos. Eine Haftung für Entscheidungen, die
            Sie auf Grundlage der Ergebnisse treffen, ist ausgeschlossen, soweit
            gesetzlich zulässig.
          </p>

          <h2>7. Urheberrecht und Nutzungsrechte</h2>
          <p>
            Die Inhalte und die Software der Website sind urheberrechtlich
            geschützt. Sie erhalten ein einfaches, nicht übertragbares Recht,
            die Website für Ihre eigenen geschäftlichen und privaten Zwecke zu
            nutzen. Die systematische Vervielfältigung, Bearbeitung oder
            Weiterverbreitung der Inhalte bedarf unserer vorherigen Zustimmung.
            Die von Ihnen erzeugten Rechnungen und Dateien dürfen Sie
            uneingeschränkt verwenden.
          </p>

          <h2>8. Datenschutz</h2>
          <p>
            Informationen zur Verarbeitung personenbezogener Daten finden Sie in
            unserer <Link href="/datenschutz">Datenschutzerklärung</Link>.
          </p>

          <h2>9. Änderungen</h2>
          <p>
            Wir können diese Nutzungsbedingungen mit Wirkung für die Zukunft
            anpassen. Die aktuelle Fassung ist auf dieser Seite abrufbar.
          </p>

          <h2>10. Schlussbestimmungen</h2>
          <p>
            Es gilt das Recht der Bundesrepublik Deutschland. Zwingende
            Verbraucherschutzvorschriften des Landes, in dem Sie Ihren
            gewöhnlichen Aufenthalt haben, bleiben unberührt. Sollten einzelne
            Bestimmungen dieser Nutzungsbedingungen unwirksam sein, bleibt die
            Wirksamkeit der übrigen Bestimmungen unberührt.
          </p>
        </div>
      </div>
    </main>
  );
}
