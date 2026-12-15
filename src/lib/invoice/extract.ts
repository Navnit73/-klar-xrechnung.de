import type { InvoiceData } from "./types";
import { createBlankInvoice } from "./examples";
import { parseNumberInput } from "./money";
import { isValidISODate } from "./dates";
import { validateIban } from "../iban";

export interface PdfExtractionResult {
  data: InvoiceData;
  foundFields: string[];
  summary: string[];
}

function findDate(text: string, patterns: RegExp[]): string {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) continue;
    const raw = match[1];
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw) && isValidISODate(raw)) return raw;
    const parts = raw.split(/[./]/).map(Number);
    if (parts.length === 3) {
      const [day, month, yearPart] = parts;
      const year = yearPart < 100 ? 2000 + yearPart : yearPart;
      const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (isValidISODate(iso)) return iso;
    }
  }
  return "";
}

function findAmount(text: string, labels: RegExp[]): number | null {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (!labels.some((label) => label.test(line))) continue;
    const amounts = line.match(/\d{1,3}(?:\.\d{3})*(?:,\d{1,2})|\d+(?:[.,]\d{1,2})/g);
    if (amounts && amounts.length > 0) {
      const amountsNoPercent = amounts.filter((entry) => !line.includes(`${entry} %`));
      const picked = amountsNoPercent[amountsNoPercent.length - 1];
      if (picked) {
        const parsed = parseNumberInput(picked);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
  }
  return null;
}

function findLabeledValue(text: string, labels: RegExp[]): string {
  const pattern = new RegExp(
    `(?:${labels.map((label) => label.source).join("|")})\\s*[:\\-]?`,
    "gi",
  );
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const after = text.slice(match.index + match[0].length, match.index + match[0].length + 220);
    const candidates = [...after.matchAll(/[A-Z0-9][A-Z0-9/_.-]{1,40}/gi)]
      .map((candidate) => candidate[0])
      .filter((candidate) => /[A-Za-zÄÖÜäöüß]/.test(candidate) && /\d/.test(candidate));
    if (candidates.length > 0) return candidates[0];
  }
  return "";
}

export function extractInvoiceFromPdfText(rawText: string): PdfExtractionResult {
  const text = rawText
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const data = createBlankInvoice();
  const foundFields: string[] = [];
  const summary: string[] = [];

  const invoiceNumber = findLabeledValue(
    text,
    [
      /Rechnungsnummer/i,
      /Rechnungs-?Nr\.?/i,
      /Rechnung\s+Nr\.?/i,
      /Invoice\s+(?:No\.?|Number)/i,
      /Belegnummer/i,
    ],
  );
  if (invoiceNumber) {
    data.invoiceNumber = invoiceNumber;
    foundFields.push("Rechnungsnummer");
  }

  const issueDate = findDate(text, [
    /Rechnungsdatum[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Rechnung\s+vom[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
  ]);
  if (issueDate) {
    data.issueDate = issueDate;
    foundFields.push("Rechnungsdatum");
  }

  const deliveryDate = findDate(text, [
    /Leistungsdatum[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Leistungszeitpunkt[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Lieferdatum[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
  ]);
  if (deliveryDate) {
    data.deliveryDate = deliveryDate;
    foundFields.push("Leistungsdatum");
  }

  const dueDate = findDate(text, [
    /Fälligkeitsdatum[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Fällig\s+am[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Zahlbar\s+bis[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
    /Due\s+date[:\s]+(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})/i,
  ]);
  if (dueDate) {
    data.dueDate = dueDate;
    foundFields.push("Fälligkeitsdatum");
  }

  const buyerReference = findLabeledValue(
    text,
    [/Bestellnummer/i, /Bestellreferenz/i, /Ihre\s+Bestellung/i, /Leitweg-?ID/i, /Kundenreferenz/i, /Referenz/i],
  );
  if (buyerReference) {
    data.buyerReference = buyerReference;
    foundFields.push("Bestellreferenz");
  }

  const compact = text.replace(/[\s-]/g, "").toUpperCase();
  const ibanStarts = /[A-Z]{2}\d{2}/g;
  let ibanCandidate = "";
  let startMatch: RegExpExecArray | null;
  while ((startMatch = ibanStarts.exec(compact)) !== null) {
    for (let length = 15; length <= 34 && startMatch.index + length <= compact.length; length += 1) {
      const candidate = compact.slice(startMatch.index, startMatch.index + length);
      if (validateIban(candidate).valid) {
        ibanCandidate = candidate;
        break;
      }
    }
    if (ibanCandidate) break;
  }
  if (ibanCandidate) {
    data.iban = ibanCandidate;
    foundFields.push("IBAN");
  }

  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (emailMatch) {
    data.seller.email = emailMatch[0];
    foundFields.push("E-Mail");
  }

  const phoneMatch = text.match(/(?:\+49|0)[\d\s()/-]{7,}\d/);
  if (phoneMatch) {
    data.seller.phone = phoneMatch[0].trim();
    foundFields.push("Telefon");
  }

  const net = findAmount(text, [
    /Nettobetrag/i,
    /Nettosumme/i,
    /Summe\s+netto/i,
    /Netto(?:betrag)?\b/i,
    /Zwischensumme/i,
    /Subtotal/i,
  ]);
  const gross = findAmount(text, [
    /Gesamtbetrag/i,
    /Bruttobetrag/i,
    /Rechnungsbetrag/i,
    /Gesamt\s+brutto/i,
    /Endbetrag/i,
    /Zahlbetrag/i,
    /Zu\s+zahlen/i,
    /Amount\s+due/i,
  ]);
  const tax = findAmount(text, [
    /Umsatzsteuer/i,
    /Mehrwertsteuer/i,
    /MwSt\.?/i,
    /USt\.?/i,
    /Steuerbetrag/i,
    /VAT/i,
  ]);
  const rateMatch = text.match(/(?:Umsatzsteuer|MwSt\.?|USt\.?|VAT)[^\n%]{0,25}?(\d{1,2})\s*%/i);
  const rate = rateMatch ? Number(rateMatch[1]) : 19;

  let computedNet = net;
  if (computedNet == null && gross != null && Number.isFinite(rate)) {
    computedNet = Math.round((gross / (1 + rate / 100)) * 100) / 100;
  }
  if (computedNet == null && gross != null && tax != null) {
    computedNet = Math.max(0, Math.round((gross - tax) * 100) / 100);
  }
  if (computedNet == null) computedNet = 0;

  if (gross != null) foundFields.push("Bruttobetrag");
  if (net != null) foundFields.push("Nettobetrag");

  const detectedVatIds = [...new Set(text.match(/\bDE\d{9}\b/g) ?? [])];
  if (detectedVatIds.length > 0) {
    summary.push(
      `Gefundene deutsche USt-IdNr.: ${detectedVatIds.join(", ")}. Die Zuordnung zu Verkäufer und Käufer bitte prüfen und die Felder manuell ergänzen.`,
    );
  }

  data.lines = [
    {
      id: "line-1",
      name: "Leistung laut PDF-Rechnung",
      description: "Automatisch übernommene Sammelposition – bitte aufteilen und prüfen.",
      quantity: 1,
      unit: "C62",
      unitPrice: computedNet,
      taxRate: [19, 7, 0].includes(rate) ? rate : 19,
    },
  ];

  data.notes = "";
  summary.push("Rechnungsdaten wurden aus dem PDF-Text vorgeschlagen.");
  summary.push("Namen, Anschriften und Positionen bitte vollständig prüfen und ergänzen.");
  summary.push("Es wird nur die erste erkannte Position als Sammelposition übernommen.");

  return { data, foundFields, summary };
}
