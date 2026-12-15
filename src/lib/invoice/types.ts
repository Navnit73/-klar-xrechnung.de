export type InvoiceTaxMode = "standard" | "kleinunternehmer" | "reverseCharge";

export type TaxCategory = "S" | "Z" | "E" | "AE" | "K" | "G" | "O" | "L" | "M";

export interface InvoiceParty {
  name: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  email?: string;
  phone?: string;
  contactName?: string;
  vatId?: string;
  taxNumber?: string;
  /** Seller identifier assigned by the buyer (BT-29). */
  sellerId?: string;
  /** Legal registration identifier such as a commercial register number (BT-30 / BT-47). */
  legalRegistrationId?: string;
  electronicAddress?: string;
  electronicAddressScheme?: string;
}

export interface InvoiceLine {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  taxRate: number;
  /** Optional category from an imported invoice. Generated invoices derive it from the tax mode. */
  taxCategory?: TaxCategory;
}

export interface InvoiceData {
  invoiceNumber: string;
  issueDate: string;
  deliveryDate?: string;
  dueDate: string;
  buyerReference: string;
  paymentTerms: string;
  iban: string;
  bic?: string;
  notes?: string;
  currency: string;
  paymentMeansCode: string;
  taxMode: InvoiceTaxMode;
  exemptionReason?: string;
  seller: InvoiceParty;
  buyer: InvoiceParty;
  lines: InvoiceLine[];
}

export interface InvoiceTotalsLine {
  line: InvoiceLine;
  category: TaxCategory;
  rate: number;
  netCents: number;
  taxCents: number;
  grossCents: number;
  exemptionReason?: string;
}

export interface TaxGroup {
  category: TaxCategory;
  rate: number;
  basisCents: number;
  taxCents: number;
  exemptionReason?: string;
}

export interface InvoiceTotals {
  lines: InvoiceTotalsLine[];
  groups: TaxGroup[];
  netCents: number;
  taxCents: number;
  grossCents: number;
  payableCents: number;
}

export interface ReportedTotals {
  lineExtensionCents: number | null;
  taxExclusiveCents: number | null;
  taxInclusiveCents: number | null;
  taxTotalCents: number | null;
  payableCents: number | null;
  prepaidCents: number | null;
  roundingCents: number | null;
  allowanceCents: number | null;
  chargeCents: number | null;
}

export interface ParsedTaxGroup {
  category: TaxCategory;
  rate: number;
  basisCents: number;
  taxCents: number;
  exemptionReason?: string;
}

export type InvoiceSyntax = "UBL" | "CII";

export interface ParsedInvoice {
  syntax: InvoiceSyntax;
  root: "Invoice" | "CrossIndustryInvoice";
  customizationId: string;
  profileName: string;
  declaredProfileId: string;
  typeCode: string;
  reportedLineNetCents: number[];
  data: InvoiceData;
  totals: InvoiceTotals;
  reportedTotals: ReportedTotals;
  reportedTaxGroups: ParsedTaxGroup[];
  hasAllowances: boolean;
  hasCharges: boolean;
  warnings: string[];
  raw: string;
}

export interface InvoiceValidationIssue {
  code: string;
  label: string;
  status: "pass" | "fail" | "warn" | "info";
  message: string;
  field?: string;
}

export interface InvoiceValidationReport {
  target: "xrechnung" | "zugferd" | "auto";
  detectedFormat: string;
  detectedProfile: string;
  syntax: InvoiceSyntax | null;
  customizationId: string | null;
  valid: boolean;
  status: "passed" | "warnings" | "failed";
  issues: InvoiceValidationIssue[];
  passedCount: number;
  failedCount: number;
  warningCount: number;
  parsed: ParsedInvoice | null;
}

export const XRECHNUNG_CUSTOMIZATION_ID =
  "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0";
export const XRECHNUNG_PROFILE_ID =
  "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0";
export const ZUGFERD_CUSTOMIZATION_ID = "urn:cen.eu:en16931:2017";

export const EU_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE",
] as const;

export const COUNTRY_NAMES: Record<string, string> = {
  DE: "Deutschland", AT: "Österreich", CH: "Schweiz", FR: "Frankreich",
  NL: "Niederlande", BE: "Belgien", LU: "Luxemburg", DK: "Dänemark",
  SE: "Schweden", FI: "Finnland", PL: "Polen", CZ: "Tschechien",
  AT2: "Österreich", IT: "Italien", ES: "Spanien", PT: "Portugal",
  IE: "Irland", GR: "Griechenland", HU: "Ungarn", RO: "Rumänien",
  BG: "Bulgarien", HR: "Kroatien", SI: "Slowenien", SK: "Slowakei",
  EE: "Estland", LV: "Lettland", LT: "Litauen", MT: "Malta", CY: "Zypern",
  GB: "Vereinigtes Königreich", US: "USA", TR: "Türkei", CN: "China",
  IN: "Indien", JP: "Japan", AU: "Australien", CA: "Kanada",
};

export const INVOICE_UNITS: { code: string; label: string }[] = [
  { code: "C62", label: "Stück (C62)" },
  { code: "HUR", label: "Stunde (HUR)" },
  { code: "DAY", label: "Tag (DAY)" },
  { code: "MON", label: "Monat (MON)" },
  { code: "KWH", label: "Kilowattstunde (KWH)" },
  { code: "LTR", label: "Liter (LTR)" },
  { code: "MTR", label: "Meter (MTR)" },
  { code: "KGM", label: "Kilogramm (KGM)" },
  { code: "TNE", label: "Tonne (TNE)" },
  { code: "XPP", label: "Packung (XPP)" },
];

export const TAX_MODE_LABELS: Record<InvoiceTaxMode, string> = {
  standard: "Regelbesteuerung",
  kleinunternehmer: "Kleinunternehmer nach § 19 UStG",
  reverseCharge: "Reverse Charge",
};

export const KLEINUNTERNEHMER_NOTE =
  "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).";

export function reverseChargeNoteFor(country: string | undefined): string {
  return country?.toUpperCase() === "DE"
    ? "Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG. Der Rechnungsbetrag enthält keine Umsatzsteuer."
    : "Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge). Der Rechnungsbetrag enthält keine Umsatzsteuer.";
}

export function reverseChargeReasonFor(country: string | undefined): string {
  return country?.toUpperCase() === "DE"
    ? "Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG"
    : "Reverse Charge – Steuerschuldnerschaft des Leistungsempfängers";
}

export function legalNoteForInvoice(
  data: Pick<InvoiceData, "taxMode" | "buyer">,
): string {
  if (data.taxMode === "kleinunternehmer") return KLEINUNTERNEHMER_NOTE;
  if (data.taxMode === "reverseCharge") return reverseChargeNoteFor(data.buyer.country);
  return "";
}

export const STANDARD_EXEMPTION_REASON = "Steuerbefreite Leistung gemäß § 4 UStG";
