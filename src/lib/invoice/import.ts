import {
  KLEINUNTERNEHMER_NOTE,
  isXrechnungProfileCid,
  type InvoiceData,
  type ParsedInvoice,
} from "./import-utils";

export interface ImportCandidate {
  data: InvoiceData | null;
  blockingErrors: string[];
  directXrechnungXml: string | null;
  sourceLabel: string;
}

function cleanNotes(notes: string): string {
  return notes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        line !== KLEINUNTERNEHMER_NOTE &&
        !/Steuerschuldnerschaft des Leistungsempfängers/i.test(line) &&
        !/Gemäß § 19 UStG wird keine Umsatzsteuer berechnet/i.test(line),
    )
    .join("\n");
}

export function buildImportCandidate(parsed: ParsedInvoice): ImportCandidate {
  const isXrechnung = isXrechnungProfileCid(parsed.customizationId);
  const directXrechnungXml = isXrechnung ? parsed.raw : null;
  const blockingErrors: string[] = [];

  if (parsed.typeCode && parsed.typeCode !== "380") {
    blockingErrors.push(
      `Die Rechnung hat den Typcode ${parsed.typeCode}. Der Konverter unterstützt derzeit nur normale Rechnungen (Code 380).`,
    );
  }
  if (parsed.syntax === "CII" && parsed.data.lines.length === 0) {
    blockingErrors.push(
      "Die Rechnung enthält keine Positionen. Profile wie BASIC WL lassen sich daher nicht nach XRechnung überführen.",
    );
  }
  if (!parsed.data.currency || parsed.data.currency !== "EUR") {
    blockingErrors.push(
      "Der Konverter unterstützt nur Rechnungen in Euro (EUR). Andere Währungen müssen manuell übertragen werden.",
    );
  }
  if (parsed.hasAllowances || parsed.hasCharges) {
    blockingErrors.push(
      "Die Rechnung enthält Zu- oder Abschläge. Diese werden derzeit nicht in eine XRechnung übertragen.",
    );
  }

  const categories = new Set<string>();
  for (const line of parsed.data.lines) {
    if (line.taxCategory) categories.add(line.taxCategory);
  }
  for (const group of parsed.reportedTaxGroups) categories.add(group.category);
  const unsupported = [...categories].filter((category) => !["S", "E", "AE"].includes(category));
  if (unsupported.length > 0) {
    blockingErrors.push(
      `Nicht unterstützte Steuerkategorie(n): ${unsupported.join(", ")}. Der Konverter kann derzeit nur S, E und AE abbilden.`,
    );
  }
  if (categories.has("AE") && [...categories].some((category) => category !== "AE")) {
    blockingErrors.push(
      "Die Rechnung mischt Reverse Charge (AE) mit anderen Steuerkategorien. Diese Konstellation wird nicht automatisch übertragen.",
    );
  }

  if (parsed.data.lines.length === 0) {
    blockingErrors.push("Die Rechnung enthält keine Positionen und kann nicht als XRechnung exportiert werden.");
  }

  let data: InvoiceData | null = null;
  if (blockingErrors.length === 0) {
    const taxMode = parsed.data.taxMode;
    const lines = parsed.data.lines.map((line) => {
      const { taxCategory, ...rest } = line;
      void taxCategory;
      return {
        ...rest,
        taxRate: taxMode === "standard" ? rest.taxRate : 0,
      };
    });
    data = {
      ...parsed.data,
      notes: cleanNotes(parsed.data.notes ?? ""),
      taxMode,
      exemptionReason:
        parsed.data.exemptionReason ||
        parsed.reportedTaxGroups.find((group) => group.category === "E")?.exemptionReason ||
        "",
      lines,
    };
  }

  return {
    data,
    blockingErrors,
    directXrechnungXml,
    sourceLabel: parsed.syntax === "CII" ? "ZUGFeRD-/CII-Rechnung" : "UBL-Rechnung",
  };
}
