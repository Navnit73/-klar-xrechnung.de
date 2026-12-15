// Official legal and standards sources cited on tool and guide pages.
// Every URL was checked to resolve (HTTP 200) on 2026-12-15.
export interface SourceLink {
  label: string;
  url: string;
}

const gii = (path: string) => `https://www.gesetze-im-internet.de/${path}.html`;

export const SOURCES = {
  ustg12: { label: "§ 12 UStG – Steuersätze", url: gii("ustg_1980/__12") },
  ustg13b: { label: "§ 13b UStG – Leistungsempfänger als Steuerschuldner", url: gii("ustg_1980/__13b") },
  ustg14: { label: "§ 14 UStG – Ausstellung von Rechnungen", url: gii("ustg_1980/__14") },
  ustg14a: { label: "§ 14a UStG – Rechnungen in besonderen Fällen", url: gii("ustg_1980/__14a") },
  ustg14b: { label: "§ 14b UStG – Aufbewahrung von Rechnungen", url: gii("ustg_1980/__14b") },
  ustg17: { label: "§ 17 UStG – Änderung der Bemessungsgrundlage", url: gii("ustg_1980/__17") },
  ustg18e: { label: "§ 18e UStG – Bestätigungsverfahren", url: gii("ustg_1980/__18e") },
  ustg19: { label: "§ 19 UStG – Kleinunternehmer", url: gii("ustg_1980/__19") },
  ustg27: { label: "§ 27 UStG – Übergangsvorschriften (Abs. 38)", url: gii("ustg_1980/__27") },
  ustdv33: { label: "§ 33 UStDV – Rechnungen über Kleinbeträge", url: gii("ustdv_1980/__33") },
  ustdv34a: { label: "§ 34a UStDV – Rechnungen von Kleinunternehmern", url: gii("ustdv_1980/__34a") },
  ao147: { label: "§ 147 AO – Aufbewahrung von Unterlagen", url: gii("ao_1977/__147") },
  hgb257: { label: "§ 257 HGB – Aufbewahrung von Unterlagen", url: gii("hgb/__257") },
  bgb286: { label: "§ 286 BGB – Verzug des Schuldners", url: gii("bgb/__286") },
  bgb288: { label: "§ 288 BGB – Verzugszinsen und Pauschale", url: gii("bgb/__288") },
  kositXrechnung: { label: "KoSIT – XRechnung-Standard", url: "https://xeinkauf.de/xrechnung/" },
  kositVersions: { label: "KoSIT – XRechnung-Versionen", url: "https://xeinkauf.de/xrechnung/versionen-und-bundles/" },
  kositValidator: { label: "KoSIT – Prüftool (Validator)", url: "https://github.com/itplr-kosit/validator" },
  ferdZugferd: { label: "FeRD – ZUGFeRD-Standard", url: "https://www.ferd-net.de/standards/zugferd" },
  vies: { label: "EU-Kommission – VIES-Abfrage", url: "https://ec.europa.eu/taxation_customs/vies/" },
  bzstUstId: {
    label: "BZSt – Umsatzsteuer-Identifikationsnummer",
    url: "https://www.bzst.de/DE/Unternehmen/Identifikationsnummern/Umsatzsteuer-Identifikationsnummer/umsatzsteuer-identifikationsnummer_node.html",
  },
  bundesbankIban: {
    label: "Deutsche Bundesbank – IBAN-Regeln",
    url: "https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/iban-regeln/iban-regeln-603214",
  },
  bundesbankBasiszins: {
    label: "Deutsche Bundesbank – Basiszinssatz",
    url: "https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820",
  },
} satisfies Record<string, SourceLink>;
