import type { ToolDefinition } from "../tool-types";
import { SOURCES } from "../sources";

export const RECHNUNG_TOOLS: ToolDefinition[] = [
  {
    slug: "mehrwertsteuer-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg12, SOURCES.ustg14],
    name: "Mehrwertsteuer-Rechner",
    category: "rechnung",
    icon: "Calculator",
    title: "Mehrwertsteuer-Rechner 19 %, 7 %, 0 %",
    description:
      "Mehrwertsteuer berechnen: Netto zu Brutto oder Brutto zu Netto mit 19 %, 7 % und 0 %. Sofort mit Formel, Beträgen und Rundung.",
    h1: "Mehrwertsteuer-Rechner",
    lead:
      "Berechnen Sie Mehrwertsteuer für netto oder brutto – mit 19 %, 7 % oder 0 %. Der Rechner zeigt Nettobetrag, Steuerbetrag und Bruttobetrag sowie die verwendete Formel, damit Sie das Ergebnis in Angebot oder Rechnung übernehmen können.",
    featureList: [
      "Netto → Brutto und Brutto → Netto",
      "Steuersätze 19 %, 7 % und 0 %",
      "Kaufmännische Rundung auf zwei Nachkommastellen",
      "Formel und Rechenweg werden angezeigt",
    ],
    sections: [
      {
        title: "Netto, Steuer und Brutto",
        paragraphs: [
          "Aus einem Nettobetrag ergibt sich die Umsatzsteuer durch Multiplikation mit dem Steuersatz. Der Bruttobetrag ist Netto plus Steuer. Für die Rückrechnung vom Bruttobetrag wird der Nettobetrag durch 1 plus Steuersatz geteilt.",
          "Der Rechner rundet auf zwei Nachkommastellen. Bei mehreren Rechnungspositionen kann die Rundung je Position zu kleinen Abweichungen gegenüber der Summenberechnung führen. Für Rechnungen mit mehreren Positionen nutzen Sie den Netto-Brutto-Rechner.",
        ],
      },
      {
        title: "Wann 19 %, 7 % oder 0 %?",
        paragraphs: [
          "Der Regelsteuersatz beträgt 19 %. Der ermäßigte Steuersatz von 7 % gilt unter anderem für bestimmte Lebensmittel, Bücher, Zeitungen und ausgewählte Verkehrsleistungen. Welcher Satz konkret anzuwenden ist, hängt von der Leistung und den Umständen ab.",
          "0 % bedeutet nicht automatisch dasselbe. Es kann sich um eine steuerfreie Leistung, eine nicht im Inland steuerbare Leistung oder um einen Nullsatz handeln. Die Unterscheidung ist für die Rechnung und die Vorsteuer wichtig.",
        ],
      },
      {
        title: "Beispiele für die Anwendung",
        paragraphs: [
          "Bei einem Nettobetrag von 1.000,00 € und 19 % beträgt die Steuer 190,00 €, der Bruttobetrag 1.190,00 €. Bei 7 % sind es 70,00 € Steuer und 1.070,00 € brutto. Bei einem Bruttobetrag von 119,00 € und 19 % ergibt sich ein Netto von 100,00 €.",
        ],
      },
    ],
    steps: [
      "Zwischen Netto- und Bruttobetrag als Ausgangswert wählen.",
      "Betrag und Steuersatz festlegen.",
      "Nettobetrag, Steuerbetrag und Bruttobetrag ablesen.",
    ],
    faqs: [
      {
        question: "Wie berechne ich Brutto aus Netto?",
        answer: "Brutto = Netto × (1 + Steuersatz). Bei 19 % multiplizieren Sie mit 1,19, bei 7 % mit 1,07.",
      },
      {
        question: "Wie berechne ich Netto aus Brutto?",
        answer: "Netto = Brutto / (1 + Steuersatz). Bei 19 % teilen Sie den Bruttobetrag durch 1,19.",
      },
      {
        question: "Warum gibt es drei Steuersätze?",
        answer:
          "Deutschland kennt den Regelsteuersatz von 19 %, den ermäßigten Satz von 7 % und Fälle ohne Steuer (0 %). Die Zuordnung hängt von der konkreten Leistung ab und sollte im Zweifel steuerlich geprüft werden.",
      },
      {
        question: "Wird der Rechner für Rechnungen mit mehreren Positionen empfohlen?",
        answer:
          "Für einzelne Beträge ist der Mehrwertsteuer-Rechner gedacht. Bei mehreren Positionen mit gemischten Steuersätzen nutzen Sie den Netto-Brutto-Rechner, der je Position rundet.",
      },
    ],
    related: ["netto-brutto-rechner", "rechnung-erstellen", "skonto-rechner"],
    featured: true,
    badge: "Rechner",
  },
  {
    slug: "netto-brutto-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg12, SOURCES.ustg14],
    name: "Netto-Brutto-Rechner",
    category: "rechnung",
    icon: "Percent",
    title: "Netto-Brutto-Rechner für Rechnungen",
    description:
      "Netto, Umsatzsteuer und Brutto für mehrere Rechnungspositionen berechnen – mit 19 %, 7 % und 0 %. Inklusive Summen und Rundung.",
    h1: "Netto-Brutto-Rechner für Rechnungen",
    lead:
      "Berechnen Sie Netto, Steuer und Brutto für eine ganze Rechnung mit mehreren Positionen. Jede Position kann einen eigenen Steuersatz haben; die Summen werden kaufmännisch gerundet und für die Rechnungsstellung zusammengefasst.",
    featureList: [
      "Mehrere Positionen mit 19 %, 7 % und 0 %",
      "Rundung je Position, Summen nach Steuersatz",
      "Netto-, Steuer- und Bruttosummen",
      "Geeignet für Angebote und Rechnungsentwürfe",
    ],
    sections: [
      {
        title: "Mehrere Positionen mit gemischten Steuersätzen",
        paragraphs: [
          "Gerade im Handel und bei gemischten Leistungen kommen unterschiedliche Steuersätze auf einer Rechnung vor. Der Rechner berechnet jede Position einzeln und gruppiert die Steuer anschließend nach Satz. So sehen Sie, wie viel Umsatzsteuer auf 19-%-Umsätze und wie viel auf 7-%-Umsätze entfällt.",
          "Die Berechnung folgt der üblichen Rechnungslogik: Positionsbetrag = Menge × Einzelpreis, gerundet auf Cent. Die Steuer wird je Steuergruppe auf Cent gerundet.",
        ],
      },
      {
        title: "Wichtig für die Rechnungsstellung",
        paragraphs: [
          "Für die Rechnung müssen Nettoentgelt, Steuerbetrag und Bruttobetrag nachvollziehbar sein. Der Rechner liefert die Zahlen, ersetzt aber nicht die Prüfung der Steuerpflicht. Bei 0 % muss erkennbar sein, ob eine Steuerbefreiung oder ein Nullsatz vorliegt.",
          "Wenn Sie Skonto oder andere Zu- und Abschläge gewähren, müssen diese zusätzlich in die Rechnung einfließen. Der Netto-Brutto-Rechner bildet diese nicht ab.",
        ],
      },
      {
        title: "Typische Anwendungsfälle",
        paragraphs: [
          "Nutzen Sie den Rechner für Angebote, interne Kalkulationen oder zur Kontrolle einer bestehenden Rechnung. Möchten Sie direkt eine fertige Rechnung als PDF oder XRechnung erzeugen, wechseln Sie zum Rechnungsgenerator.",
        ],
      },
    ],
    steps: [
      "Positionen mit Menge, Einzelpreis und Steuersatz anlegen.",
      "Berechnete Positionssummen und Steuergruppen kontrollieren.",
      "Netto, Steuer und Brutto in Angebot oder Rechnung übernehmen.",
    ],
    faqs: [
      {
        question: "Was ist der Unterschied zum Mehrwertsteuer-Rechner?",
        answer:
          "Der Mehrwertsteuer-Rechner rechnet einen einzelnen Betrag um. Der Netto-Brutto-Rechner verarbeitet mehrere Positionen mit unterschiedlichen Sätzen und zeigt die Steuergruppen.",
      },
      {
        question: "Wird je Position oder auf die Summe gerundet?",
        answer:
          "KlarRechnung rundet jeden Positionsbetrag auf Cent und die Steuer je Steuergruppe. Das entspricht der üblichen Rechnungspraxis und vermeidet Rundungsdifferenzen.",
      },
      {
        question: "Kann ich 0 % für steuerfreie Leistungen verwenden?",
        answer:
          "Ja. 0 % ist für steuerfreie oder nicht steuerbare Leistungen möglich. Auf der späteren Rechnung muss der Grund ausgewiesen sein, sofern eine Steuerbefreiung vorliegt.",
      },
    ],
    related: ["mehrwertsteuer-rechner", "skonto-rechner", "rechnung-erstellen"],
  },
  {
    slug: "kleinunternehmer-rechnung-generator",
    updated: "2026-12-15",
    sources: [SOURCES.ustg19, SOURCES.ustdv34a, SOURCES.ustg14],
    name: "Kleinunternehmer-Rechnung",
    category: "rechnung",
    icon: "ReceiptText",
    title: "Kleinunternehmer-Rechnung Generator (§ 19)",
    description:
      "Kleinunternehmer-Rechnung nach § 19 UStG als PDF und optional als XRechnung erstellen. Mit Hinweis auf Steuerbefreiung und ohne Umsatzsteuer.",
    h1: "Kleinunternehmer-Rechnung erstellen",
    lead:
      "Erstellen Sie eine Rechnung als Kleinunternehmer nach § 19 UStG: ohne Umsatzsteuer, mit dem gesetzlichen Hinweis und auf Wunsch als XRechnung. Die Rechnung enthält alle wesentlichen Pflichtangaben und kann als PDF heruntergeladen werden.",
    featureList: [
      "Hinweis nach § 19 UStG wird automatisch ergänzt",
      "Keine Umsatzsteuer, Netto = Brutto",
      "PDF und optional XRechnung 3.0.2",
      "Pflichtfeldprüfung inklusive Verkäuferidentifikation",
    ],
    sections: [
      {
        title: "Was eine Kleinunternehmerrechnung enthalten muss",
        paragraphs: [
          "Auch Kleinunternehmer müssen Rechnungen mit den Pflichtangaben nach § 14 UStG ausstellen. Dazu gehören Name und Anschrift von Verkäufer und Käufer, Rechnungsnummer, Rechnungsdatum, Leistungsbeschreibung, Leistungsdatum, Entgelt und die Steuerkennung. Statt Umsatzsteuer wird der Hinweis auf die Nichtberechnung nach § 19 UStG aufgenommen.",
          "Die Grenzen der Kleinunternehmerregelung liegen seit 2025 bei 25.000 € Gesamtumsatz im Vorjahr und 100.000 € im laufenden Kalenderjahr. Die Rechnung selbst ist davon unabhängig: Sie muss auch als Kleinunternehmer formal korrekt sein.",
        ],
      },
      {
        title: "Kleinunternehmer und E-Rechnung",
        paragraphs: [
          "Auch Kleinunternehmer müssen E-Rechnungen seit 2025 empfangen können. Vom Ausstellen sind sie nach § 34a UStDV ausgenommen und dürfen weiterhin Papier- oder PDF-Rechnungen schreiben. Eine E-Rechnung ist freiwillig möglich. Für Rechnungen an Behörden ist die XRechnung in der Regel trotzdem erforderlich.",
          "XRechnung verlangt zusätzliche Felder. Ohne USt-IdNr. kann die XRechnung nur erstellt werden, wenn eine Verkäufer-ID oder eine Register-ID (z. B. Handelsregisternummer) vorhanden ist. Prüfen Sie Ihre Angaben vor dem Export.",
        ],
      },
      {
        title: "Steuernummer oder USt-IdNr.?",
        paragraphs: [
          "Kleinunternehmer haben häufig eine Steuernummer statt einer USt-IdNr. Für die XRechnung wird die Steuernummer als Steuerkennung des Verkäufers verwendet. Zusätzlich muss die Rechnung den Verkäufer eindeutig identifizierbar machen. Ist beides nicht vorhanden, kann die XML nicht XRechnung-konform erzeugt werden – das Tool weist darauf hin.",
        ],
      },
    ],
    steps: [
      "Verkäufer- und Käuferdaten eintragen. Der Steuermodus ist auf § 19 UStG festgelegt.",
      "Positionen und Entgelt ohne Umsatzsteuer erfassen.",
      "PDF herunterladen und optional die XRechnung als XML erzeugen.",
    ],
    faqs: [
      {
        question: "Muss ich als Kleinunternehmer E-Rechnungen ausstellen?",
        answer:
          "Nein, nach § 34a UStDV sind Kleinunternehmer von der Pflicht zur Ausstellung ausgenommen. Sie dürfen E-Rechnungen aber freiwillig ausstellen. Empfangen müssen Sie E-Rechnungen seit 2025, und für Rechnungen an Behörden ist die XRechnung oft erforderlich.",
      },
      {
        question: "Darf ich Umsatzsteuer ausweisen?",
        answer:
          "Als Kleinunternehmer nach § 19 UStG weisen Sie keine Umsatzsteuer aus. Wenn Sie Umsatzsteuer ausweisen, gilt das nicht automatisch als Option; klären Sie den Wechsel zur Regelbesteuerung mit Ihrer Steuerberatung.",
      },
      {
        question: "Warum wird meine XRechnung als nicht konform angezeigt?",
        answer:
          "Häufig fehlt eine Verkäufer-ID oder Register-ID. Die XRechnung verlangt neben der Steuerkennung eine eindeutige Identifikation des Verkäufers sowie elektronische Adressen und Kontaktdaten.",
      },
      {
        question: "Kann ich die Rechnung als PDF aufbewahren?",
        answer:
          "Ja. Bewahren Sie Rechnungen und Unterlagen nach den gesetzlichen Fristen auf. Für E-Rechnungen sollten Sie das Original-XML archivieren.",
      },
    ],
    related: ["kleinunternehmer-grenze-rechner", "rechnung-erstellen", "e-rechnung-pflicht-check"],
    featured: true,
    badge: "§ 19 UStG",
  },
  {
    slug: "kleinunternehmer-grenze-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg19, SOURCES.ustdv34a],
    name: "Kleinunternehmer-Grenze",
    category: "rechnung",
    icon: "Gauge",
    title: "Kleinunternehmer-Grenze Rechner – 25.000 €",
    description:
      "Prüfen, ob die Kleinunternehmerregelung nach § 19 UStG greift: mit Vorjahresumsatz und laufendem Umsatz. 25.000 € und 100.000 €.",
    h1: "Kleinunternehmer-Grenze prüfen",
    lead:
      "Die Kleinunternehmerregelung hängt an zwei Grenzen: dem Gesamtumsatz des Vorjahres und dem laufenden Kalenderjahr. Der Rechner zeigt, ob Ihre Angaben innerhalb der Grenzen liegen und wie viel Spielraum bleibt.",
    featureList: [
      "Prüfung der 25.000-€- und 100.000-€-Grenzen",
      "Restspielraum für das laufende Jahr",
      "Hinweise zu Gründung und Überschreitung",
      "Keine Anmeldung erforderlich",
    ],
    sections: [
      {
        title: "Die beiden Grenzen seit 2025",
        paragraphs: [
          "Nach § 19 UStG gilt die Kleinunternehmerregelung, wenn der Gesamtumsatz im vorangegangenen Kalenderjahr 25.000 € nicht überschritten hat und im laufenden Kalenderjahr 100.000 € nicht überschreitet. Maßgeblich ist der Gesamtumsatz, der nach § 19 Abs. 2 UStG bestimmte Umsätze nicht enthält.",
          "Die Grenzen wurden zum 1. Januar 2025 angehoben. Für den Start eines Unternehmens ist das Vorjahr mit 0 € anzusetzen, sodass die 100.000-€-Grenze im ersten Jahr maßgeblich ist.",
        ],
      },
      {
        title: "Was passiert beim Überschreiten?",
        paragraphs: [
          "Wird die 25.000-€-Grenze im Vorjahr überschritten, ist die Kleinunternehmerregelung im laufenden Jahr nicht mehr anwendbar. Überschreiten Sie die 100.000-€-Grenze im laufenden Jahr, ist die Regelung ebenfalls nicht mehr anwendbar. Für die betroffenen Umsätze kann Umsatzsteuer anfallen; die genaue Behandlung sollte steuerlich geklärt werden.",
          "Der Rechner ist eine Orientierungshilfe. Umsatzgrenzen, Sonderregeln und die tatsächliche Steuerpflicht hängen vom Einzelfall ab. Konsultieren Sie bei Grenzfällen Ihre Steuerberatung.",
        ],
      },
      {
        title: "Gesamtumsatz ist nicht gleich Umsatz",
        paragraphs: [
          "Der Gesamtumsatz nach § 19 Abs. 2 UStG umfasst nicht alle Einnahmen. Bestimmte Umsätze bleiben außer Betracht. Für die Prüfung sollten Sie den steuerlich maßgeblichen Gesamtumsatz verwenden, nicht den bankmäßigen Umsatz oder Gewinn.",
        ],
      },
    ],
    steps: [
      "Gesamtumsatz des Vorjahres eintragen.",
      "Aktuellen oder erwarteten Gesamtumsatz des laufenden Jahres eintragen.",
      "Status und verbleibenden Spielraum ablesen.",
    ],
    faqs: [
      {
        question: "Gelten die 25.000 € und 100.000 € auch 2026?",
        answer:
          "Ja. Die seit 2025 geltenden Grenzen werden für 2026 fortgeführt. Prüfen Sie bei Gesetzesänderungen die tagesaktuelle Rechtslage.",
      },
      {
        question: "Was zählt zum Gesamtumsatz?",
        answer:
          "Der Gesamtumsatz nach § 19 Abs. 2 UStG. Bestimmte Umsätze sind ausgenommen. Die bankmäßigen Einnahmen sind nicht automatisch identisch.",
      },
      {
        question: "Was passiert, wenn ich die Grenze überschreite?",
        answer:
          "Die Kleinunternehmerregelung ist dann nicht mehr anwendbar. Lassen Sie steuerlich prüfen, ab welchem Umsatz Umsatzsteuer anfällt und ob eine Option zur Regelbesteuerung sinnvoll ist.",
      },
    ],
    related: ["kleinunternehmer-rechnung-generator", "e-rechnung-pflicht-check", "mehrwertsteuer-rechner"],
    featured: true,
  },
  {
    slug: "skonto-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg17],
    name: "Skonto-Rechner",
    category: "rechnung",
    icon: "PiggyBank",
    title: "Skonto-Rechner – Ersparnis & Jahreszins",
    description:
      "Skonto berechnen: Rechnungsbetrag, Skontosatz und Zahlungsdatum. Mit Ersparnis, Zahlbetrag und effektivem Jahreszins des Skontos.",
    h1: "Skonto-Rechner",
    lead:
      "Berechnen Sie, wie viel Sie bei frühzeitiger Zahlung sparen und welchem effektiven Jahreszins das Skonto entspricht. Der Rechner zeigt Ersparnis, Zahlbetrag und die annualisierte Verzinsung.",
    featureList: [
      "Skonto auf Bruttobetrag berechnen",
      "Zahlbetrag und Ersparnis",
      "Effektiver Jahreszins des Skontos",
      "Hinweis zur Skontofrist",
    ],
    sections: [
      {
        title: "Skonto als Preisnachlass für schnelle Zahlung",
        paragraphs: [
          "Skonto ist ein Preisnachlass, den der Rechnungssteller für die Zahlung innerhalb einer kurzen Frist gewährt. Üblich sind beispielsweise 2 % Skonto bei Zahlung innerhalb von 10 Tagen. Der Skontosatz wird in der Regel auf den Bruttobetrag angewendet, sofern nichts anderes vereinbart ist.",
          "Für den Rechnungsempfänger stellt sich die Frage, ob sich frühe Zahlung lohnt – oder ob das Skonto teurer ist als eine Zwischenfinanzierung. Der effektive Jahreszins macht Angebote vergleichbar.",
        ],
      },
      {
        title: "Effektiver Jahreszins des Skontos",
        paragraphs: [
          "Der Skonto-Jahreszins setzt die Ersparnis ins Verhältnis zum tatsächlich gezahlten Betrag und annualisiert den Zeitgewinn bis zur regulären Fälligkeit. KlarRechnung rechnet mit 360 Tagen und der Differenz zwischen Skontofrist und Zahlungsziel.",
          "Vereinfacht: Jahreszins = (Skonto / Zahlbetrag) × 360 / (Tage bis zur Fälligkeit − Skontotage). Das Ergebnis ist besonders hoch, wenn die Skontofrist kurz und das Zahlungsziel weit entfernt ist.",
        ],
      },
      {
        title: "Was der Rechner nicht leistet",
        paragraphs: [
          "Der Rechner bildet keine individuellen Vereinbarungen ab, etwa ein Skonto nur auf Teilbeträge oder eine Staffelung. Prüfen Sie die konkrete Rechnung und die vereinbarten Zahlungsbedingungen. Umsatzsteuerliche Behandlung und Buchung klären Sie mit Ihrer Buchhaltung.",
        ],
      },
    ],
    steps: [
      "Bruttorechnungsbetrag, Skontosatz und Skontofrist eingeben.",
      "Fälligkeitsdatum und tatsächliches Zahlungsdatum festlegen.",
      "Ersparnis, Zahlbetrag und effektiven Jahreszins ablesen.",
    ],
    faqs: [
      {
        question: "Wird Skonto auf Netto oder Brutto berechnet?",
        answer:
          "Üblicherweise auf den Bruttobetrag, wenn die Vereinbarung nichts anderes vorsieht. Der Rechner verwendet den Bruttobetrag.",
      },
      {
        question: "Was ist ein üblicher Skontosatz?",
        answer:
          "Es gibt keinen gesetzlichen Standardsatz. 2 % bei 10 Tagen oder 3 % bei 14 Tagen sind verbreitet. Entscheidend ist die Vereinbarung.",
      },
      {
        question: "Wie wird der effektive Jahreszins berechnet?",
        answer:
          "Er setzt die Skontoersparnis ins Verhältnis zum tatsächlich gezahlten Betrag und annualisiert den Zeitraum zwischen Skontofrist und Fälligkeit mit 360 Tagen.",
      },
    ],
    related: ["mehrwertsteuer-rechner", "rechnungsfristen-rechner", "mahngebuehren-rechner"],
  },
  {
    slug: "mahngebuehren-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.bgb286, SOURCES.bgb288, SOURCES.bundesbankBasiszins],
    name: "Mahngebühren-Rechner",
    category: "rechnung",
    icon: "Timer",
    title: "Mahngebühren & Verzugszinsen berechnen",
    description:
      "Verzugszinsen und 40-€-Pauschale für offene Rechnungen berechnen. Für Verbraucher und Unternehmen mit aktuellem Basiszinssatz.",
    h1: "Mahngebühren-Rechner",
    lead:
      "Berechnen Sie Verzugszinsen für eine offene Rechnung und prüfen Sie, ob die 40-Euro-Verzugspauschale anwendbar ist. Der Rechner unterscheidet zwischen Verbrauchern und Unternehmen.",
    featureList: [
      "Verzugszinsen taggenau berechnen",
      "40-€-Pauschale für B2B-Fälle",
      "Basiszinssatz anpassbar",
      "Verbraucher und Unternehmen getrennt",
    ],
    sections: [
      {
        title: "Verzugszinsen nach § 288 BGB",
        paragraphs: [
          "Bei Verzug schuldet der Schuldner Verzugszinsen. Der Zinssatz liegt für Verbraucher bei fünf Prozentpunkten über dem Basiszinssatz, bei Rechtsgeschäften ohne Verbraucher bei neun Prozentpunkten darüber. Der Basiszinssatz wird zum 1. Januar und 1. Juli angepasst.",
          "Seit 1. Juli 2026 beträgt der Basiszinssatz 1,52 %. Prüfen Sie den aktuellen Satz vor einer Berechnung. Der Rechner verwendet standardmäßig 1,52 % als Ausgangspunkt.",
        ],
      },
      {
        title: "Die 40-Euro-Pauschale",
        paragraphs: [
          "Bei Rechtsgeschäften, an denen kein Verbraucher beteiligt ist, schuldet der Schuldner bei Verzug eine Pauschale von 40 €. Sie ist nicht als „Mahngebühr“ im engeren Sinne zu verstehen. Eigene Mahnkosten können daneben nur nach den gesetzlichen Voraussetzungen geltend gemacht werden.",
          "Gegenüber Verbrauchern ist die 40-Euro-Pauschale nicht anwendbar. Bei Verbrauchern tritt Verzug frühestens 30 Tage nach Fälligkeit und Rechnungszustellung ein; die Rechnung muss auf die Verzugsfolgen hinweisen.",
        ],
      },
      {
        title: "Verzug und Fälligkeit",
        paragraphs: [
          "Der Verzug beginnt grundsätzlich mit Fälligkeit, bei Verbrauchern frühestens nach der 30-Tage-Regel. Bei der Berechnung sollte der tatsächliche Verzugsbeginn geprüft werden. Der Rechner liefert eine nachvollziehbare Schätzung und ersetzt keine rechtliche Prüfung.",
        ],
      },
    ],
    steps: [
      "Offenen Rechnungsbetrag und Fälligkeitsdatum eintragen.",
      "Verzugsbeginn, Berechnungsdatum und Basiszinssatz festlegen.",
      "Zinsbetrag und gegebenenfalls 40-Euro-Pauschale ablesen.",
    ],
    faqs: [
      {
        question: "Steht mir die 40-Euro-Pauschale immer zu?",
        answer: "Nein. Sie gilt nur bei Rechtsgeschäften ohne Verbraucherbeteiligung und setzt Verzug voraus.",
      },
      {
        question: "Ab wann gerät mein Kunde in Verzug?",
        answer:
          "Bei Fälligkeit, sofern die Rechnung fällig und die Leistung erbracht ist. Bei Verbrauchern gelten besondere Voraussetzungen; Verzug tritt dort nicht vor Ablauf von 30 Tagen nach Fälligkeit und Rechnungserhalt ein.",
      },
      {
        question: "Welcher Basiszinssatz gilt aktuell?",
        answer:
          "Seit 1. Juli 2026 beträgt der Basiszinssatz 1,52 %. Die Deutsche Bundesbank veröffentlicht den aktuellen Wert. Der Rechner lässt eine Anpassung zu.",
      },
      {
        question: "Sind eigene Mahnkosten erstattungsfähig?",
        answer:
          "Das hängt vom Einzelfall und den vereinbarten Bedingungen ab. Der Rechner bildet die gesetzlichen Verzugszinsen und die 40-Euro-Pauschale ab, keine individuellen Mahnkosten.",
      },
    ],
    related: ["rechnungsfristen-rechner", "skonto-rechner", "rechnungspruefer"],
  },
  {
    slug: "stundensatz-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg12, SOURCES.ustg19],
    name: "Stundensatz-Rechner",
    category: "rechnung",
    icon: "HandCoins",
    title: "Stundensatz-Rechner für Selbstständige",
    description:
      "Stundensatz berechnen: Gewinnziel, Betriebskosten und abrechenbare Stunden. Inklusive Netto-, Brutto- und Tagessatz für Angebote.",
    h1: "Stundensatz-Rechner",
    lead:
      "Ermitteln Sie den Stundensatz, mit dem Sie Ihr Einkommensziel und Ihre Betriebskosten decken. Der Rechner zeigt Netto- und Bruttostundensatz sowie den Tagessatz auf Basis Ihrer abrechenbaren Stunden.",
    featureList: [
      "Stundensatz aus Einkommens- und Kostenbedarf",
      "Abrechenbare Stunden pro Monat",
      "Netto- und Bruttostundensatz mit 19 %",
      "Tagessatz für Angebote",
    ],
    sections: [
      {
        title: "Warum der Stundensatz mehr als der Stundenlohn ist",
        paragraphs: [
          "Ein selbstständig erzielter Stundensatz muss nicht nur das persönliche Einkommen decken, sondern auch Betriebskosten, Steuern, Krankenversicherung, Urlaub, Krankheit und nicht abrechenbare Zeit. Wer nur den eigenen Lebensunterhalt durch die gearbeiteten Stunden teilt, kalkuliert zu niedrig.",
          "Der Rechner geht von einem monatlichen Einkommensziel und monatlichen Kosten aus. Daraus ergibt sich ein Bedarf, der durch die tatsächlich abrechenbaren Stunden gedeckt werden muss.",
        ],
      },
      {
        title: "Nicht abrechenbare Zeit realistisch einplanen",
        paragraphs: [
          "Akquise, Verwaltung, Angebote, Buchhaltung und Weiterbildung sind keine direkt abrechenbaren Stunden. Planen Sie diese Zeiten realistisch ein. Wenn Sie bei 40 Wochenstunden nur 25 Stunden abrechnen können, muss der Stundensatz diese Lücke tragen.",
        ],
      },
      {
        title: "Netto und Brutto",
        paragraphs: [
          "Der Rechner zeigt den Netto-Stundensatz und bei Bedarf den Bruttostundensatz mit 19 % Umsatzsteuer. Ob Sie 19 % oder 7 % ausweisen, hängt von der Leistung ab. Kleinunternehmer nach § 19 UStG berechnen keine Umsatzsteuer.",
        ],
      },
    ],
    steps: [
      "Monatliches Einkommensziel und laufende Betriebskosten eintragen.",
      "Realistisch abrechenbare Stunden pro Monat festlegen.",
      "Erforderlichen Netto- und Bruttostundensatz ablesen.",
    ],
    faqs: [
      {
        question: "Wie viele Stunden kann ich abrechnen?",
        answer:
          "Das hängt von Ihrer Tätigkeit ab. Viele Selbstständige können von 40 Arbeitsstunden nur 20 bis 30 abrechnen. Rechnen Sie mit Ihren tatsächlichen Werten.",
      },
      {
        question: "Sind Steuern in den Betriebskosten enthalten?",
        answer:
          "Planen Sie Steuern, Versicherungen und Rücklagen als eigene Positionen ein. Der Rechner arbeitet mit den eingegebenen Beträgen und trifft keine Steuerannahmen.",
      },
      {
        question: "Wie berechnet sich der Tagessatz?",
        answer: "Der Tagessatz entspricht dem Stundensatz multipliziert mit acht Stunden. Er ist eine Orientierung für Angebote.",
      },
    ],
    related: ["rechnung-erstellen", "kleinunternehmer-grenze-rechner", "skonto-rechner"],
  },
  {
    slug: "rechnungsfristen-rechner",
    updated: "2026-12-15",
    sources: [SOURCES.ustg14, SOURCES.bgb286],
    name: "Rechnungsfristen-Rechner",
    category: "rechnung",
    icon: "Clock3",
    title: "Rechnungsfristen-Rechner – Fristen berechnen",
    description:
      "Rechnungsfristen berechnen: Ausstellungsfrist nach § 14 UStG, Fälligkeit und Zahlungsziel. Klar mit Kalenderdaten und Warnungen.",
    h1: "Rechnungsfristen-Rechner",
    lead:
      "Berechnen Sie, bis wann eine Rechnung spätestens ausgestellt sein muss und wann sie fällig wird. Der Rechner zeigt die Ausstellungsfrist nach § 14 Abs. 2 UStG und das Zahlungsziel auf Basis Ihrer Angaben.",
    featureList: [
      "Ausstellungsfrist ab Leistungsdatum",
      "Fälligkeit ab Rechnungsdatum",
      "Warnung bei überschrittener Frist",
      "Deutsche Datumsdarstellung",
    ],
    sections: [
      {
        title: "Sechs Monate für die Rechnungsstellung",
        paragraphs: [
          "Im Grundfall muss eine Rechnung innerhalb von sechs Monaten nach Ausführung der Leistung ausgestellt werden. Die Frist ist keine Zahlungsfrist, sondern betrifft den Zeitpunkt der Rechnungsstellung. Für bestimmte Fallgestaltungen, etwa Beförderungsleistungen oder Reverse-Charge-Konstellationen, können Besonderheiten gelten.",
          "Die Rechnung muss zudem die Leistung und den Leistungszeitpunkt erkennen lassen. Weicht das Rechnungsdatum vom Leistungsdatum ab, sollten beide Daten dokumentiert werden.",
        ],
      },
      {
        title: "Fälligkeit und Zahlungsziel",
        paragraphs: [
          "Die Fälligkeit hängt von der Vereinbarung ab. Ohne Vereinbarung gilt die gesetzliche Fälligkeit. Der Rechner addiert das von Ihnen gewählte Zahlungsziel zum Rechnungsdatum. Prüfen Sie, ob Ihr Vertrag eine andere Regelung enthält.",
          "Bei Verbrauchern ist zudem die 30-Tage-Regel beim Verzug zu beachten. Der Rechner bildet sie nicht ab; er zeigt nur die Fälligkeit.",
        ],
      },
      {
        title: "Frist und Verzug sind zwei verschiedene Dinge",
        paragraphs: [
          "Eine zu spät ausgestellte Rechnung kann steuerliche und finanzielle Folgen haben. Ein Zahlungsverzug des Kunden beginnt dagegen erst mit Fälligkeit und den weiteren Voraussetzungen des § 286 BGB. Beide Daten sollten Sie im Blick behalten.",
        ],
      },
    ],
    steps: [
      "Leistungsdatum und Rechnungsdatum eintragen.",
      "Zahlungsziel in Tagen festlegen.",
      "Ausstellungsfrist, Fälligkeit und mögliche Fristüberschreitung ablesen.",
    ],
    faqs: [
      {
        question: "Ab wann gilt die Sechs-Monats-Frist?",
        answer:
          "Ab Ausführung der Leistung, sofern die Rechnung nicht früher oder später kraft Gesetzes auszustellen ist. Die genaue Bestimmung des Leistungszeitpunkts sollte dokumentiert werden.",
      },
      {
        question: "Was passiert, wenn ich die Frist verpasse?",
        answer:
          "Eine verspätete Rechnungsstellung kann zu steuerlichen Nachteilen und zur Verspätung im Zahlungsprozess führen. Klären Sie den konkreten Fall mit Ihrer Steuerberatung.",
      },
      {
        question: "Gilt die Frist für alle Rechnungen?",
        answer:
          "Es gibt Ausnahmen und Sonderregelungen, unter anderem bei bestimmten Beförderungsleistungen und Reverse-Charge-Fällen. Der Rechner zeigt den Grundfall.",
      },
    ],
    related: ["rechnungsnummer-generator", "mahngebuehren-rechner", "gobd-aufbewahrungsrechner"],
  },
  {
    slug: "rechnungsnummer-generator",
    updated: "2026-12-15",
    sources: [SOURCES.ustg14],
    name: "Rechnungsnummer Generator",
    category: "rechnung",
    icon: "Hash",
    title: "Rechnungsnummer Generator – fortlaufend",
    description:
      "Rechnungsnummern mit Präfix, Jahr und laufender Nummer erzeugen. Eindeutig, fortlaufend und mit Kopierfunktion – direkt im Browser.",
    h1: "Rechnungsnummer Generator",
    lead:
      "Erzeugen Sie Rechnungsnummern mit einem einheitlichen Muster: Präfix, Jahr und laufende Nummer. Der Generator merkt sich den nächsten Zählerstand lokal in Ihrem Browser, sodass Sie Nummern nicht versehentlich doppelt vergeben.",
    featureList: [
      "Format: Präfix, Jahr und laufende Nummer",
      "Zählerstand wird lokal gespeichert",
      "Eindeutige, fortlaufende Nummern",
      "Kopierfunktion und optionaler PDF-Nummernplan",
    ],
    sections: [
      {
        title: "Eindeutig und fortlaufend",
        paragraphs: [
          "Die Rechnungsnummer muss nach § 14 Abs. 4 Nr. 4 UStG eine fortlaufende Nummer sein und darf sich nicht wiederholen. Sie darf einmalig sein und sollte eine eindeutige Zuordnung zu Rechnung und Vorgang ermöglichen.",
          "Der Generator legt Wert auf eine nachvollziehbare Struktur. Präfix und Jahr können frei gewählt werden; die laufende Nummer wird hochgezählt. Lücken sollten Sie nur in Ausnahmefällen lassen und nachvollziehbar dokumentieren.",
        ],
      },
      {
        title: "Nummernkreis festlegen",
        paragraphs: [
          "Ein Nummernkreis kann rein numerisch, mit Präfix oder mit Jahresangabe aufgebaut sein. Im B2B und B2G ist eine Jahresangabe hilfreich, weil sie die Zuordnung zu Abrechnungsperioden erleichtert. Wichtig ist, dass die gewählte Systematik über das Jahr hinweg stabil bleibt.",
          "Der Generator speichert den letzten Zählerstand im localStorage Ihres Browsers. Das ist praktisch für die Nutzung auf einem Gerät. Für eine unternehmensweite, revisionssichere Nummerierung sollten Sie die Nummern aus Ihrer Buchhaltungs- oder ERP-Software beziehen.",
        ],
      },
      {
        title: "Was der Generator nicht ersetzt",
        paragraphs: [
          "Die Nummernvergabe in der Buchhaltungssoftware bleibt eine zentrale Kontrolle. Ein manueller Generator kann helfen, ist aber keine vollständige Revisionslösung. Bei einem Browserwechsel oder gelöschten Daten kann der Zählerstand verloren gehen – ein Grund mehr, Nummern nicht aus dem Speicher allein abzuleiten.",
        ],
      },
    ],
    steps: [
      "Präfix und Jahr festlegen.",
      "Laufende Nummer generieren und kopieren.",
      "Rechnung mit der Nummer in Ihrer Buchhaltung verbuchen.",
    ],
    faqs: [
      {
        question: "Muss eine Rechnungsnummer lückenlos sein?",
        answer:
          "Die Nummer muss fortlaufend und einmalig sein. Lücken können in begründeten Fällen vorkommen, sollten aber vermieden und nachvollziehbar dokumentiert werden.",
      },
      {
        question: "Kann ich ein eigenes Format verwenden?",
        answer:
          "Ja. Präfix, Jahr und die Stellenzahl der laufenden Nummer sind einstellbar. Achten Sie darauf, das Format über einen längeren Zeitraum beizubehalten.",
      },
      {
        question: "Wird der Zählerstand gespeichert?",
        answer:
          "Ja, lokal im Browser. Auf einem anderen Gerät oder nach dem Löschen der Browserdaten beginnt der Zähler bei Ihrem gewählten Startwert. Für verbindliche Nummernkreise nutzen Sie Ihre Buchhaltungssoftware.",
      },
    ],
    related: ["rechnung-erstellen", "rechnungsfristen-rechner", "gobd-aufbewahrungsrechner"],
  },
  {
    slug: "rechnung-erstellen",
    updated: "2026-12-15",
    sources: [SOURCES.ustg14, SOURCES.ustdv33, SOURCES.ustg19],
    name: "Rechnung online erstellen",
    category: "rechnung",
    icon: "FilePenLine",
    title: "Rechnung online erstellen – kostenlos",
    description:
      "Professionelle Rechnung kostenlos erstellen: Positionen, Steuern und Zahlungsdaten. Als PDF, XRechnung-XML oder ZUGFeRD-PDF.",
    h1: "Rechnung online erstellen",
    lead:
      "Erstellen Sie eine vollständige Rechnung direkt im Browser. Sie tragen Stammdaten, Positionen und Steuern ein und erhalten ein PDF, optional eine XRechnung oder ein ZUGFeRD-PDF – ohne Konto und ohne dass Ihre Daten hochgeladen werden.",
    featureList: [
      "PDF-Rechnung mit Positionen und Zahlungsdaten",
      "Optional XRechnung 3.0.2 oder ZUGFeRD EN 16931",
      "Kleinunternehmer und Reverse Charge unterstützt",
      "Keine Registrierung, keine Speicherung",
    ],
    sections: [
      {
        title: "Eine Rechnung, drei Ausgabeformate",
        paragraphs: [
          "Nicht jeder Empfänger benötigt dasselbe Format. Mit KlarRechnung erstellen Sie aus denselben Daten ein klassisches PDF, eine XRechnung (UBL) oder ein ZUGFeRD-PDF mit eingebetteter CII-XML. Das spart doppelte Eingabe und reduziert Übertragungsfehler.",
          "Für das PDF werden Pflichtangaben, Steuern und Summen geprüft. Für XRechnung und ZUGFeRD gelten zusätzliche Anforderungen; das Tool zeigt fehlende Felder an, bevor es die XML erzeugt.",
        ],
      },
      {
        title: "Pflichtangaben nicht vergessen",
        paragraphs: [
          "Eine Rechnung muss Name und Anschrift von Verkäufer und Käufer, Steuerkennung, Rechnungsdatum, Rechnungsnummer, Leistungsbeschreibung, Leistungszeitpunkt, Entgelt und Steuer ausweisen. Bei Kleinunternehmern tritt der Hinweis nach § 19 UStG hinzu, bei Reverse Charge der Hinweis auf die Steuerschuldnerschaft.",
          "Die PDF-Ausgabe enthält die wesentlichen Pflichtangaben. Eine steuerliche Endkontrolle ersetzt das Tool nicht.",
        ],
      },
      {
        title: "Ohne Anmeldung, ohne Speicherung",
        paragraphs: [
          "KlarRechnung ist ein kostenloses Werkzeug und kein Buchhaltungssystem. Rechnungen werden nicht in einem Konto gespeichert. Laden Sie die fertigen Dateien herunter und archivieren Sie sie in Ihrer Buchhaltung.",
        ],
      },
    ],
    steps: [
      "Verkäufer, Empfänger und Rechnungsdaten eintragen.",
      "Positionen und Steuern erfassen. Bei Bedarf Kleinunternehmer oder Reverse Charge auswählen.",
      "Rechnung als PDF, XRechnung oder ZUGFeRD herunterladen.",
    ],
    faqs: [
      {
        question: "Ist die Rechnungserstellung wirklich kostenlos?",
        answer: "Ja. Sie können die Formate ohne Anmeldung und ohne Zahlungsdaten kostenlos nutzen.",
      },
      {
        question: "Kann ich Rechnungen speichern und später bearbeiten?",
        answer:
          "Nein. KlarRechnung speichert keine Rechnungen in einem Konto. Laden Sie die Dateien herunter und bewahren Sie sie in Ihrer Buchhaltung auf.",
      },
      {
        question: "Kann ich mit dem Tool eine XRechnung erzeugen?",
        answer:
          "Ja. Wählen Sie die Ausgabe als XRechnung. Das Tool prüft dann die XRechnung-spezifischen Pflichtfelder. Für reine XRechnung-Details nutzen Sie alternativ den XRechnung Generator.",
      },
      {
        question: "Wird meine Rechnung an einen Server gesendet?",
        answer: "Nein. Die Erstellung erfolgt lokal in Ihrem Browser. Es werden keine Rechnungsdaten übertragen.",
      },
    ],
    related: ["kleinunternehmer-rechnung-generator", "xrechnung-generator", "zugferd-pdf-erstellen"],
    featured: true,
    badge: "Kostenlos",
  },
];
