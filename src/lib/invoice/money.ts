import {
  KLEINUNTERNEHMER_NOTE,
  STANDARD_EXEMPTION_REASON,
  reverseChargeReasonFor,
  type InvoiceData,
  type InvoiceLine,
  type InvoiceTaxMode,
  type InvoiceTotals,
  type InvoiceTotalsLine,
  type TaxCategory,
  type TaxGroup,
} from "./types";

export const VAT_RATES = [19, 7, 0] as const;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function toCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/**
 * Parse German or international number input:
 * "1.234,56" -> 1234.56 | "1,234.56" -> 1234.56 | "12,5" -> 12.5
 */
export function parseNumberInput(value: string | number | null | undefined): number {
  if (typeof value === "number") return value;
  if (value == null) return NaN;
  let raw = String(value)
    .replace(/\u00a0/g, " ")
    .replace(/[€\s']/g, "")
    .replace(/EUR/gi, "")
    .trim();
  if (!raw) return NaN;
  let negative = false;
  if (/^\(.*\)$/.test(raw)) {
    negative = true;
    raw = raw.slice(1, -1);
  }
  raw = raw.replace(/[−–]/g, "-");
  const normalised = raw
    .replace(/[^\d,.\-+]/g, "")
    .replace(/(?!^)-/g, "");
  if (!normalised || normalised === "-" || normalised === "+") return NaN;

  let result: string;
  if (normalised.includes(",") && normalised.includes(".")) {
    const lastComma = normalised.lastIndexOf(",");
    const lastDot = normalised.lastIndexOf(".");
    if (lastComma > lastDot) {
      result = normalised.replace(/\./g, "").replace(",", ".");
    } else {
      result = normalised.replace(/,/g, "");
    }
  } else if (normalised.includes(",")) {
    const parts = normalised.split(",");
    if (parts.length > 2) {
      result = parts.slice(0, -1).join("") + "." + parts[parts.length - 1];
    } else {
      result = normalised.replace(",", ".");
    }
  } else if ((normalised.match(/\./g) ?? []).length > 1) {
    const parts = normalised.split(".");
    const last = parts[parts.length - 1];
    result = last.length > 2 ? parts.join("") : parts.slice(0, -1).join("") + "." + last;
  } else {
    result = normalised;
  }
  const parsed = Number(result);
  if (!Number.isFinite(parsed)) return NaN;
  return negative ? -parsed : parsed;
}

export function formatNumberInput(value: number): string {
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
    useGrouping: false,
  }).format(value);
}

export function formatMoneyInput(value: number): string {
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(value);
}

export function formatEURFromCents(cents: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatEUR(value: number): string {
  return formatEURFromCents(toCents(value));
}

export function formatNumberDE(value: number, digits = 2): string {
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercentDE(value: number): string {
  return `${formatNumberDE(value, Number.isInteger(value) ? 0 : 2)} %`;
}

export function formatRateXML(rate: number): string {
  return Number.isFinite(rate) ? String(Number(rate.toFixed(2))) : "0";
}

export function formatCentsXML(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function quantityXML(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return String(Number(value.toFixed(4))).replace(".", ".");
}

export function resolveTaxCategory(
  line: Pick<InvoiceLine, "taxRate" | "taxCategory">,
  mode: InvoiceTaxMode,
): TaxCategory {
  if (mode === "kleinunternehmer") return "E";
  if (mode === "reverseCharge") return "AE";
  if (line.taxCategory) return line.taxCategory;
  return line.taxRate > 0 ? "S" : "E";
}

export function resolveTaxExemptionReason(
  data: Pick<InvoiceData, "taxMode" | "exemptionReason" | "buyer">,
  category: TaxCategory,
): string | undefined {
  if (category === "AE") return reverseChargeReasonFor(data.buyer.country);
  if (category === "E") {
    if (data.taxMode === "kleinunternehmer") return KLEINUNTERNEHMER_NOTE;
    return data.exemptionReason?.trim() || STANDARD_EXEMPTION_REASON;
  }
  return undefined;
}

export function computeTotals(data: InvoiceData): InvoiceTotals {
  const groupMap = new Map<string, TaxGroup>();
  const lines: InvoiceTotalsLine[] = [];
  let netCents = 0;
  let taxCents = 0;

  for (const line of data.lines) {
    const category = resolveTaxCategory(line, data.taxMode);
    const rate = category === "S" ? line.taxRate : 0;
    const computedNet = Number.isFinite(line.quantity) && Number.isFinite(line.unitPrice)
      ? Math.round(line.quantity * toCents(line.unitPrice))
      : 0;
    const exemptionReason = resolveTaxExemptionReason(data, category);
    const lineTax =
      category === "S" ? Math.round((computedNet * rate) / 100) : 0;
    lines.push({
      line,
      category,
      rate,
      netCents: computedNet,
      taxCents: lineTax,
      grossCents: computedNet + lineTax,
      exemptionReason,
    });
    netCents += computedNet;
    taxCents += lineTax;
    const key = `${category}|${rate}`;
    const group = groupMap.get(key);
    if (group) {
      group.basisCents += computedNet;
      group.taxCents += lineTax;
    } else {
      groupMap.set(key, {
        category,
        rate,
        basisCents: computedNet,
        taxCents: lineTax,
        exemptionReason,
      });
    }
  }

  const categoryOrder: TaxCategory[] = ["S", "Z", "E", "AE", "K", "G", "O", "L", "M"];
  const groups = [...groupMap.values()].sort((a, b) => {
    if (a.category !== b.category) {
      return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    }
    return b.rate - a.rate;
  });

  return {
    lines,
    groups,
    netCents,
    taxCents,
    grossCents: netCents + taxCents,
    payableCents: netCents + taxCents,
  };
}

export function withMoney(amount: number): string {
  return formatEURFromCents(toCents(amount));
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
