import type { ToolDefinition } from "../tool-types";
import { SOURCES } from "../sources";

export const COMPLIANCE_TOOLS: ToolDefinition[] = [
  {
    slug: "ust-id-validator",
    updated: "2026-12-15",
    sources: [SOURCES.vies, SOURCES.bzstUstId, SOURCES.ustg18e],
    name: "USt-ID Validator",
    category: "compliance",
    icon: "BadgeCheck",
    title: "USt-ID prüfen – Validator mit VIES-Abfrage",
    description:
      "Umsatzsteuer-Identifikationsnummer auf Format und Prüfziffer prüfen und optional live bei VIES abfragen. Für DE und EU – kostenlos.",
    h1: "USt-ID Validator – Umsatzsteuer-ID prüfen",
    lead:
      "Prüfen Sie eine Umsatzsteuer-Identifikationsnummer auf Format und Prüfziffer. Für deutsche USt-Ids wird die Prüfziffer nach ISO 7064 berechnet; anschließend können Sie die Nummer optional live bei VIES abfragen.",
    featureList: [
      "Formatprüfung für deutsche und EU-USt-Ids",
      "Prüfziffernberechnung für Deutschland",
      "Optionale Live-Abfrage bei VIES",
      "Keine dauerhafte Speicherung der Nummern",
    ],
    sections: [
      {
        title: "Format ist nicht Gleichbehandlung mit Gültigkeit",
        paragraphs: [
          "Die deutsche USt-IdNr. besteht aus dem Ländercode DE und neun Ziffern. Die letzte Ziffer ist eine Prüfziffer, die nach dem Verfahren ISO 7064, MOD 11,10 berechnet wird. Die Formatprüfung erkennt Zahlendreher und Tippfehler, sagt aber nichts darüber aus, ob die Nummer tatsächlich erteilt wurde oder aktiv ist.",
          "Die verbindliche Bestätigung erfolgt über die offiziellen Systeme: VIES für die EU-weite Registrierung und die qualifizierte Abfrage beim Bundeszentralamt für Steuern, die zusätzlich Name und Anschrift abgleichen kann.",
        ],
      },
      {
        title: "Was die VIES-Abfrage zeigt",
        paragraphs: [
          "VIES ist die Datenbank der Europäischen Kommission für Umsatzsteuer-Identifikationsnummern. Die Abfrage zeigt unter anderem, ob die Nummer aktuell als gültig geführt wird und seit wann. Für deutsche Nummern werden Name und Anschrift aus Datenschutzgründen häufig nicht oder nur eingeschränkt zurückgegeben.",
          "Die Live-Abfrage erfolgt auf unseren Server, der die Nummer an VIES weiterleitet. Die Nummer wird nicht dauerhaft gespeichert. Aus Gründen der Verfügbarkeit kann VIES vorübergehend nicht erreichbar sein; die Formatprüfung bleibt davon unabhängig nutzbar.",
        ],
      },
      {
        title: "Für Rechnungen und Verträge",
        paragraphs: [
          "Bei Reverse-Charge-Konstellationen und grenzüberschreitenden Rechnungen ist die USt-IdNr. des Vertragspartners ein zentrales Dokumentationsmerkmal. Bewahren Sie einen Nachweis über die Prüfung auf. Bei Zweifeln an der Gültigkeit sollten Sie eine qualifizierte Bestätigung einholen.",
        ],
      },
    ],
    steps: [
      "USt-IdNr. mit Ländercode eingeben, z. B. DE123456788.",
      "Format- und Prüfziffernergebnis ablesen.",
      "Optional die Live-Abfrage bei VIES starten.",
    ],
    faqs: [
      {
        question: "Was prüft der USt-ID Validator?",
        answer:
          "Er prüft das Format, bei deutschen Nummern die Prüfziffer und optional über VIES die aktuelle Registrierung. Die Prüfung ist keine Steuerberatung und kein Ersatz für eine qualifizierte Bestätigung.",
      },
      {
        question: "Ist die VIES-Abfrage rechtsverbindlich?",
        answer:
          "VIES bestätigt die Umsatzsteuer-Registrierung. Für eine qualifizierte Bestätigung mit Abgleich von Name und Anschrift ist das BZSt zuständig. Die VIES-Auskunft ist eine wichtige Dokumentation, aber keine Garantie für die steuerliche Beurteilung.",
      },
      {
        question: "Warum ist eine Nummer mit korrekter Prüfziffer bei VIES ungültig?",
        answer:
          "Die Prüfziffer ist nur eine mathematische Kontrolle. Eine Nummer kann formal korrekt sein und trotzdem nicht erteilt, inaktiv oder falsch sein. Umgekehrt kann VIES aus technischen Gründen vorübergehend keine Auskunft geben.",
      },
      {
        question: "Welche Länder werden unterstützt?",
        answer:
          "Die Formatprüfung ist für die EU-Mitgliedstaaten und Nordirland (XI) angelegt. Die Prüfziffer wird nur für Deutschland berechnet. Für alle Länder kann VIES die Registrierung prüfen.",
      },
    ],
    related: ["reverse-charge-checker", "iban-pruefen", "rechnungspruefer"],
    featured: true,
    badge: "VIES",
  },
  {
    slug: "reverse-charge-checker",
    updated: "2026-12-15",
    sources: [SOURCES.ustg13b, SOURCES.ustg14a],
    name: "Reverse-Charge-Checker",
    category: "compliance",
    icon: "ArrowLeftRight",
    title: "Reverse-Charge-Checker – § 13b UStG & EU",
    description:
      "Prüfen, ob bei Ihrer Rechnung Reverse Charge greift – nach Sitz, Leistungsart und Unternehmereigenschaft. Mit Hinweisen zur Rechnungsstellung.",
    h1: "Reverse-Charge-Checker für B2B-Rechnungen",
    lead:
      "Prüfen Sie, ob für Ihre Leistung die Steuerschuldnerschaft des Leistungsempfängers greift. Der Checker berücksichtigt Sitz von Leistungsempfänger und Leistungserbringer, Leistungsart und Unternehmereigenschaft – und zeigt, was auf der Rechnung stehen sollte.",
    featureList: [
      "Sitz und Leistungsart kombiniert prüfen",
      "Hinweise zur Rechnungsstellung nach § 13b UStG",
      "Reverse Charge für XRechnung und ZUGFeRD vorbereitet",
      "Keine Speicherung der Eingaben",
    ],
    sections: [
      {
        title: "Wann greift Reverse Charge?",
        paragraphs: [
          "Reverse Charge bedeutet: Nicht der Rechnungssteller schuldet die Umsatzsteuer, sondern der Leistungsempfänger. Im deutschen Recht ist die Steuerschuldnerschaft des Leistungsempfängers in § 13b UStG geregelt. Bei grenzüberschreitenden Dienstleistungen innerhalb der EU greift sie regelmäßig, wenn der Empfänger Unternehmer ist und die Leistung im Empfängerland steuerbar ist.",
          "Im Inland gilt Reverse Charge nicht pauschal für alle B2B-Leistungen. Sie kommt zum Beispiel bei Bauleistungen zwischen leistenden und empfangenden Bauunternehmern in Betracht. Für viele andere Inlandsleistungen bleibt es beim normalen Umsatzsteuerausweis.",
        ],
      },
      {
        title: "Was auf die Rechnung gehört",
        paragraphs: [
          "Bei Voraussetzungen des § 13b UStG wird keine Umsatzsteuer ausgewiesen. Die Rechnung enthält den Hinweis „Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG“ und in der Regel die USt-IdNr. des Empfängers. Bei EU-grenzüberschreitenden Dienstleistungen an Unternehmen schuldet der Empfänger die Steuer in seinem Land; die Rechnung enthält dann einen allgemeinen Reverse-Charge-Hinweis. In XRechnung und ZUGFeRD wird die Steuerkategorie AE mit einem Steuersatz von 0 % verwendet.",
          "Der Steuerbetrag wird nicht auf der Rechnung ausgewiesen; die Steuer entsteht beim Leistungsempfänger nach den dort geltenden Regeln. Die Rechnung muss den Leistungsempfänger eindeutig identifizieren.",
        ],
      },
      {
        title: "Grenzen des Checkers",
        paragraphs: [
          "Der Checker bildet typische Konstellationen ab und ist eine Orientierungshilfe. Er prüft keine Verträge, Ausnahmeregelungen, Bauleistungsbescheinigungen oder Detailfragen des Einzelfalls. Bei Unsicherheit sollten Sie steuerliche Beratung einholen.",
          "Die eingegebenen Daten werden nicht gespeichert. Die Prüfung erfolgt komplett in Ihrem Browser.",
        ],
      },
    ],
    steps: [
      "Ländersitz von Leistungserbringer und Leistungsempfänger wählen.",
      "Leistungsart und Unternehmereigenschaft des Empfängers angeben.",
      "Ergebnis und Rechnungshinweis ablesen und im Zweifel steuerlich prüfen lassen.",
    ],
    faqs: [
      {
        question: "Gilt Reverse Charge für alle B2B-Leistungen?",
        answer:
          "Nein. Innerhalb Deutschlands greift Reverse Charge nur in bestimmten, gesetzlich geregelten Fällen. Bei EU-grenzüberschreitenden Dienstleistungen an Unternehmer ist sie häufig anwendbar.",
      },
      {
        question: "Wer schuldet die Steuer?",
        answer:
          "In den Fällen des § 13b UStG der Leistungsempfänger. Der Rechnungssteller weist keine Umsatzsteuer aus, sondern den Hinweis auf die Steuerschuldnerschaft.",
      },
      {
        question: "Kann ich Reverse Charge in XRechnung und ZUGFeRD abbilden?",
        answer:
          "Ja. KlarRechnung unterstützt den Steuermodus Reverse Charge mit Kategorie AE, 0 % Steuersatz und dem gesetzlichen Hinweis.",
      },
      {
        question: "Ist der Checker eine Steuerberatung?",
        answer: "Nein. Er liefert eine erste Orientierung und ersetzt keine Einzelfallprüfung durch eine Steuerberatung.",
      },
    ],
    related: ["ust-id-validator", "xrechnung-generator", "rechnungspruefer"],
    featured: true,
  },
  {
    slug: "e-rechnung-pflicht-check",
    updated: "2026-12-15",
    sources: [SOURCES.ustg14, SOURCES.ustg27, SOURCES.ustdv33, SOURCES.ustdv34a],
    name: "E-Rechnung Pflicht Check",
    category: "compliance",
    icon: "CalendarClock",
    title: "E-Rechnung Pflicht Check – wer ab wann?",
    description:
      "Prüfen, ab wann Sie E-Rechnungen ausstellen müssen: nach Umsatz, Rechnungsjahr und Empfängertyp. Klarer Status mit Fristen und Quellen.",
    h1: "E-Rechnung Pflicht Check 2027/2028",
    lead:
      "Die E-Rechnungspflicht kommt in Deutschland gestaffelt. Der Check zeigt Ihnen nach derzeitiger Rechtslage, ab wann Ihr Unternehmen E-Rechnungen ausstellen muss und welche Pflichten beim Empfang bereits gelten.",
    featureList: [
      "Fristen für 2025 bis 2028 und danach",
      "Umsatzgrenze von 800.000 € im Vorjahr",
      "Unterscheidung B2B, B2C und B2G",
      "Empfangs- und Ausstellungspflicht getrennt",
    ],
    sections: [
      {
        title: "Empfangen seit 2025, ausstellen gestaffelt",
        paragraphs: [
          "Seit 1. Januar 2025 müssen Unternehmen E-Rechnungen im B2B-Bereich empfangen können. Für das Ausstellen galten und gelten Übergangsfristen: In den Jahren 2025 und 2026 dürfen Unternehmen noch Rechnungen auf Papier oder als PDF versenden. Ab 2027 verschärft sich die Pflicht für Unternehmen mit mehr als 800.000 € Gesamtumsatz im Vorjahr. Zum 1. Januar 2028 soll die Pflicht für alle übrigen Unternehmen greifen.",
          "Die Umsatzgrenze bezieht sich auf den Gesamtumsatz des Rechnungsstellers im Vorjahr. Für Rechnungen aus 2027 ist daher der Gesamtumsatz 2026 maßgeblich. Es kommt nicht auf den Umsatz des Empfängers an.",
        ],
      },
      {
        title: "Was als E-Rechnung gilt",
        paragraphs: [
          "Eine E-Rechnung ist eine Rechnung, die in einem strukturierten elektronischen Format erstellt, übermittelt und empfangen wird. Ein PDF ohne eingebettete strukturierte Daten ist keine E-Rechnung. Zulässige Formate sind unter anderem XRechnung und ZUGFeRD/Factur-X (EN 16931). Für öffentliche Auftraggeber ist die XRechnung der maßgebliche Standard.",
          "B2C-Rechnungen sind von der E-Rechnungspflicht nicht erfasst. Rechnungen an öffentliche Auftraggeber folgen eigenen Vorgaben und sind in der Regel als XRechnung zu übermitteln.",
        ],
      },
      {
        title: "Stand der Rechtslage",
        paragraphs: [
          "Die Angaben beruhen auf der Rechtslage und den Verlautbarungen des Bundesfinanzministeriums, Stand Dezember 2026. Steuerrecht kann sich ändern. Prüfen Sie vor Investitionen in Software und Prozesse die aktuelle Fassung des § 14 UStG und § 27 Abs. 38 UStG sowie die FAQ des BMF.",
          "Der Check ist eine Orientierungshilfe, keine Rechts- oder Steuerberatung.",
        ],
      },
    ],
    steps: [
      "Rechnungsjahr, Empfängertyp und Rolle auswählen.",
      "Bei B2B den Gesamtumsatz des Vorjahres eintragen.",
      "Status und nächste Schritte ablesen.",
    ],
    faqs: [
      {
        question: "Gilt die E-Rechnungspflicht auch für Kleinunternehmer?",
        answer:
          "Teilweise. Kleinunternehmer nach § 19 UStG müssen E-Rechnungen seit 2025 empfangen können. Vom Ausstellen sind sie nach § 34a UStDV ausgenommen: Sie dürfen weiterhin Papier- oder PDF-Rechnungen schreiben, eine E-Rechnung aber freiwillig ausstellen.",
      },
      {
        question: "Gilt die Pflicht für Rechnungen an Privatkunden?",
        answer: "Nein. B2C-Rechnungen sind nicht von der E-Rechnungspflicht erfasst.",
      },
      {
        question: "Was zählt zum Gesamtumsatz?",
        answer:
          "Der Gesamtumsatz im Sinne des Umsatzsteuerrechts. Für die 800.000-€-Grenze ist der Umsatz des Vorjahres beim Rechnungssteller maßgeblich. Klären Sie die genaue Abgrenzung mit Ihrer Steuerberatung.",
      },
      {
        question: "Reicht ein PDF als E-Rechnung?",
        answer:
          "Nein. Ein PDF ohne eingebettete strukturierte XML ist keine E-Rechnung. ZUGFeRD-PDFs mit CII-XML und XRechnung-XML sind strukturierte Formate.",
      },
      {
        question: "Was passiert, wenn ich die Pflicht verletze?",
        answer:
          "Die Nichteinhaltung kann zu steuerlichen und formalen Konsequenzen führen. Klären Sie Ihren konkreten Fall mit Ihrer Steuerberatung.",
      },
    ],
    related: ["e-rechnung-formatberater", "xrechnung-generator", "zugferd-pdf-erstellen"],
    featured: true,
    badge: "2027/2028",
  },
  {
    slug: "e-rechnung-formatberater",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ferdZugferd, SOURCES.ustg14],
    name: "E-Rechnung Formatberater",
    category: "compliance",
    icon: "Compass",
    title: "XRechnung oder ZUGFeRD? Formatberater",
    description:
      "In wenigen Fragen zum passenden E-Rechnungsformat: XRechnung, ZUGFeRD oder Peppol – mit Empfehlung und Umsetzungshinweisen.",
    h1: "E-Rechnung Formatberater",
    lead:
      "XRechnung, ZUGFeRD oder Peppol BIS? Die Wahl hängt von Empfänger, Übermittlungsweg und Ihren Prozessen ab. Beantworten Sie vier Fragen und erhalten Sie eine begründete Empfehlung.",
    featureList: [
      "Empfehlung für XRechnung, ZUGFeRD oder Peppol",
      "Berücksichtigt B2G, B2B, EU und B2C",
      "Hinweise zu Profil und Übermittlung",
      "Kostenlos und ohne Anmeldung",
    ],
    sections: [
      {
        title: "XRechnung, ZUGFeRD oder Peppol?",
        paragraphs: [
          "XRechnung ist eine reine XML-Rechnung und der deutsche Standard für B2G. ZUGFeRD/Factur-X ist eine hybride Rechnung: PDF plus eingebettete XML. Peppol BIS Billing ist ein XML-Format für die Übermittlung über das Peppol-Netzwerk und wird international eingesetzt.",
          "Alle drei bauen auf EN 16931 auf. Der Unterschied liegt im Format, im Übermittlungsweg und in den Anforderungen des Empfängers. Es gibt nicht „das eine“ richtige Format für alle Fälle.",
        ],
      },
      {
        title: "Die wichtigsten Entscheidungskriterien",
        paragraphs: [
          "Für öffentliche Auftraggeber ist die XRechnung meist gesetzt. Im B2B hängt es davon ab, ob Ihr Empfänger strukturierte Daten verarbeiten kann und ob Sie ein lesbares PDF mitliefern möchten. ZUGFeRD ist praktisch, wenn Empfänger unterschiedlich weit digitalisiert sind. Peppol lohnt sich vor allem bei automatisierten, grenzüberschreitenden Prozessen.",
          "Fragen Sie vor der Einführung beim Empfänger nach Format, Profil, Version und Übermittlungsweg. Ein falsch aufgesetztes Format kann zu manueller Nachbearbeitung führen.",
        ],
      },
      {
        title: "Technische Hinweise",
        paragraphs: [
          "XRechnung 3.0.2 ist die aktuelle Version und bleibt mindestens bis 31.07.2027 in Kraft. ZUGFeRD 2.6 und Factur-X 1.10 wurden im Dezember 2026 veröffentlicht und sollen ab Januar 2027 gelten. Für die meisten B2B-Rechnungen ist das Profil EN 16931 der passende Einstieg.",
        ],
      },
    ],
    steps: [
      "Empfängertyp und gewünschte Übermittlung auswählen.",
      "Fragen zu Prozess und Empfänger beantworten.",
      "Empfehlung mit nächsten Schritten erhalten.",
    ],
    faqs: [
      {
        question: "Welches Format ist für Behörden Pflicht?",
        answer: "In der Regel die XRechnung als XML. Ein PDF allein ist keine E-Rechnung. Prüfen Sie die Vorgaben des jeweiligen Portals.",
      },
      {
        question: "Ist ZUGFeRD auch für B2B geeignet?",
        answer: "Ja. ZUGFeRD/Factur-X ist ein anerkanntes hybrides Format und wird im B2B häufig eingesetzt. Der Empfänger muss es verarbeiten können.",
      },
      {
        question: "Brauche ich Peppol?",
        answer: "Nicht zwingend. Peppol ist ein Übermittlungsweg und kann die Zusammenarbeit mit europäischen Partnern erleichtern. Der Gesetzgeber schreibt keinen bestimmten Kanal vor.",
      },
    ],
    related: ["e-rechnung-pflicht-check", "xrechnung-generator", "zugferd-pdf-erstellen"],
    featured: true,
  },
  {
    slug: "rechnungspruefer",
    updated: "2026-12-15",
    sources: [SOURCES.ustg14, SOURCES.ustdv33],
    name: "Rechnungsprüfer",
    category: "compliance",
    icon: "ClipboardList",
    title: "Rechnungsprüfer – Pflichtangaben prüfen",
    description:
      "Rechnung auf Pflichtangaben, Steuersätze und Beträge prüfen. Klare Checkliste für Rechnungssteller und Buchhaltung nach § 14 UStG.",
    h1: "Rechnungsprüfer – Pflichtangaben nach § 14 UStG",
    lead:
      "Prüfen Sie eine Rechnung auf die Pflichtangaben nach § 14 UStG und auf rechnerische Stimmigkeit. Der Rechnungsprüfer erstellt eine Checkliste mit klaren Handlungshinweisen – für Rechnungssteller und Buchhaltung.",
    featureList: [
      "Check der Pflichtangaben nach § 14 UStG",
      "Prüfung von Steuerbetrag und Bruttosumme",
      "Sonderfälle Kleinunternehmer und Reverse Charge",
      "Ergebnis als JSON exportierbar",
    ],
    sections: [
      {
        title: "Was auf jede Rechnung gehört",
        paragraphs: [
          "§ 14 Abs. 4 UStG listet die Pflichtangaben auf: Name und Anschrift von Verkäufer und Käufer, Steuerkennung (USt-IdNr. oder Steuernummer), Rechnungsdatum, fortlaufende Rechnungsnummer, Menge und Art der Leistung, frühestmöglicher Leistungszeitpunkt, Entgelt, Steuersatz und Steuerbetrag sowie Hinweise bei Sonderfällen.",
          "Bei Kleinunternehmern nach § 19 UStG entfällt der Steuerausweis; stattdessen ist auf die Kleinunternehmerregelung hinzuweisen. Bei Reverse Charge entfällt die deutsche Umsatzsteuer ebenfalls; der Hinweis auf die Steuerschuldnerschaft des Leistungsempfängers wird benötigt.",
        ],
      },
      {
        title: "Formale und rechnerische Prüfung",
        paragraphs: [
          "Der Rechnungsprüfer verbindet eine Eingabemaske mit einer automatischen Prüfung. Sie tragen die wesentlichen Felder ein, bestätigen Pflichtangaben und erhalten eine Liste mit bestandenen, fehlenden oder zu prüfenden Punkten.",
          "Die Prüfung ist keine Steuerberatung und keine Rechtsprüfung. Sie kann keine Auskunft darüber geben, ob die abgerechnete Leistung tatsächlich erbracht wurde oder der Steuersatz materiell-rechtlich korrekt ist.",
        ],
      },
      {
        title: "Für Rechnungssteller und Empfänger",
        paragraphs: [
          "Rechnungssteller können den Check vor dem Versand nutzen. Die Buchhaltung kann erhaltene Rechnungen auf formale Mängel prüfen. Bei fehlenden Pflichtangaben drohen steuerliche Nachteile und Rückfragen – besonders wichtig sind USt-IdNr., Leistungsbeschreibung und Zeitpunkt der Leistung.",
        ],
      },
    ],
    steps: [
      "Rechnungsdaten, Beträge und Pflichtfelder in das Formular eintragen.",
      "Sonderfälle wie Kleinunternehmer oder Reverse Charge auswählen.",
      "Ergebnis prüfen, fehlende Angaben ergänzen und Checkliste exportieren.",
    ],
    faqs: [
      {
        question: "Was unterscheidet den Rechnungsprüfer vom XRechnung Validator?",
        answer:
          "Der Rechnungsprüfer prüft die inhaltlichen Pflichtangaben nach § 14 UStG in einer Eingabemaske. Der XRechnung Validator prüft technische XML-Dateien auf Format- und Rechenregeln.",
      },
      {
        question: "Kann ich eine PDF-Rechnung hochladen?",
        answer:
          "Der Rechnungsprüfer arbeitet mit einer Eingabemaske. Für PDFs mit eingebetteter XML nutzen Sie den ZUGFeRD Validator; für PDF-Textauslesung den PDF-in-XRechnung-Konverter.",
      },
      {
        question: "Prüft der Rechnungsprüfer die tatsächliche Steuerpflicht?",
        answer: "Nein. Er prüft formal die Angaben und die Rechenwege. Die materiell-rechtliche Beurteilung bleibt Ihrer Steuerberatung vorbehalten.",
      },
      {
        question: "Ist der Check kostenlos?",
        answer: "Ja. Die Nutzung ist kostenlos und ohne Anmeldung möglich.",
      },
    ],
    related: ["rechnungsfristen-rechner", "ust-id-validator", "xrechnung-validator"],
    featured: true,
  },
  {
    slug: "iban-pruefen",
    updated: "2026-12-15",
    sources: [SOURCES.bundesbankIban],
    name: "IBAN prüfen",
    category: "compliance",
    icon: "Landmark",
    title: "IBAN prüfen – kostenloser IBAN-Validator",
    description:
      "IBAN auf Aufbau und Prüfziffer prüfen und für die Rechnung formatieren. Für deutsche und europäische Konten – direkt im Browser.",
    h1: "IBAN prüfen",
    lead:
      "Prüfen Sie eine IBAN auf Aufbau, Länge und Prüfziffer, bevor Sie sie auf einer Rechnung oder in einem Zahlungsauftrag verwenden. KlarRechnung formatiert die IBAN zusätzlich in Vierergruppen.",
    featureList: [
      "Prüfung nach ISO 13616 (MOD 97)",
      "Unterstützung deutscher und europäischer IBANs",
      "Formatierung in Vierergruppen",
      "Keine Übertragung an einen Server",
    ],
    sections: [
      {
        title: "Aufbau und Prüfziffer",
        paragraphs: [
          "Eine IBAN beginnt mit dem zweistelligen Ländercode, gefolgt von zwei Prüfziffern und der nationalen Kontokennung. Die Länge hängt vom Land ab. Die Prüfziffer wird nach dem Modulo-97-Verfahren berechnet und erkennt die meisten Tippfehler und Zahlendreher.",
          "KlarRechnung entfernt Leerzeichen und Bindestriche, prüft die Länge für das jeweilige Land und berechnet die Prüfziffer. Die IBAN wird zusätzlich in Vierergruppen dargestellt, wie sie auf Rechnungen üblich ist.",
        ],
      },
      {
        title: "Was die Prüfung nicht leistet",
        paragraphs: [
          "Eine formal gültige IBAN bedeutet nicht, dass das Konto existiert, aktiv ist oder dem angegebenen Kontoinhaber gehört. Dafür ist eine Kontoverifikation oder eine Bestätigung durch die Bank erforderlich.",
          "Bei Überweisungen an unbekannte Empfänger sollten Sie die IBAN zusätzlich über einen zweiten Kanal prüfen. Ein korrektes Format schützt nicht vor Betrug oder falschen Kontodaten.",
        ],
      },
      {
        title: "Für Rechnungen und XRechnung",
        paragraphs: [
          "Die IBAN ist eine zentrale Zahlungsangabe. In der XRechnung wird sie im Zahlungsbereich übermittelt; bei Überweisungscodes 30 oder 58 ist sie erforderlich. KlarRechnung prüft die IBAN auch im XRechnung Generator und Validator.",
        ],
      },
    ],
    steps: [
      "IBAN eingeben oder einfügen.",
      "Ergebnis für Länge, Aufbau und Prüfziffer ablesen.",
      "Formatierte IBAN in Rechnung oder Zahlungsauftrag übernehmen.",
    ],
    faqs: [
      {
        question: "Welche IBANs werden unterstützt?",
        answer:
          "KlarRechnung prüft IBANs für Deutschland und viele europäische Länder. Die Ländertabelle umfasst die EU sowie unter anderem die Schweiz, Norwegen, das Vereinigte Königreich, Liechtenstein, Monaco und San Marino.",
      },
      {
        question: "Reicht die IBAN-Prüfung für eine sichere Überweisung?",
        answer: "Nein. Sie prüft nur die Formalität. Kontoinhaber und Kontobestand sollten bei neuen Empfängern zusätzlich verifiziert werden.",
      },
      {
        question: "Wird die IBAN gespeichert?",
        answer: "Nein. Die Prüfung erfolgt vollständig im Browser. Die IBAN wird nicht an KlarRechnung übertragen.",
      },
    ],
    related: ["ust-id-validator", "rechnung-erstellen", "rechnungspruefer"],
  },
  {
    slug: "gobd-aufbewahrungsrechner",
    updated: "2026-12-15",
    sources: [SOURCES.ao147, SOURCES.hgb257, SOURCES.ustg14b],
    name: "GoBD-Aufbewahrungsrechner",
    category: "compliance",
    icon: "Archive",
    title: "GoBD Aufbewahrung – Fristenrechner",
    description:
      "Aufbewahrungsfristen für Rechnungen, Buchungsbelege und Geschäftsunterlagen berechnen: 8, 10 oder 6 Jahre. Mit frühestem Löschdatum.",
    h1: "GoBD-Aufbewahrungsfristen berechnen",
    lead:
      "Berechnen Sie, wie lange Rechnungen, Buchungsbelege und Geschäftsunterlagen aufbewahrt werden müssen. Der Rechner nennt die Frist, das Ende der Aufbewahrung und den frühestmöglichen Löschtermin.",
    featureList: [
      "8 Jahre für Buchungsbelege und Rechnungen",
      "10 Jahre für Bücher und Jahresabschlüsse",
      "6 Jahre für Handelsbriefe",
      "Frühestes Löschdatum auf einen Blick",
    ],
    sections: [
      {
        title: "GoBD und gesetzliche Fristen",
        paragraphs: [
          "Die GoBD regeln, wie Bücher, Aufzeichnungen und Unterlagen ordnungsgemäß geführt und aufbewahrt werden. Sie enthalten selbst keine Fristen. Die konkreten Aufbewahrungsfristen ergeben sich aus § 147 AO und § 257 HGB sowie für Rechnungen aus § 14b UStG.",
          "Seit 2025 wurden die Fristen für Buchungsbelege von zehn auf acht Jahre verkürzt. Die neue Frist gilt für Unterlagen, deren Aufbewahrungsfrist am 31. Dezember 2024 noch nicht abgelaufen war. Für Bücher, Inventare, Jahresabschlüsse und Lageberichte bleibt es bei zehn Jahren.",
        ],
      },
      {
        title: "Welche Frist gilt für Rechnungen?",
        paragraphs: [
          "Rechnungen gelten grundsätzlich als Buchungsbelege. Für sie gilt die achtjährige Frist, sofern sie der Buchung zugrunde liegen. Handelsbriefe – etwa allgemeiner Geschäftsbriefverkehr – sind sechs Jahre aufzubewahren. Die Einordnung im Einzelfall sollte mit der Buchhaltung abgestimmt werden.",
          "Elektronische Rechnungen müssen in ihrem strukturierten Originalformat aufbewahrt werden. Ein ausgedrucktes PDF oder ein Papierausdruck genügt den GoBD-Anforderungen an elektronische Unterlagen nicht.",
        ],
      },
      {
        title: "Löschen erst nach Fristende",
        paragraphs: [
          "Die Frist beginnt mit dem Schluss des Kalenderjahres, in dem die Unterlage entstanden ist oder die Buchung vorgenommen wurde. Sie endet mit Ablauf des Jahres. Der früheste Löschtermin ist der 1. Januar des Folgejahres.",
          "Der Rechner ist eine Orientierung. Prüfen Sie vor einer Löschung, ob Aufbewahrungspflichten aus anderen Rechtsgründen, Verträgen oder laufenden Verfahren bestehen.",
        ],
      },
    ],
    steps: [
      "Unterlagenart und Jahr auswählen.",
      "Frist und Ende der Aufbewahrung ablesen.",
      "Frühesten Löschtermin vormerken und im Löschkonzept dokumentieren.",
    ],
    faqs: [
      {
        question: "Gelten für Rechnungen 8 oder 10 Jahre?",
        answer:
          "Rechnungen als Buchungsbelege fallen in der Regel unter die achtjährige Frist für Buchungsbelege. Bücher, Jahresabschlüsse und Inventare bleiben 10 Jahre aufzubewahren. Die Einordnung sollte im Einzelfall geprüft werden.",
      },
      {
        question: "Gilt die Verkürzung rückwirkend?",
        answer:
          "Die verkürzte Frist gilt für Unterlagen, deren Aufbewahrungsfrist am 31. Dezember 2024 noch nicht abgelaufen war. Prüfen Sie bei Altunterlagen den konkreten Einzelfall.",
      },
      {
        question: "Muss ich E-Rechnungen als XML aufbewahren?",
        answer:
          "Ja. Elektronische Rechnungen sind im maschinenlesbaren Originalformat aufzubewahren. Ein PDF ohne XML ist kein Ersatz, wenn die E-Rechnung im Original XML vorlag.",
      },
      {
        question: "Was passiert, wenn ich zu früh lösche?",
        answer: "Das kann bußgeld- und steuerrechtliche Folgen haben. Löschen Sie Unterlagen erst nach Ablauf der Frist und nach Prüfung weiterer Aufbewahrungsgründe.",
      },
    ],
    related: ["rechnungsfristen-rechner", "rechnungsnummer-generator", "rechnungspruefer"],
    featured: true,
  },
];
