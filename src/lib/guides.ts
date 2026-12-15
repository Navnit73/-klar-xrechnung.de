import { SOURCES, type SourceLink } from "./sources";
import type { ToolSection } from "./tool-types";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** ISO date (YYYY-MM-DD) of the last content review. */
  updated: string;
  sections: ToolSection[];
  sources: SourceLink[];
  /** Tool slugs linked from the article. */
  tools: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "e-rechnungspflicht",
    title: "E-Rechnungspflicht: Fristen 2025 bis 2028",
    description:
      "Ab wann Unternehmen E-Rechnungen empfangen und ausstellen müssen: Übergangsfristen 2025–2028, 800.000-€-Grenze und Ausnahmen im Überblick.",
    h1: "E-Rechnungspflicht 2025, 2027 und 2028",
    lead:
      "Die E-Rechnung wird in Deutschland schrittweise Pflicht. Empfangen müssen Unternehmen sie bereits seit 2025, beim Ausstellen gelten Übergangsfristen bis Ende 2027. Hier finden Sie die Stufen, die Umsatzgrenze und die wichtigsten Ausnahmen.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Die drei Stufen im Überblick",
        paragraphs: [
          "Die Pflicht gilt für Rechnungen zwischen inländischen Unternehmen (B2B). Sie wurde mit dem Wachstumschancengesetz in § 14 UStG verankert; die Übergangsregeln stehen in § 27 Abs. 38 UStG.",
        ],
        bullets: [
          "Seit 1. Januar 2025: Alle Unternehmen müssen E-Rechnungen empfangen können.",
          "2025 und 2026: Papierrechnungen und andere elektronische Formate wie ein reines PDF sind beim Ausstellen noch erlaubt; ein reines PDF nur mit Zustimmung des Empfängers.",
          "2027: Unternehmen mit mehr als 800.000 € Gesamtumsatz im Vorjahr müssen E-Rechnungen ausstellen. Kleinere Unternehmen dürfen noch Papier- oder (mit Zustimmung) PDF-Rechnungen verwenden.",
          "Ab 1. Januar 2028: Alle Unternehmen müssen im B2B-Bereich E-Rechnungen ausstellen.",
        ],
      },
      {
        title: "Welche Rechnungen ausgenommen sind",
        paragraphs: [
          "Nicht jede Rechnung muss eine E-Rechnung sein. Ausgenommen sind insbesondere:",
        ],
        bullets: [
          "Rechnungen an Privatpersonen (B2C)",
          "Kleinbetragsrechnungen bis 250 € brutto nach § 33 UStDV",
          "Fahrausweise",
          "Rechnungen von Kleinunternehmern nach § 34a UStDV",
          "bestimmte steuerfreie Umsätze nach § 4 Nr. 8 bis 29 UStG",
        ],
      },
      {
        title: "Was als E-Rechnung zählt",
        paragraphs: [
          "Eine E-Rechnung ist eine Rechnung in einem strukturierten elektronischen Format, das der europäischen Norm EN 16931 entspricht und maschinell ausgewertet werden kann. Ein PDF, eine eingescannte Rechnung oder ein Foto erfüllt diese Anforderung nicht.",
          "In der Praxis sind das vor allem die XRechnung (reines XML) und ZUGFeRD/Factur-X ab dem Profil EN 16931 (PDF mit eingebetteter XML). Andere Formate sind möglich, wenn sie die Norm abbilden und der Empfänger die Daten richtig auslesen kann.",
        ],
      },
      {
        title: "So bereiten Sie sich vor",
        paragraphs: [
          "Prüfen Sie zuerst, in welche Stufe Ihr Unternehmen fällt: Entscheidend ist der Gesamtumsatz des Vorjahres beim Rechnungssteller, nicht der des Empfängers. Klären Sie dann mit Ihren wichtigsten Kunden, welches Format und welchen Übermittlungsweg sie erwarten, und stellen Sie Ihre Rechnungssoftware rechtzeitig um.",
          "Diese Übersicht gibt den Stand Dezember 2026 wieder und ersetzt keine Steuerberatung.",
        ],
      },
    ],
    sources: [SOURCES.ustg14, SOURCES.ustg27, SOURCES.ustdv33, SOURCES.ustdv34a],
    tools: ["e-rechnung-pflicht-check", "e-rechnung-formatberater", "xrechnung-generator"],
  },
  {
    slug: "xrechnung-oder-zugferd",
    title: "XRechnung oder ZUGFeRD? Die Unterschiede",
    description:
      "XRechnung und ZUGFeRD im Vergleich: Aufbau, Profile, Einsatz im B2B und für Behörden – und wann welches Format die bessere Wahl ist.",
    h1: "XRechnung oder ZUGFeRD – welches Format passt?",
    lead:
      "Beide Formate erfüllen die Anforderungen an eine E-Rechnung, sind aber unterschiedlich aufgebaut. Welches passt, hängt vor allem vom Empfänger ab.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Der Aufbau: reines XML oder hybrides PDF",
        paragraphs: [
          "Die XRechnung ist eine reine XML-Datei. Sie wird von der KoSIT herausgegeben und ist die deutsche Ausprägung (CIUS) der EN 16931. Ohne Viewer ist sie für Menschen kaum lesbar.",
          "ZUGFeRD (in Frankreich Factur-X) ist ein hybrides Format: ein PDF/A-3, in das eine XML-Datei eingebettet ist. Menschen lesen das PDF, Software liest die XML. Herausgegeben wird ZUGFeRD vom Forum elektronische Rechnung Deutschland (FeRD).",
        ],
      },
      {
        title: "Profile von ZUGFeRD",
        paragraphs: [
          "ZUGFeRD gibt es in mehreren Profilen. MINIMUM und BASIC WL enthalten nicht alle Pflichtangaben und gelten daher nicht als E-Rechnung im Sinne des § 14 UStG. Für B2B-Rechnungen ist das Profil EN 16931 der übliche Einstieg; EXTENDED erlaubt zusätzliche Felder, und das Profil XRECHNUNG bettet eine XRechnung-konforme XML ein.",
        ],
      },
      {
        title: "Wann welches Format?",
        paragraphs: [],
        bullets: [
          "Rechnungen an Behörden (B2G): in der Regel XRechnung, oft mit Leitweg-ID und über das Portal des Auftraggebers",
          "B2B mit Kunden, die noch manuell prüfen: ZUGFeRD, weil das PDF ohne Zusatzsoftware lesbar bleibt",
          "B2B mit automatisierter Verarbeitung: XRechnung oder ZUGFeRD EN 16931 – beides ist zulässig",
          "Grenzüberschreitend über Peppol: Peppol BIS Billing, ebenfalls auf Basis der EN 16931",
        ],
      },
      {
        title: "Umwandeln statt neu erstellen",
        paragraphs: [
          "Wer bereits ZUGFeRD-Rechnungen erzeugt, kann diese in vielen Fällen in eine XRechnung umwandeln – sofern alle Pflichtfelder der XRechnung vorhanden sind, etwa die Buyer Reference. Fehlende Angaben müssen ergänzt werden; ein Konverter sollte sie nicht stillschweigend weglassen.",
        ],
      },
    ],
    sources: [SOURCES.kositXrechnung, SOURCES.ferdZugferd, SOURCES.ustg14],
    tools: ["e-rechnung-formatberater", "zugferd-in-xrechnung-umwandeln", "zugferd-pdf-erstellen", "xrechnung-generator"],
  },
  {
    slug: "pflichtangaben-rechnung",
    title: "Pflichtangaben einer Rechnung (§ 14 UStG)",
    description:
      "Welche Angaben jede Rechnung nach § 14 UStG enthalten muss – mit Checkliste, Kleinbetragsrechnung bis 250 € und Sonderfällen wie Reverse Charge.",
    h1: "Pflichtangaben einer Rechnung nach § 14 UStG",
    lead:
      "Fehlt eine Pflichtangabe, kann der Empfänger die Vorsteuer verlieren. Diese Checkliste fasst zusammen, was auf jede Rechnung gehört – egal ob Papier, PDF oder E-Rechnung.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Die Pflichtangaben im Überblick",
        paragraphs: ["Nach § 14 Abs. 4 UStG muss eine Rechnung enthalten:"],
        bullets: [
          "vollständiger Name und Anschrift von leistendem Unternehmer und Leistungsempfänger",
          "Steuernummer oder USt-IdNr. des leistenden Unternehmers",
          "Ausstellungsdatum",
          "fortlaufende, einmalig vergebene Rechnungsnummer",
          "Menge und Art der Lieferung oder Umfang und Art der Leistung",
          "Zeitpunkt der Lieferung oder Leistung",
          "Entgelt, nach Steuersätzen und Steuerbefreiungen aufgeschlüsselt, sowie vorab vereinbarte Minderungen wie Skonto",
          "Steuersatz und Steuerbetrag oder ein Hinweis auf die Steuerbefreiung",
        ],
      },
      {
        title: "Kleinbetragsrechnungen bis 250 €",
        paragraphs: [
          "Für Rechnungen bis 250 € brutto genügen nach § 33 UStDV weniger Angaben: Name und Anschrift des Leistenden, Ausstellungsdatum, Menge und Art der Leistung, Entgelt und Steuer in einer Summe sowie der Steuersatz. Kleinbetragsrechnungen sind außerdem von der E-Rechnungspflicht ausgenommen.",
        ],
      },
      {
        title: "Sonderfälle",
        paragraphs: [],
        bullets: [
          "Reverse Charge: Hinweis „Steuerschuldnerschaft des Leistungsempfängers“ (§ 14a Abs. 5 UStG), keine Umsatzsteuer ausweisen",
          "Kleinunternehmer: Hinweis auf die Steuerbefreiung nach § 19 UStG statt Steuerausweis",
          "Gutschrift: Die Angabe „Gutschrift“ ist Pflicht, wenn der Leistungsempfänger abrechnet",
          "Frist: Bei Leistungen an Unternehmer ist die Rechnung innerhalb von sechs Monaten auszustellen",
        ],
      },
      {
        title: "Formale und rechnerische Prüfung",
        paragraphs: [
          "Neben der Vollständigkeit sollte jede Rechnung rechnerisch stimmen: Positionen, Zwischensummen, Steuerbeträge je Steuersatz und Gesamtbetrag müssen zusammenpassen. Gerade bei gemischten Steuersätzen entstehen hier Rundungsfehler.",
        ],
      },
    ],
    sources: [SOURCES.ustg14, SOURCES.ustg14a, SOURCES.ustdv33, SOURCES.ustg19],
    tools: ["rechnungspruefer", "rechnung-erstellen", "rechnungsnummer-generator", "reverse-charge-checker"],
  },
  {
    slug: "leitweg-id",
    title: "Leitweg-ID: Aufbau und Verwendung",
    description:
      "Was die Leitweg-ID ist, wie sie aufgebaut ist, woher Sie sie bekommen und wo sie in der XRechnung steht – für Rechnungen an öffentliche Auftraggeber.",
    h1: "Leitweg-ID – die Adresse für Rechnungen an Behörden",
    lead:
      "Wer Rechnungen an Bund, Länder oder Kommunen schickt, braucht meist eine Leitweg-ID. Sie sorgt dafür, dass die XRechnung bei der richtigen Stelle ankommt.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Was die Leitweg-ID ist",
        paragraphs: [
          "Die Leitweg-ID ist eine Kennung, mit der öffentliche Auftraggeber eingehende E-Rechnungen an die zuständige Stelle weiterleiten. Sie wird vom Auftraggeber vergeben und mitgeteilt – etwa im Auftrag, in der Bestellung oder auf Nachfrage. Sie können sie nicht selbst bilden oder erraten.",
        ],
      },
      {
        title: "Aufbau",
        paragraphs: [
          "Eine Leitweg-ID besteht aus bis zu drei Teilen, die durch Bindestriche getrennt sind: einer Grobadressierung (sie beginnt mit der Kennzahl des Bundeslands oder des Bundes), einer optionalen Feinadressierung für die konkrete Stelle und einer zweistelligen Prüfziffer am Ende.",
          "Die Prüfziffer schützt vor Tippfehlern. Eine Leitweg-ID mit falscher Prüfziffer wird von Rechnungsportalen in der Regel abgelehnt.",
        ],
      },
      {
        title: "Wo sie in der XRechnung steht",
        paragraphs: [
          "In der XRechnung gehört die Leitweg-ID in das Feld Buyer Reference (BT-10). Im B2B steht an derselben Stelle häufig eine Bestell- oder Kundenreferenz. Die XRechnung verlangt das Feld in jedem Fall; fehlt es, ist die Rechnung nicht valide.",
          "Auch einige Unternehmen nutzen eine Leitweg-ID als Pflichtangabe, etwa die Deutsche Bahn für ihre deutschen Gesellschaften.",
        ],
      },
      {
        title: "Übermittlung",
        paragraphs: [
          "Behörden geben vor, wie die XRechnung eingereicht wird – meist über ein Rechnungseingangsportal oder Peppol. Klären Sie vor der ersten Rechnung Leitweg-ID, Portal und gegebenenfalls nötige Registrierung mit Ihrem Auftraggeber.",
        ],
      },
    ],
    sources: [SOURCES.kositXrechnung, SOURCES.ustg14],
    tools: ["xrechnung-generator", "db-xrechnung-generator", "xrechnung-validator"],
  },
  {
    slug: "kleinunternehmer-e-rechnung",
    title: "E-Rechnung für Kleinunternehmer: was gilt?",
    description:
      "Müssen Kleinunternehmer E-Rechnungen ausstellen? Was § 34a UStDV regelt, was beim Empfang gilt und worauf es bei Rechnungen an Behörden ankommt.",
    h1: "E-Rechnung für Kleinunternehmer",
    lead:
      "Kleinunternehmer nach § 19 UStG sind von der Pflicht zur Ausstellung von E-Rechnungen ausgenommen. Beim Empfang gelten aber dieselben Regeln wie für alle Unternehmen.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Ausstellen: Ausnahme nach § 34a UStDV",
        paragraphs: [
          "Seit dem Jahressteuergesetz 2024 regelt § 34a UStDV, dass Kleinunternehmer ihre Rechnungen nicht als E-Rechnung ausstellen müssen. Sie dürfen weiterhin Papier- oder PDF-Rechnungen schreiben – auch nach 2027. Eine E-Rechnung bleibt freiwillig möglich.",
          "Rechnungen an öffentliche Auftraggeber sind davon zu trennen: Behörden verlangen in der Regel eine XRechnung, unabhängig vom Steuerstatus des Rechnungsstellers.",
        ],
      },
      {
        title: "Empfangen: Pflicht seit 2025",
        paragraphs: [
          "Die Ausnahme betrifft nur das Ausstellen. Auch Kleinunternehmer müssen E-Rechnungen ihrer Lieferanten seit 1. Januar 2025 entgegennehmen, lesen und im Originalformat aufbewahren können.",
        ],
      },
      {
        title: "Die Grenzen der Kleinunternehmerregelung",
        paragraphs: [
          "Seit 2025 gilt: höchstens 25.000 € Gesamtumsatz im Vorjahr und höchstens 100.000 € im laufenden Jahr. Wird die 100.000-€-Grenze im laufenden Jahr überschritten, endet die Kleinunternehmerregelung sofort – und damit auch die Ausnahme von der E-Rechnungspflicht.",
        ],
      },
      {
        title: "Was auf die Rechnung gehört",
        paragraphs: [
          "Auch als Kleinunternehmer gelten die Pflichtangaben nach § 14 UStG. Statt Umsatzsteuer weisen Sie auf die Steuerbefreiung nach § 19 UStG hin. Wer freiwillig eine XRechnung erstellt, braucht zusätzlich eine elektronische Adresse und eine Steuerkennung oder Registernummer.",
        ],
      },
    ],
    sources: [SOURCES.ustdv34a, SOURCES.ustg19, SOURCES.ustg14],
    tools: ["kleinunternehmer-rechnung-generator", "kleinunternehmer-grenze-rechner", "xrechnung-viewer"],
  },
  {
    slug: "e-rechnung-empfangen",
    title: "E-Rechnung empfangen: Pflichten seit 2025",
    description:
      "Was Unternehmen seit 2025 beim Empfang von E-Rechnungen beachten müssen: Postfach, Lesen, Prüfen und GoBD-konforme Archivierung der XML.",
    h1: "E-Rechnungen empfangen und archivieren",
    lead:
      "Seit 1. Januar 2025 müssen alle Unternehmen in Deutschland E-Rechnungen empfangen können. Das klingt nach großem IT-Projekt, beginnt aber mit wenigen Schritten.",
    updated: "2026-12-15",
    sections: [
      {
        title: "Empfangsbereitschaft",
        paragraphs: [
          "Ein Unternehmen darf eine E-Rechnung im B2B nicht ablehnen. Für den Empfang genügt nach Auffassung der Finanzverwaltung grundsätzlich ein E-Mail-Postfach; andere Wege wie Portale oder Peppol können vereinbart werden.",
        ],
      },
      {
        title: "Lesen und prüfen",
        paragraphs: [
          "Eine XRechnung ist eine XML-Datei und ohne passende Software kaum lesbar. Ein Viewer macht daraus eine übersichtliche Ansicht oder ein PDF. Bei ZUGFeRD ist das PDF lesbar, maßgeblich sind aber die Daten in der eingebetteten XML – weichen PDF und XML ab, gilt die XML.",
          "Prüfen Sie eingehende Rechnungen wie bisher auf Pflichtangaben und rechnerische Richtigkeit. Eine Validierung zeigt zusätzlich, ob die Datei technisch dem Standard entspricht.",
        ],
      },
      {
        title: "Archivieren im Originalformat",
        paragraphs: [
          "E-Rechnungen müssen im empfangenen Format aufbewahrt werden – also die XML-Datei bzw. das ZUGFeRD-PDF mit eingebetteter XML. Ein Ausdruck oder ein daraus erzeugtes PDF ersetzt das Original nicht.",
          "Rechnungen sind als Buchungsbelege acht Jahre aufzubewahren (§ 147 AO, § 14b UStG). Das Archiv muss die Dateien unveränderbar und auffindbar halten, wie es die GoBD verlangen.",
        ],
      },
    ],
    sources: [SOURCES.ustg14, SOURCES.ustg14b, SOURCES.ao147],
    tools: ["xrechnung-viewer", "zugferd-viewer", "xrechnung-validator", "gobd-aufbewahrungsrechner"],
  },
];

const GUIDE_MAP = new Map(GUIDES.map((guide) => [guide.slug, guide]));

export function getGuide(slug: string): Guide | undefined {
  return GUIDE_MAP.get(slug);
}
