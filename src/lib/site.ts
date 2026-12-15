const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.klar-rechnung.de";

export const SITE = {
  name: "KlarRechnung",
  shortName: "KlarRechnung",
  url: rawUrl.replace(/\/+$/, ""),
  title: "KlarRechnung – E-Rechnung Tools für Deutschland",
  description:
    "Kostenlose Online-Tools für XRechnung, ZUGFeRD, Umsatzsteuer und Rechnungsprüfung. Direkt im Browser, ohne Anmeldung und ohne Upload Ihrer Rechnungsdaten.",
  locale: "de_DE",
  language: "de-DE",
  lastUpdated: "Dezember 2026",
  copyrightYear: 2026,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "kontakt@klar-rechnung.de",
  operator: {
    name: process.env.NEXT_PUBLIC_OPERATOR_NAME || "[Vor- und Nachname bzw. Firma ergänzen]",
    street: process.env.NEXT_PUBLIC_OPERATOR_STREET || "[Straße und Hausnummer ergänzen]",
    postalCode: process.env.NEXT_PUBLIC_OPERATOR_POSTAL_CODE || "[PLZ]",
    city: process.env.NEXT_PUBLIC_OPERATOR_CITY || "[Ort]",
    country: process.env.NEXT_PUBLIC_OPERATOR_COUNTRY || "Deutschland",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "kontakt@klar-rechnung.de",
    phone: process.env.NEXT_PUBLIC_OPERATOR_PHONE || "",
    vatId: process.env.NEXT_PUBLIC_OPERATOR_VAT_ID || "",
  },
  legalNotice:
    "KlarRechnung ist ein unabhängiges Tool-Angebot und keine Steuerberatung, Rechtsberatung oder Buchhaltungssoftware. Fristen und Pflichten können sich durch Gesetzesänderungen verschieben. Prüfen Sie den Einzelfall – bei Unsicherheit mit Ihrer Steuerberatung.",
};

export function absoluteUrl(path = "/"): string {
  if (path.startsWith("http")) return path;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** "2026-12-15" → "15. Dezember 2026" */
export function formatGermanDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
