import { CONTACT_EMAIL, OPERATOR, SITE_URL } from "@/utils/site-config";

export const SITE = {
  name: "KlarRechnung",
  shortName: "KlarRechnung",
  url: SITE_URL,
  title: "KlarRechnung – E-Rechnung Tools für Deutschland",
  description:
    "Kostenlose Online-Tools für XRechnung, ZUGFeRD, Umsatzsteuer und Rechnungsprüfung. Direkt im Browser, ohne Anmeldung und ohne Upload Ihrer Rechnungsdaten.",
  locale: "de_DE",
  language: "de-DE",
  lastUpdated: "Dezember 2026",
  copyrightYear: 2026,
  contactEmail: CONTACT_EMAIL,
  operator: OPERATOR,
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
