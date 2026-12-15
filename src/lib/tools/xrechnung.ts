import type { ToolDefinition } from "../tool-types";
import { SOURCES } from "../sources";

export const XRECHNUNG_TOOLS: ToolDefinition[] = [
   {
    slug: "xrechnung-generator",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.kositVersions, SOURCES.ustg14],
    name: "XRechnung Generator",
    category: "xrechnung",
    icon: "FileCode2",
    title: "XRechnung Generator – kostenlos XML erstellen",
    description:
      "XRechnung Generator für XRechnung 3.0.2 (UBL-XML): Pflichtfelder und Summen werden geprüft, auch für Rechnungen an die Bahn. Kostenlos, ohne Anmeldung.",
    h1: "XRechnung Generator – Rechnung als XML erstellen",
    lead:
      "Dieser XRechnung Generator macht aus Ihren Rechnungsdaten eine XRechnung 3.0.2 im UBL-Format – ohne Anmeldung und lokal in Ihrem Browser. Verkäufer, Käufer, elektronische Adressen, Zahlungsdaten und Steuern werden automatisch auf die Pflichtfelder geprüft.",
    featureList: [
      "XRechnung 3.0.2 als UBL-XML mit Profilkennung",
      "Pflichtfeldprüfung inklusive Buyer Reference, Leitweg-ID und Kontaktdaten",
      "PDF-Vorschau und optionale XML-Einbettung (PDF/A-3)",
      "Steuermodi: Regelbesteuerung, § 19 UStG und Reverse Charge",
      "Keine Anmeldung, keine Datenübertragung",
    ],
    sections: [
      {
        title: "Von der Rechnung zur XRechnung 3.0.2",
        paragraphs: [
          "Die XRechnung ist der deutsche CIUS-Standard auf Basis von EN 16931 und wird vor allem für Rechnungen an öffentliche Auftraggeber verlangt. Seit XRechnung 3.0 gilt die Kennung urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0 – auch bei der aktuellen Spezifikation 3.0.2.",
          "Das Tool führt Sie durch die Pflichtangaben und erzeugt eine UBL-2.1-Rechnung. Die Kennung ist bewusst auf XRechnung 3.0 ausgelegt; eine ältere 2.x-Kennung wird nicht erzeugt.",
        ],
      },
      {
        title: "Pflichtfelder, die wir mitdenken",
        paragraphs: [
          "XRechnung verlangt mehr als eine klassische Rechnung mit Beträgen. Besonders die elektronische Adresse und der Ansprechpartner des Verkäufers werden in der Praxis häufig vergessen. Fehlt eines dieser Felder, lehnen Empfänger die Datei oft ab:",
        ],
        bullets: [
          "Buyer Reference (BT-10) – im B2B die Bestellreferenz, im B2G die Leitweg-ID des Empfängers",
          "Name, Telefonnummer und E-Mail des Verkäufer-Ansprechpartners",
          "Elektronische Adressen von Verkäufer (BT-34) und Käufer (BT-49)",
          "USt-IdNr. oder Steuernummer des Verkäufers",
          "Zahlungsdaten mit IBAN sowie Fälligkeit oder Zahlungsbedingungen",
        ],
      },
      {
        title: "Deutsche Bahn XRechnung Generator oder eigenes Tool?",
        paragraphs: [
          "Wer Rechnungen an die Deutsche Bahn stellt, stößt im Lieferantenportal auf den DB XRechnung Generator. Er ist kostenlos und läuft als Webformular für Rechnungen an Gesellschaften der DB. Nach Angaben der DB versendet er die Rechnung nicht automatisch und prüft keine extern erstellten XRechnungen.",
          "Unser Tool ist keine Anwendung der Deutschen Bahn, kann aber dieselbe Aufgabe übernehmen: Anders als beim DB XRechnung Generator sind Sie nicht auf einen Empfänger festgelegt, sondern nutzen dasselbe Formular für jeden Auftraggeber. Tragen Sie die Leitweg-ID als Buyer Reference ein und übermitteln Sie die XML-Datei danach auf dem von der DB vorgesehenen Weg.",
          "Laut DB-Lieferantenportal gelten für alle deutschen Gesellschaften der DB AG die folgenden Angaben. Prüfen Sie diese vor dem Versand direkt im Portal, da sie sich ändern können:",
        ],
        bullets: [
          "Leitweg-ID: 992-90009-96",
          "Peppol-Teilnehmer-ID: 9930:de811569869",
          "Ansprechpartner und Anleitungen: Lieferantenportal der Deutschen Bahn",
        ],
      },
      {
        title: "Wie sich das Tool von anderen Lösungen unterscheidet",
        paragraphs: [
          "Es gibt viele Wege zur XRechnung, und sie unterscheiden sich vor allem in den Bedingungen. Für eine einzelne Rechnung zählt meist, wie schnell Sie zur gültigen XML-Datei kommen:",
        ],
        bullets: [
          "Rechnungssoftware und Plattformen bieten Rechnungsnummern, Archiv und Versand, verlangen aber häufig Konto oder Testphase",
          "Freemium-Pläne beschränken oft die Zahl der kostenlosen Rechnungen pro Jahr oder Monat",
          "Manche kostenlosen Generatoren erzeugen nur ZUGFeRD oder nur eine der beiden Formen",
          "Empfängerspezifische Formulare, etwa von Konzernen, gelten nur für Rechnungen an diesen Empfänger",
          "Hier erhalten Sie XRechnung 3.0.2, PDF-Vorschau und Pflichtfeldprüfung ohne Konto, direkt im Browser",
        ],
      },
      {
        title: "Prüfung vor dem Versand",
        paragraphs: [
          "Nach der Erstellung erhalten Sie das XML und optional ein lesbares PDF. KlarRechnung prüft automatisch Pflichtfelder, Steuersummen und Rechenwege. Das ist eine belastbare Vorprüfung, ersetzt aber keine vollständige KoSIT-Validierung mit XSD und Schematron.",
          "Für den Versand an Behörden und Konzerne gelten zusätzlich die Vorgaben des jeweiligen Empfängers, etwa zur Leitweg-ID, zum Portal oder zum Übermittlungsweg (E-Mail, Portal oder Peppol). Klären Sie diese Punkte vorab mit Ihrem Auftraggeber.",
        ],
      },
    ],
    steps: [
      "Rechnungssteller, Empfänger und Rechnungsdaten eintragen. Für den Test können Sie die Beispieldaten laden.",
      "Positionen, Steuersatz, Buyer Reference und Zahlungsdaten prüfen. Der Steuermodus unterstützt Regelbesteuerung, § 19 UStG und Reverse Charge.",
      "XRechnung XML erstellen, herunterladen, mit dem XRechnung Validator gegenprüfen und auf dem Weg Ihres Empfängers übermitteln.",
    ],
    faqs: [
      {
        question: "Ist die XRechnung-Erstellung hier dauerhaft kostenlos?",
        answer:
          "Ja. Die Nutzung ist kostenlos und ohne Konto möglich. Sie können XML und PDF herunterladen, ohne eine E-Mail-Adresse anzugeben.",
      },
      {
        question: "Welche XRechnung-Version wird erzeugt?",
        answer:
          "Es wird XRechnung 3.0.2 in der UBL-Syntax erzeugt. Die Profilkennung lautet urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0. Die Version 3.0 bleibt nach Angaben der KoSIT mindestens bis 31.07.2027 in Kraft; XRechnung 4.0 ist für Frühjahr 2027 angekündigt.",
      },
      {
        question: "Gibt es einen Deutsche Bahn XRechnung Generator?",
        answer:
          "Ja, die Deutsche Bahn stellt Lieferanten im Lieferantenportal ein kostenloses Webformular für Rechnungen an DB-Gesellschaften bereit. Es erzeugt eine XML-Datei, versendet sie aber nicht automatisch. Alternativ können Sie die XRechnung mit unserem Tool erstellen. Klären Sie vor dem Versand Leitweg-ID, Bestellangaben und Übermittlungsweg mit der DB.",
      },
      {
        question: "Reicht die XRechnung als PDF für Behörden?",
        answer:
          "Nein. Für B2G-Rechnungen ist die XML-Datei maßgeblich. Das PDF ist eine lesbare Kopie. Unser Tool kann die XML optional in ein PDF/A-3-Dokument einbetten, das ist aber kein Ersatz für die Einreichung der XML über den vorgesehenen Kanal.",
      },
      {
        question: "Ersetzt das Tool eine Rechnungssoftware?",
        answer:
          "Nein. Es ist für die einzelne XRechnung zwischendurch gedacht. Fortlaufende Rechnungsnummern, Kundenverwaltung, Archivierung und Versand übernimmt es nicht. Vergeben Sie die Rechnungsnummern daher selbst fortlaufend und bewahren Sie die Dateien nach den geltenden Aufbewahrungsregeln auf.",
      },
      {
        question: "Werden meine Rechnungsdaten auf einen Server geladen?",
        answer:
          "Nein. Die Eingaben, die XML-Erzeugung und die PDF-Ausgabe laufen im Browser. Es werden keine Rechnungsdaten an KlarRechnung übertragen.",
      },
    ],
    related: ["xrechnung-validator", "xrechnung-viewer", "zugferd-pdf-erstellen"],
    featured: true,
    badge: "Beliebt",
  },
  {
    slug: "xrechnung-validator",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.kositValidator, SOURCES.ustg14],
    name: "XRechnung Validator",
    category: "xrechnung",
    icon: "ShieldCheck",
    title: "XRechnung Validator – XML online prüfen",
    description:
      "XRechnung-XML auf Pflichtfelder, elektronische Adressen, Steuern und Summen prüfen. Verständlicher Prüfbericht, direkt im Browser.",
    h1: "XRechnung Validator – XML online prüfen",
    lead:
      "Prüfen Sie eine XRechnung 3.0.2 auf die Fehler, die in der Praxis am häufigsten zu Ablehnungen führen: fehlende elektronische Adressen, Buyer Reference, Kontaktdaten, falsche Steuerkategorien oder nicht passende Summen. Der Prüfbericht zeigt jede Regel mit Klartext.",
    featureList: [
      "Prüfung von UBL- und CII-Rechnungen",
      "Pflichtfelder, Steuerschlüssel, Summen und Rechenwege",
      "Klare Hinweise zu XRechnung- und EN-16931-Regeln",
      "Datei bleibt lokal im Browser",
    ],
    sections: [
      {
        title: "Was die Sofortprüfung abdeckt",
        paragraphs: [
          "Die Prüfung orientiert sich an den Pflichtfeldern und Rechenregeln von EN 16931 und XRechnung 3.0.2. Sie prüft unter anderem die Profilkennung, den Geschäftsprozess, Rechnungsnummer und -datum, Anschriften, Verkäuferkontakt, elektronische Adressen, Zahlungsdaten, Steuerkennungen sowie die Summen- und Steuerberechnung.",
          "Jede Regel erscheint mit Status, Regelcode und Erklärung. Fehler liegen in der Regel in einer kleinen Zahl von Ursachen begründet – etwa in einer fehlenden Telefonnummer oder einer abweichenden Steuersumme.",
        ],
      },
      {
        title: "Wo die Grenzen liegen",
        paragraphs: [
          "Diese Online-Prüfung ist eine schnelle Vorprüfung und kein zertifizierter KoSIT-Validator. Die offizielle Konformitätsprüfung nutzt XSD-Schemata und Schematron-Regeln; sie kann weitere Detailregeln und Codelistenprüfungen enthalten. Für eine rechtsverbindliche Abnahme sollte Ihre XML zusätzlich mit der KoSIT-Validator-Konfiguration geprüft werden.",
          "Ebenfalls nicht geprüft werden die PDF/A-3-Konformität eines PDF-Umschlags und die Gültigkeit einer USt-IdNr. bei VIES. Die Prüfung ersetzt keine steuerliche Beratung.",
        ],
      },
      {
        title: "Typische Fehler, die Sie sofort sehen",
        paragraphs: [
          "Viele abgelehnte Rechnungen scheitern an formalen Kleinigkeiten. Der Validator macht sie sichtbar, bevor Sie die Rechnung versenden:",
        ],
        bullets: [
          "Buyer Reference (BT-10) fehlt oder ist leer",
          "Telefonnummer, E-Mail oder Ansprechpartner des Verkäufers fehlen",
          "Elektronische Adresse von Verkäufer oder Käufer fehlt",
          "Steuerbetrag passt nicht zur Summe der Positionen",
          "Falsche Steuerkategorie oder Steuersatz für die jeweilige Position",
        ],
      },
    ],
    steps: [
      "XRechnung-Datei auswählen oder per Drag-and-drop ablegen. Der Validator akzeptiert UBL- und CII-XML.",
      "Prüfbericht lesen: Fehler zuerst, danach Warnungen und bestandene Regeln.",
      "Fehler in Ihrer Rechnungssoftware korrigieren und die Datei erneut prüfen.",
    ],
    faqs: [
      {
        question: "Ist das eine offizielle KoSIT-Prüfung?",
        answer:
          "Nein. KlarRechnung führt eine eigene, transparente Vorprüfung im Browser durch. Die offizielle Konformitätsprüfung erfolgt mit dem KoSIT-Validator und seiner XRechnung-Konfiguration. Der Bericht nennt Regeln in Anlehnung an EN 16931 und XRechnung, ist aber kein Zertifikat.",
      },
      {
        question: "Welche Dateiformate werden unterstützt?",
        answer:
          "Unterstützt werden UBL-Rechnungen (Invoice) und CII-Rechnungen, wie sie für XRechnung und ZUGFeRD verwendet werden. UBL-Gutschriften (CreditNote) werden derzeit nicht ausgewertet; XRechnung 2.x wird als veraltet markiert.",
      },
      {
        question: "Warum wird meine gültige XRechnung mit Hinweisen angezeigt?",
        answer:
          "Hinweise sind keine Fehler. Sie weisen auf Punkte hin, die je nach Empfänger oder Einzelfall relevant sein können, etwa eine fehlende Straßenangabe oder eine Sonder-Rechnungsart. Zusätzlich können bestimmte Konstellationen wie Zu- und Abschläge nur eingeschränkt geprüft werden.",
      },
      {
        question: "Kann ich den Prüfbericht herunterladen?",
        answer:
          "Ja. Sie können den Bericht als JSON exportieren und die Ansicht über die Druckfunktion des Browsers ausgeben.",
      },
    ],
    related: ["xrechnung-generator", "xrechnung-viewer", "xrechnung-beispiel"],
    featured: true,
    badge: "Online",
  },
  {
    slug: "xrechnung-viewer",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ustg14b],
    name: "XRechnung Viewer",
    category: "xrechnung",
    icon: "Eye",
    title: "XRechnung Viewer – XML online anzeigen",
    description:
      "XRechnung-XML lesbar anzeigen: Rechnungsdaten, Positionen, Summen und Felder im Überblick. Mit JSON-Export und PDF-Vorschau, ohne Upload.",
    h1: "XRechnung Viewer – XML online lesen und anzeigen",
    lead:
      "XRechnung ist XML – für Menschen oft schwer zu lesen. Der Viewer wandelt die strukturierten Daten in eine verständliche Rechnungsansicht um und zeigt gleichzeitig, welches Feld welche Bedeutung hat. So erkennen Sie Rechnungsnummer, Positionen, Summen und Pflichtangaben auf einen Blick.",
    featureList: [
      "Lesbare Rechnungsvorschau aus XRechnung-XML",
      "Feldansicht mit Zuordnung zu den Rechnungsdaten",
      "Roh-XML, JSON-Export und PDF-Ausgabe",
      "Verarbeitung vollständig im Browser",
    ],
    sections: [
      {
        title: "Rechnungsdaten statt XML-Struktur",
        paragraphs: [
          "Der Viewer liest UBL- und CII-Rechnungen ein und bereitet die Daten als klassische Rechnungsansicht auf: Absender, Empfänger, Rechnungsdaten, Positionen, Steuerbeträge, Zahlungsdaten und Hinweise. Zusätzlich bleiben technische Details wie Steuerkategorie, Einheitencode und CustomizationID sichtbar.",
          "Die Vorschau ist kein PDF-Ersatz für die Buchhaltung, sondern eine schnelle Kontrolle. Sie sehen sofort, ob die richtige Rechnung, der richtige Empfänger und die erwarteten Positionen enthalten sind.",
        ],
      },
      {
        title: "Für welche Dateien der Viewer gedacht ist",
        paragraphs: [
          "Unterstützt werden XRechnung 3.0.2 (UBL und CII) sowie Rechnungen im EN-16931-Kontext. Bei CII-Dateien kann es sich auch um ZUGFeRD-/Factur-X-XML handeln. UBL-Gutschriften und Profile ohne Positionsdaten werden nicht vollständig dargestellt.",
          "Bei Rechnungen mit Zu- oder Abschlägen zeigt der Viewer einen Hinweis. Die dargestellten Summen stammen dann aus der Datei und können von einer einfachen Neuberechnung aus den Positionen abweichen.",
        ],
      },
      {
        title: "Was Sie mit den Daten tun können",
        paragraphs: [
          "Neben der visuellen Ansicht können Sie die Felder durchsuchen, die XML kopieren und die Rechnungsdaten als JSON herunterladen. Für die Weitergabe an Kolleginnen und Kollegen kann außerdem ein lesbares PDF erzeugt werden.",
          "Alle Schritte finden in Ihrem Browser statt. Die Rechnungsdatei wird nicht zu einem Server hochgeladen.",
        ],
      },
    ],
    steps: [
      "XRechnung-XML auswählen oder in das Dateifeld ziehen.",
      "Zwischen Rechnungsvorschau, Feldansicht und XML wechseln.",
      "PDF oder JSON herunterladen, wenn Sie die Daten weitergeben möchten.",
    ],
    faqs: [
      {
        question: "Kann ich eine XRechnung direkt als XML ansehen?",
        answer:
          "Ja. Der Viewer zeigt sowohl die lesbare Vorschau als auch das Roh-XML. Sie können das XML außerdem in die Zwischenablage kopieren.",
      },
      {
        question: "Werden meine Rechnungsdaten hochgeladen?",
        answer:
          "Nein. Das Einlesen, die Darstellung und der Export erfolgen vollständig clientseitig in Ihrem Browser.",
      },
      {
        question: "Warum werden einzelne Positionen oder Felder nicht angezeigt?",
        answer:
          "Manche CII-Profile (z. B. BASIC WL) enthalten keine vollständigen Positionsdaten. In solchen Fällen zeigt der Viewer nur die vorhandenen Daten an. Bei Rechnungen mit Zu- oder Abschlägen werden die Details nicht in jeder Ansicht abgebildet.",
      },
      {
        question: "Ist der Viewer für ZUGFeRD-PDFs geeignet?",
        answer:
          "Für ZUGFeRD-PDFs mit eingebetteter XML gibt es den separaten ZUGFeRD Viewer. Er extrahiert die XML aus dem PDF und zeigt sie hier ebenfalls an.",
      },
    ],
    related: ["xrechnung-validator", "xrechnung-lesen", "xrechnung-in-pdf-umwandeln"],
    featured: true,
    badge: "Beliebt",
  },
  {
    slug: "xrechnung-in-pdf-umwandeln",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ustg14b],
    name: "XRechnung in PDF umwandeln",
    category: "xrechnung",
    icon: "FileDown",
    title: "XRechnung in PDF umwandeln – kostenlos",
    description:
      "XRechnung XML als übersichtliches PDF ausgeben – optional mit eingebetteter XML und als PDF/A-3. Ohne Upload, ohne Anmeldung, direkt im Browser.",
    h1: "XRechnung in PDF umwandeln",
    lead:
      "Viele Empfänger möchten eine XRechnung schnell am Bildschirm oder auf Papier lesen. Wandeln Sie die XML in ein sauberes PDF um – auf Wunsch mit der Original-XML als Anhang, damit die maschinelle Verarbeitung erhalten bleibt.",
    featureList: [
      "XRechnung-XML wird mit einem Klick zum lesbaren PDF",
      "Optionale Einbettung der XML als PDF/A-3-Anhang",
      "Kein Upload, keine Speicherung",
      "PDF kann für interne Abstimmungen genutzt werden",
    ],
    sections: [
      {
        title: "XML lesbar machen, ohne die Daten zu verlieren",
        paragraphs: [
          "Der Konverter liest die XRechnung ein und überträgt Absender, Empfänger, Positionen, Steuern, Summen und Zahlungsdaten in eine klassische Rechnungsdarstellung. So können Sie die Rechnung prüfen, ohne sich durch XML-Elemente zu arbeiten.",
          "Ist die Option „XML einbetten“ aktiv, wird die Originaldatei als Anhang in ein PDF/A-3-Dokument übernommen. Ideal für die Ablage oder für Empfänger, die die Rechnung sowohl lesen als auch automatisiert weiterverarbeiten möchten.",
        ],
      },
      {
        title: "Wichtig für Rechnungen an öffentliche Auftraggeber",
        paragraphs: [
          "Für B2G-Rechnungen bleibt die XML-Datei das maßgebliche Format. Das PDF allein ist keine XRechnung und wird von vielen Portalen nicht als E-Rechnung akzeptiert. Auch mit eingebetteter XML kann das Portal eine separate XML-Datei verlangen – prüfen Sie die Einreichungsvorgaben Ihres Auftraggebers.",
          "Bei Rechnungen mit Zu- oder Abschlägen kann die PDF-Konvertierung derzeit nicht alle Positionsdetails vollständig abbilden. In diesem Fall zeigt der Konverter einen Hinweis an und sollte nicht als alleinige Ablage verwendet werden.",
        ],
      },
      {
        title: "PDF/A-3 und Datenschutz",
        paragraphs: [
          "Die erzeugten PDF-Dokumente werden mit eingebetteten Schriften erstellt und als PDF/A-3B ausgegeben. Die XML-Einbettung ändert nichts daran, dass die Verarbeitung vollständig in Ihrem Browser stattfindet.",
          "Der PDF-Anhang enthält die vollständige Rechnung. Geben Sie das Dokument deshalb nur an Empfänger weiter, die zur Verarbeitung berechtigt sind.",
        ],
      },
    ],
    steps: [
      "XRechnung-XML auswählen und im Viewer prüfen.",
      "Optional „XML einbetten“ aktivieren.",
      "PDF erzeugen, herunterladen und bei Bedarf weiterleiten.",
    ],
    faqs: [
      {
        question: "Ist das PDF eine gültige E-Rechnung?",
        answer:
          "Das PDF ist eine lesbare Darstellung. Die E-Rechnung liegt in der XML-Datei. Mit eingebetteter XML entsteht ein Hybrid-Dokument, das die maschinelle Verarbeitung ermöglicht. Ob ein Empfänger PDF oder XML bevorzugt, klären Sie bitte vor dem Versand.",
      },
      {
        question: "Kann ich die XML in das PDF einbetten?",
        answer:
          "Ja. Aktivieren Sie die Option „XML einbetten“. Das PDF wird dann als PDF/A-3-Dokument mit der XRechnung als Anhang erstellt.",
      },
      {
        question: "Werden Rechnungsdaten auf einem Server verarbeitet?",
        answer:
          "Nein. Die Umwandlung erfolgt vollständig in Ihrem Browser. Es werden keine Rechnungsdaten hochgeladen.",
      },
      {
        question: "Warum wird mein PDF nicht korrekt dargestellt?",
        answer:
          "Prüfen Sie, ob es sich um eine XRechnung 3.0.2 handelt und ob die Datei die Pflichtfelder enthält. Der Validator zeigt fehlende Angaben. Bei Rechnungen mit Zu- oder Abschlägen weisen wir auf die eingeschränkte Darstellung hin.",
      },
    ],
    related: ["xrechnung-viewer", "pdf-in-xrechnung-umwandeln", "xrechnung-validator"],
    featured: true,
  },
  {
    slug: "xrechnung-pruefen",
    updated: "2026-12-15",
    sources: [SOURCES.kositValidator, SOURCES.kositXrechnung, SOURCES.ustg14],
    name: "XRechnung prüfen",
    category: "xrechnung",
    icon: "ClipboardCheck",
    title: "XRechnung prüfen – Online-Check mit Bericht",
    description:
      "XRechnung online prüfen und verständliche Hinweise erhalten: Pflichtfelder, Steuern, Summen und Format. Kostenlos im Browser, ohne Anmeldung.",
    h1: "XRechnung prüfen – Online-Prüfung mit Bericht",
    lead:
      "Bevor eine XRechnung an Kunden, Behörden oder Portale geht, sollte sie auf formale Fehler geprüft werden. KlarRechnung prüft die XML-Datei direkt im Browser und erklärt jeden Befund – von der Buyer Reference bis zur Steuersumme.",
    featureList: [
      "Schnelle Vorprüfung vor dem Versand",
      "Klartext-Hinweise statt technischer Fehlercodes",
      "Funktioniert mit UBL- und CII-Rechnungen",
      "Keine Registrierung und kein Upload",
    ],
    sections: [
      {
        title: "Warum eine Prüfung vor dem Versand sinnvoll ist",
        paragraphs: [
          "E-Rechnungen werden maschinell verarbeitet. Schon eine fehlende Telefonnummer im Verkäuferkontakt oder eine leere Buyer Reference kann dazu führen, dass eine Rechnung abgelehnt oder manuell nachbearbeitet wird. Die Prüfung vor dem Versand vermeidet Rückfragen und Verzögerungen im Zahlungsprozess.",
          "Besonders bei Rechnungen an öffentliche Auftraggeber sind die Anforderungen streng. Die XRechnung baut auf EN 16931 auf und ergänzt deutsche Pflichtfelder. Unser Check deckt die wichtigsten formalen und rechnerischen Anforderungen ab.",
        ],
      },
      {
        title: "Was der Prüfbericht enthält",
        paragraphs: [
          "Der Bericht listet alle geprüften Regeln mit Status. Fehler werden zuerst angezeigt, danach Hinweise und bestandene Checks. Zu jedem Befund erhalten Sie eine Erklärung, was fehlt oder nicht zusammenpasst – etwa: „Die Summe der Steuergruppen entspricht nicht dem Gesamtsteuerbetrag.“",
        ],
        bullets: [
          "Format und Profilkennung der XRechnung",
          "Pflichtfelder von Rechnungssteller und Rechnungsempfänger",
          "Kontaktdaten und elektronische Adressen nach XRechnung",
          "Steuergruppen, Steuersätze und Rechenwege",
          "Zahlungsdaten, Fälligkeit und Regelangaben",
        ],
      },
      {
        title: "Prüfung mit Augenmaß",
        paragraphs: [
          "Nicht jede Auffälligkeit ist ein Fehler. Fehlende Straßenangaben oder Sonder-Rechnungsarten werden als Hinweis markiert. Für eine vollständige Konformitätsprüfung sollte die Datei zusätzlich durch den KoSIT-Validator laufen. Bei steuerlichen Fragen hilft Ihre Steuerberatung.",
        ],
      },
    ],
    steps: [
      "XRechnung-Datei ablegen oder auswählen.",
      "Fehler und Hinweise im Prüfbericht durchgehen.",
      "Datei korrigieren, erneut prüfen und anschließend versenden.",
    ],
    faqs: [
      {
        question: "Was kostet die XRechnung-Prüfung?",
        answer: "Die Prüfung ist kostenlos und ohne Anmeldung nutzbar. Es gibt keine versteckten Gebühren und keine Upload-Pflicht.",
      },
      {
        question: "Wird meine XML-Datei gespeichert?",
        answer: "Nein. Die Datei wird nur lokal in Ihrem Browser verarbeitet und nicht an einen Server übertragen.",
      },
      {
        question: "Erkennt der Check auch falsche Beträge?",
        answer:
          "Ja. Der Check vergleicht Positionssummen, Steuergruppen, Nettobetrag, Steuerbetrag, Bruttobetrag und fälligen Betrag. Bei Rechnungen mit Zu- oder Abschlägen ist die Prüfung eingeschränkt.",
      },
    ],
    related: ["xrechnung-validator", "xrechnung-beispiel", "rechnungspruefer"],
  },
  {
    slug: "xrechnung-lesen",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ustg14],
    name: "XRechnung lesen",
    category: "xrechnung",
    icon: "BookOpen",
    title: "XRechnung lesen – XML verständlich gemacht",
    description:
      "XRechnung XML ohne Fachwissen lesen: Rechnungsdaten, Positionen und Pflichtangaben verständlich aufbereitet. Mit PDF-Download und Feldansicht.",
    h1: "XRechnung lesen – XML verständlich gemacht",
    lead:
      "Sie haben eine XRechnung erhalten und möchten wissen, was darin steht? KlarRechnung liest die XML und zeigt Rechnungsnummer, Absender, Empfänger, Positionen, Steuern und Zahlungsdaten in verständlicher Form – ohne Fachkenntnisse in XML oder EN 16931.",
    featureList: [
      "Verständliche Rechnungsansicht",
      "Erklärung der wichtigsten Felder",
      "PDF- und JSON-Export",
      "Keine Installation, kein Upload",
    ],
    sections: [
      {
        title: "Was steht in meiner XRechnung?",
        paragraphs: [
          "Die XRechnung ist eine XML-Datei mit festen Datenfeldern. Der Viewer übersetzt diese Struktur in eine gewohnte Rechnungsdarstellung. Sie sehen auf einen Blick, wer wem welche Leistung berechnet, welche Steuersätze gelten und wann die Rechnung fällig wird.",
          "Die Feldansicht ergänzt die technische Perspektive: Wer die Rechnung weiterverarbeitet, erkennt dort unter anderem Profilkennung, Steuerkategorie, Einheitencode und Buyer Reference.",
        ],
      },
      {
        title: "Häufige Fragen beim Lesen",
        paragraphs: [
          "Die Leitweg-ID erscheint oft als Buyer Reference. Bei Behörden ist sie Teil der Rechnungsadressierung. Bei B2B-Rechnungen steht an dieser Stelle häufig eine Bestellnummer. Ein PDF-Leseprogramm allein kann XRechnung nicht immer sinnvoll darstellen; der Viewer löst dieses Problem.",
          "Manche Rechnungen enthalten Zu- oder Abschläge, die nicht in jeder Vorschau vollständig aufgelöst werden. Prüfen Sie in solchen Fällen die ausgewiesenen Gesamtsummen und gegebenenfalls die Originaldatei.",
        ],
      },
      {
        title: "Von der Datei zum archivierbaren PDF",
        paragraphs: [
          "Für die interne Ablage oder zur Abstimmung können Sie ein lesbares PDF erzeugen. Möchten Sie die maschinenlesbare Rechnung behalten, nutzen Sie den XRechnung-in-PDF-Konverter mit eingebetteter XML. Elektronische Rechnungen sollten Sie grundsätzlich im Originalformat und unverändert aufbewahren.",
        ],
      },
    ],
    steps: [
      "XRechnung-XML in den Viewer laden.",
      "Rechnungsvorschau und Feldansicht prüfen.",
      "Bei Bedarf PDF erzeugen oder JSON exportieren.",
    ],
    faqs: [
      {
        question: "Muss ich XRechnung-Dateien mit einem Spezialprogramm öffnen?",
        answer:
          "Nein. Der Online-Viewer liest die Datei im Browser. Für die Buchhaltung und Archivierung sollten Sie jedoch das Original-XML unverändert speichern.",
      },
      {
        question: "Kann ich eine XRechnung ausdrucken?",
        answer: "Ja. Erzeugen Sie ein lesbares PDF und drucken Sie dieses aus. Das XML bleibt die maßgebliche E-Rechnung.",
      },
      {
        question: "Warum fehlen technische Felder in der Vorschau?",
        answer:
          "Die Rechnungsvorschau zeigt die für die Rechnung relevanten Inhalte. Technische Angaben finden Sie zusätzlich in der Feldansicht und im XML.",
      },
    ],
    related: ["xrechnung-viewer", "xrechnung-validator", "xrechnung-beispiel"],
  },
  {
    slug: "xrechnung-beispiel",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.kositVersions],
    name: "XRechnung Beispiel",
    category: "xrechnung",
    icon: "FileText",
    title: "XRechnung Beispiel – XML & PDF zum Download",
    description:
      "XRechnung 3.0.2 Beispiel als UBL-XML und PDF: Standard, Kleinunternehmer und Reverse Charge. Mit Erklärungen und direktem Download.",
    h1: "XRechnung Beispiel – XML und PDF zum Download",
    lead:
      "Zum Ausprobieren, Lernen und Testen: Hier finden Sie vollständige XRechnung-3.0.2-Beispiele für eine Standardrechnung, eine Kleinunternehmerrechnung nach § 19 UStG und eine Rechnung mit Reverse Charge. Jedes Beispiel enthält XML, lesbares PDF und eine kurze Einordnung.",
    featureList: [
      "UBL-XML nach XRechnung 3.0.2",
      "PDF-Vorschau zu jedem Beispiel",
      "Szenarien: Standard, Kleinunternehmer, Reverse Charge",
      "Beispiele lokal prüfen und herunterladen",
    ],
    sections: [
      {
        title: "Drei Szenarien für den Einstieg",
        paragraphs: [
          "Die Beispiele verwenden fiktive Stammdaten und sind als Test- und Lernmaterial gedacht. Sie sind nicht für den Versand an echte Empfänger bestimmt. Die USt-IdNr., Anschriften und Bankdaten sind Beispieldaten.",
          "Das Standardbeispiel zeigt eine Rechnung mit zwei Steuersätzen. Die Kleinunternehmer-Variante enthält den Hinweis nach § 19 UStG und weist keine Umsatzsteuer aus. Die Reverse-Charge-Variante zeigt die Steuerschuldnerschaft des Leistungsempfängers mit einem französischen Kunden.",
        ],
      },
      {
        title: "Was Sie an den Dateien lernen können",
        paragraphs: [
          "Die XML-Dateien sind vollständige XRechnung-Rechnungen. Sie können sie in einem XML-Editor öffnen, mit dem KlarRechnung-Validator prüfen oder als Vorlage für Testdaten nutzen. Die PDF-Dateien zeigen, wie die maschinenlesbaren Daten für Menschen verständlich aufbereitet werden.",
          "Die Beispiele decken nicht alle Sonderfälle des Lebens ab. Insbesondere Gutschriften, Zu- und Abschläge, andere Währungen oder öffentliche Auftraggeber mit besonderen Portalvorgaben sind nicht enthalten.",
        ],
      },
      {
        title: "Eigene Rechnung erstellen",
        paragraphs: [
          "Möchten Sie Ihre eigene Rechnung als XRechnung erzeugen, nutzen Sie den XRechnung Generator. Dort tragen Sie Ihre Stammdaten ein, prüfen die Pflichtfelder und laden XML sowie PDF herunter. Vor dem Versand an Behörden prüfen Sie die Leitweg-ID und die Vorgaben des Portals.",
        ],
      },
    ],
    steps: [
      "Beispiel auswählen und die XML-Datei herunterladen oder im Validator laden.",
      "Im XRechnung Viewer die Positionen, Steuern und Summen nachvollziehen.",
      "Eigene Daten im Generator verwenden und das Ergebnis vor dem Versand prüfen.",
    ],
    faqs: [
      {
        question: "Sind die Beispieldateien echt?",
        answer:
          "Nein. Firmen, Anschriften, Steuernummern und Bankdaten sind frei erfunden. Die Dateien sind zum Testen und Lernen gedacht.",
      },
      {
        question: "Welche XRechnung-Version verwenden die Beispiele?",
        answer:
          "Die XML-Beispiele nutzen XRechnung 3.0.2 in der UBL-Syntax. Die Profilkennung entspricht der aktuellen 3.0-Kennung.",
      },
      {
        question: "Kann ich die Beispiele als Vorlage verwenden?",
        answer:
          "Ja, für Tests und eigene Übungen. Ersetzen Sie vor einer echten Nutzung alle Stammdaten, Rechnungsnummern und Bankdaten und prüfen Sie die Datei mit einem Validator.",
      },
    ],
    related: ["xrechnung-generator", "xrechnung-validator", "xrechnung-viewer"],
    featured: true,
    badge: "Download",
  },
  {
    slug: "db-xrechnung-generator",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ustg14],
    name: "DB XRechnung Generator",
    category: "xrechnung",
    icon: "TrainFront",
    title: "DB XRechnung Generator – Bahn-Rechnung",
    description:
      "XRechnung für die Deutsche Bahn erstellen – mit der Leitweg-ID DB992-90009-96, Pflichtfeldprüfung und XML-Download. Unabhängiges Tool.",
    h1: "DB XRechnung Generator",
    lead:
      "Erstellen Sie eine XRechnung für die Deutsche Bahn mit der von DB genannten Leitweg-ID DB992-90009-96. Das Tool führt Sie durch die Pflichtfelder und erzeugt die XML-Datei direkt im Browser – ohne Anmeldung und ohne Datenübertragung.",
    featureList: [
      "DB-Leitweg-ID DB992-90009-96 vorbelegt",
      "XRechnung 3.0.2 als UBL-XML",
      "Pflichtfeldprüfung und PDF-Vorschau",
      "Unabhängiges Werkzeug, kein Angebot der Deutschen Bahn AG",
    ],
    sections: [
      {
        title: "Welche Leitweg-ID gehört auf eine DB-Rechnung?",
        paragraphs: [
          "Die Deutsche Bahn verwendet nach eigenen Angaben für ihre deutschen Gesellschaften die Leitweg-ID DB992-90009-96. Sie ist bei DB nicht an ein Bundesportal angebunden, nutzt die Leitweg-ID aber als Pflichtfeld der XRechnung. Die Angabe stammt aus den DB-Hinweisen zur XRechnung und kann sich ändern.",
          "Prüfen Sie vor dem Versand die aktuellen Vorgaben im DB-Lieferantenportal. Das Feld „Buyer Reference“ ist bei uns mit dieser ID vorbelegt. Die elektronische Adresse des Empfängers (BT-49) ist davon zu unterscheiden und kann im Abschnitt „Elektronische Adressen“ angepasst werden.",
        ],
      },
      {
        title: "Was Sie für eine DB-Rechnung benötigen",
        paragraphs: [
          "Die Rechnung muss die Anforderungen der XRechnung 3.0.2 erfüllen. Dazu gehören vollständige Anschriften, Verkäuferkontakt, elektronische Adressen, Steuerkennung, Zahlungsdaten und die korrekte Summenbildung. Die DB kann zusätzlich eigene Vorgaben im Lieferantenportal machen, etwa zu Bestellreferenzen oder Anhängen.",
          "Die XRechnung ist für den Rechnungsversand bestimmt. Der Versandweg und die Registrierung im DB-Lieferantenportal bleiben Ihre Aufgabe. Dieses Tool ersetzt weder die DB-Vorgaben noch eine steuerliche Beratung.",
        ],
      },
      {
        title: "Unabhängiges Tool mit klarer Abgrenzung",
        paragraphs: [
          "KlarRechnung steht in keiner Verbindung zur Deutschen Bahn AG. Der Generator nutzt lediglich die öffentlich genannte Leitweg-ID und die offenen XRechnung-Standards. „DB XRechnung Generator“ ist eine Beschreibung für die Rechnungsstellung an die Deutsche Bahn, keine Produktbezeichnung der Bahn.",
        ],
      },
    ],
    steps: [
      "Eigene Rechnungsdaten und die Daten Ihrer DB-Gesellschaft eintragen.",
      "Die vorbelegte Leitweg-ID DB992-90009-96 und die elektronischen Adressen prüfen.",
      "XML erzeugen, mit dem Validator prüfen und über den vorgesehenen DB-Weg einreichen.",
    ],
    faqs: [
      {
        question: "Ist das der offizielle XRechnung-Generator der Deutschen Bahn?",
        answer:
          "Nein. Es handelt sich um ein unabhängiges Tool von KlarRechnung. Die DB betreibt eigene Lieferanten- und Rechnungsportale. Nutzen Sie für verbindliche Vorgaben die Informationen der Deutschen Bahn.",
      },
      {
        question: "Welche Leitweg-ID wird verwendet?",
        answer:
          "Vorbelegt ist DB992-90009-96. Die DB nennt diese ID in ihren Hinweisen zur XRechnung für ihre deutschen Gesellschaften. Bitte prüfen Sie die Aktualität im DB-Lieferantenportal.",
      },
      {
        question: "Kann ich die Rechnung im DB-Portal hochladen?",
        answer:
          "Laden Sie die XML-Datei entsprechend den Vorgaben des DB-Lieferantenportals hoch. Dieses Tool erstellt nur die Datei und ist nicht mit dem Portal verbunden.",
      },
    ],
    related: ["xrechnung-generator", "xrechnung-validator", "xrechnung-in-pdf-umwandeln"],
  },
];
