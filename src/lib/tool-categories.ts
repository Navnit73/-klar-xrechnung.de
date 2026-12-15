import type { IconName } from "../components/icon";

export type ToolCategoryId = "xrechnung" | "zugferd" | "rechnung" | "compliance";

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: IconName;
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "xrechnung",
    name: "XRechnung",
    shortName: "XRechnung",
    description:
      "XML-Rechnungen nach XRechnung 3.0.2 für B2B und öffentliche Auftraggeber: erstellen, prüfen, lesen und als PDF ausgeben.",
    icon: "FileCode2",
  },
  {
    id: "zugferd",
    name: "ZUGFeRD & PDF",
    shortName: "ZUGFeRD",
    description:
      "Hybride Rechnungen aus PDF und CII-XML: ZUGFeRD prüfen, lesen, erstellen und zwischen Formaten umwandeln.",
    icon: "FileStack",
  },
  {
    id: "rechnung",
    name: "Rechnung & Rechner",
    shortName: "Rechner",
    description:
      "Rechnungen erstellen und betriebswirtschaftliche Werte berechnen: Umsatzsteuer, Skonto, Stundensatz, Fristen und Nummernkreise.",
    icon: "Calculator",
  },
  {
    id: "compliance",
    name: "Prüfung & Compliance",
    shortName: "Compliance",
    description:
      "Pflichten nach § 14 UStG, E-Rechnungspflicht, Umsatzsteuer-IDs, Reverse Charge und Aufbewahrungsfristen nachvollziehbar prüfen.",
    icon: "ShieldCheck",
  },
];

export function getCategory(id: ToolCategoryId): ToolCategory {
  const category = TOOL_CATEGORIES.find((entry) => entry.id === id);
  if (!category) throw new Error(`Unbekannte Kategorie: ${id}`);
  return category;
}
