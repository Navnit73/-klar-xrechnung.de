import { XMLParser, XMLValidator } from "fast-xml-parser";
import {
  XRECHNUNG_CUSTOMIZATION_ID,
  ZUGFERD_CUSTOMIZATION_ID,
  type InvoiceData,
  type InvoiceLine,
  type InvoiceParty,
  type InvoiceSyntax,
  type InvoiceTaxMode,
  type ParsedInvoice,
  type ParsedTaxGroup,
  type ReportedTotals,
  type TaxCategory,
} from "./types";
import { computeTotals } from "./money";
import { ciiToDate, isValidISODate } from "./dates";

export class InvoiceParseError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "InvoiceParseError";
    this.code = code;
  }
}

type XmlRecord = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
  htmlEntities: false,
});

function rec(value: unknown): XmlRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as XmlRecord)
    : null;
}

function first(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value;
}

function all(value: unknown): unknown[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function text(value: unknown): string {
  const node = first(value);
  if (node == null) return "";
  if (typeof node === "string") return node.trim();
  if (typeof node === "number" || typeof node === "boolean") return String(node).trim();
  const r = rec(node);
  if (!r) return "";
  const inner = r["#text"];
  return typeof inner === "string" || typeof inner === "number" ? String(inner).trim() : "";
}

function attr(value: unknown, name: string): string {
  const r = rec(first(value));
  if (!r) return "";
  const raw = r[`@_${name}`];
  return raw == null ? "" : String(raw).trim();
}

function path(value: unknown, ...keys: string[]): unknown {
  let current = value;
  for (const key of keys) {
    const r = rec(first(current));
    if (!r) return undefined;
    current = r[key];
  }
  return current;
}

function ptext(value: unknown, ...keys: string[]): string {
  return text(path(value, ...keys));
}

function cents(value: unknown): number | null {
  const raw = text(value).replace(/\s/g, "");
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : null;
}

function numeric(value: unknown): number | null {
  const raw = text(value);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function boolText(value: unknown): boolean {
  return text(value).toLowerCase() === "true" || text(value) === "1";
}

function asCategory(value: string): TaxCategory {
  const normalised = value.trim().toUpperCase();
  if (["S", "Z", "E", "AE", "K", "G", "O", "L", "M"].includes(normalised)) {
    return normalised as TaxCategory;
  }
  return "S";
}

export function prepareXml(raw: string): string {
  return raw.replace(/^\uFEFF/, "").trim();
}

export function checkXmlWellFormed(xml: string): { ok: boolean; error?: string } {
  const cleaned = prepareXml(xml);
  if (!cleaned) return { ok: false, error: "Die Datei ist leer." };
  if (/<!DOCTYPE|<!ENTITY/i.test(cleaned)) {
    return {
      ok: false,
      error: "XML-Dateien mit DOCTYPE- oder ENTITY-Deklarationen werden aus Sicherheitsgründen abgelehnt.",
    };
  }
  const validation = XMLValidator.validate(cleaned);
  if (validation !== true) {
    const err = validation?.err;
    return {
      ok: false,
      error: err
        ? `XML ist nicht wohlgeformt (Zeile ${err.line}, Spalte ${err.col}): ${err.msg}`
        : "XML ist nicht wohlgeformt.",
    };
  }
  return { ok: true };
}

export function describeProfile(customizationId: string, syntax: InvoiceSyntax): string {
  const id = customizationId.trim();
  if (id === XRECHNUNG_CUSTOMIZATION_ID) return `XRechnung 3.0.2 (${syntax})`;
  if (/xrechnung_2\./i.test(id)) return `XRechnung 2.x (${syntax})`;
  if (id === ZUGFERD_CUSTOMIZATION_ID) {
    return syntax === "CII"
      ? "ZUGFeRD / Factur-X – Profil EN 16931"
      : "EN 16931 (UBL)";
  }
  if (/factur-x\.eu:1p0:(minimum|basicwl|basic|en16931|extended)/i.test(id)) {
    const profile = id.match(/factur-x\.eu:1p0:([a-z0-9]+)/i)?.[1] ?? "";
    return `Factur-X / ZUGFeRD – Profil ${profile.toUpperCase()}`;
  }
  if (/peppol/i.test(id)) return `Peppol BIS Billing (${syntax})`;
  if (/zugferd\.de/i.test(id)) return `ZUGFeRD (${syntax})`;
  if (/cen\.eu:en16931:2017/i.test(id)) return `EN 16931 (${syntax})`;
  return id ? `Unbekanntes Profil (${syntax})` : "Keine Profilkennung";
}

function inferTaxMode(
  categories: TaxCategory[],
  notes: string[],
): InvoiceTaxMode {
  if (categories.length > 0 && categories.every((category) => category === "AE")) {
    return "reverseCharge";
  }
  if (
    categories.length > 0 &&
    categories.every((category) => category === "E") &&
    notes.some((note) => /kleinunternehmer|§\s*19|19\s*ustg/i.test(note))
  ) {
    return "kleinunternehmer";
  }
  return "standard";
}

function emptyParty(): InvoiceParty {
  return {
    name: "",
    street: "",
    postalCode: "",
    city: "",
    country: "DE",
    email: "",
    phone: "",
    contactName: "",
    vatId: "",
    taxNumber: "",
    sellerId: "",
    legalRegistrationId: "",
    electronicAddress: "",
    electronicAddressScheme: "",
  };
}

function parseUblParty(value: unknown): InvoiceParty {
  const party = emptyParty();
  const node = rec(value);
  if (!node) return party;

  const legal = first(node.PartyLegalEntity);
  party.name = ptext(legal, "RegistrationName");
  party.legalRegistrationId = ptext(legal, "CompanyID");

  const identification = all(node.PartyIdentification)[0];
  party.sellerId = ptext(identification, "ID");

  party.street = ptext(node.PostalAddress, "StreetName");
  party.city = ptext(node.PostalAddress, "CityName");
  party.postalCode = ptext(node.PostalAddress, "PostalZone");
  party.country = ptext(node.PostalAddress, "Country", "IdentificationCode");

  for (const taxScheme of all(node.PartyTaxScheme)) {
    const id = ptext(taxScheme, "CompanyID");
    const scheme = ptext(taxScheme, "TaxScheme", "ID").toUpperCase();
    if (scheme === "VAT") party.vatId = id;
    else if (scheme === "FC") party.taxNumber = id;
    else if (id && !party.vatId) party.vatId = id;
  }

  const contact = first(node.Contact);
  party.contactName = ptext(contact, "Name");
  party.phone = ptext(contact, "Telephone");
  party.email = ptext(contact, "ElectronicMail");

  const endpointNode = first(node.EndpointID);
  const endpointId = text(endpointNode);
  const endpointScheme = attr(endpointNode, "schemeID");
  if (endpointId) {
    party.electronicAddress = endpointId;
    party.electronicAddressScheme = endpointScheme;
    if (!party.email && endpointScheme.toUpperCase() === "EM") {
      party.email = endpointId;
    }
  }
  return party;
}

function parseCiiParty(value: unknown): InvoiceParty {
  const party = emptyParty();
  const node = rec(value);
  if (!node) return party;

  party.name = ptext(node, "Name");
  party.legalRegistrationId = ptext(node, "SpecifiedLegalOrganization", "ID");
  party.sellerId = ptext(node, "ID");

  const address = first(node.PostalTradeAddress);
  party.street = ptext(address, "LineOne");
  party.city = ptext(address, "CityName");
  party.postalCode = ptext(address, "PostcodeCode");
  party.country = ptext(address, "CountryID");

  for (const taxRegistration of all(node.SpecifiedTaxRegistration)) {
    const id = ptext(taxRegistration, "ID");
    const scheme = attr(path(taxRegistration, "ID"), "schemeID").toUpperCase();
    if (scheme === "VA") party.vatId = id;
    else if (scheme === "FC") party.taxNumber = id;
    else if (id && !party.vatId) party.vatId = id;
  }

  const contact = first(node.DefinedTradeContact);
  party.contactName = ptext(contact, "PersonName");
  party.phone = ptext(contact, "TelephoneUniversalCommunication", "CompleteNumber");
  party.email = ptext(contact, "EmailURIUniversalCommunication", "URIID");

  const uriNode = first(node.URIUniversalCommunication);
  const uri = outNodeUri(uriNode);
  if (uri.value) {
    party.electronicAddress = uri.value;
    party.electronicAddressScheme = uri.scheme;
    if (!party.email && uri.scheme.toUpperCase() === "EM") {
      party.email = uri.value;
    }
  }
  return party;
}

function outNodeUri(value: unknown): { value: string; scheme: string } {
  const node = first(value);
  const valueNode = path(node, "URIID");
  return { value: text(valueNode), scheme: attr(valueNode, "schemeID") };
}

function parseUblTaxGroup(value: unknown): ParsedTaxGroup | null {
  const node = rec(value);
  if (!node) return null;
  const category = asCategory(ptext(node, "TaxCategory", "ID") || "S");
  const rate = numeric(path(node, "TaxCategory", "Percent")) ?? 0;
  const basis = cents(path(node, "TaxableAmount")) ?? 0;
  const tax = cents(path(node, "TaxAmount")) ?? 0;
  return {
    category,
    rate,
    basisCents: basis,
    taxCents: tax,
    exemptionReason: ptext(node, "TaxCategory", "TaxExemptionReason") || undefined,
  };
}

function parseUblLine(value: unknown, index: number): InvoiceLine {
  const node = rec(value);
  const id = text(path(node, "ID")) || String(index + 1);
  const quantityNode = path(node, "InvoicedQuantity");
  const quantity = numeric(quantityNode) ?? 0;
  const unit = attr(quantityNode, "unitCode");
  const item = first(path(node, "Item"));
  const categoryNode = first(path(item, "ClassifiedTaxCategory"));
  return {
    id,
    name: ptext(item, "Name") || `Position ${index + 1}`,
    description: ptext(item, "Description"),
    quantity,
    unit,
    unitPrice: (cents(path(node, "Price", "PriceAmount")) ?? 0) / 100,
    taxRate: numeric(path(categoryNode, "Percent")) ?? 0,
    taxCategory: asCategory(ptext(categoryNode, "ID") || "S"),
  };
}

function parseCiiTaxGroup(value: unknown): ParsedTaxGroup | null {
  const node = rec(value);
  if (!node) return null;
  return {
    category: asCategory(ptext(node, "CategoryCode") || "S"),
    rate: numeric(path(node, "RateApplicablePercent")) ?? 0,
    basisCents: cents(path(node, "BasisAmount")) ?? 0,
    taxCents: cents(path(node, "CalculatedAmount")) ?? 0,
    exemptionReason: ptext(node, "ExemptionReason") || undefined,
  };
}

function parseCiiLine(value: unknown, index: number): InvoiceLine {
  const node = rec(value);
  const id = text(path(node, "AssociatedDocumentLineDocument", "LineID")) || String(index + 1);
  const quantityNode = path(node, "SpecifiedLineTradeDelivery", "BilledQuantity");
  const taxNode = first(
    all(path(node, "SpecifiedLineTradeSettlement", "ApplicableTradeTax")).find(
      (candidate) => ptext(candidate, "TypeCode").toUpperCase() === "VAT",
    ),
  );
  return {
    id,
    name: ptext(node, "SpecifiedTradeProduct", "Name") || `Position ${index + 1}`,
    description: ptext(node, "SpecifiedTradeProduct", "Description"),
    quantity: numeric(quantityNode) ?? 0,
    unit: attr(quantityNode, "unitCode"),
    unitPrice:
      (cents(
        path(node, "SpecifiedLineTradeAgreement", "NetPriceProductTradePrice", "ChargeAmount"),
      ) ?? 0) / 100,
    taxRate: numeric(path(taxNode, "RateApplicablePercent")) ?? 0,
    taxCategory: asCategory(ptext(taxNode, "CategoryCode") || "S"),
  };
}

function detectAllowanceFlags(
  allowanceCharges: unknown[],
  lineValues: unknown[],
  pathInLine: string,
): { allowances: boolean; charges: boolean } {
  let allowances = false;
  let charges = false;
  for (const entry of allowanceCharges) {
    if (boolText(path(entry, "ChargeIndicator"))) charges = true;
    else allowances = true;
  }
  for (const line of lineValues) {
    for (const entry of all(path(line, pathInLine))) {
      if (boolText(path(entry, "ChargeIndicator"))) charges = true;
      else allowances = true;
    }
  }
  return { allowances, charges };
}

function makeReportedTotals(input: {
  lineExtension?: number | null;
  taxExclusive?: number | null;
  taxInclusive?: number | null;
  taxTotal?: number | null;
  payable?: number | null;
  prepaid?: number | null;
  rounding?: number | null;
  allowance?: number | null;
  charge?: number | null;
}): ReportedTotals {
  return {
    lineExtensionCents: input.lineExtension ?? null,
    taxExclusiveCents: input.taxExclusive ?? null,
    taxInclusiveCents: input.taxInclusive ?? null,
    taxTotalCents: input.taxTotal ?? null,
    payableCents: input.payable ?? null,
    prepaidCents: input.prepaid ?? null,
    roundingCents: input.rounding ?? null,
    allowanceCents: input.allowance ?? null,
    chargeCents: input.charge ?? null,
  };
}

export function parseInvoiceXml(raw: string): ParsedInvoice {
  const xml = prepareXml(raw);
  const wellFormed = checkXmlWellFormed(xml);
  if (!wellFormed.ok) {
    throw new InvoiceParseError("XML-01", wellFormed.error ?? "XML konnte nicht gelesen werden.");
  }

  let parsed: unknown;
  try {
    parsed = parser.parse(xml);
  } catch {
    throw new InvoiceParseError("XML-01", "XML konnte nicht gelesen werden.");
  }

  const top = rec(parsed);
  if (!top) throw new InvoiceParseError("XML-02", "Die Datei enthält kein XML-Dokument.");
  if (top.CreditNote) {
    throw new InvoiceParseError(
      "FORMAT-03",
      "Gutschriften werden derzeit nicht unterstützt. Bitte eine Rechnung (Invoice) verwenden.",
    );
  }
  if (top.Invoice) return parseUblInvoice(xml, rec(top.Invoice)!);
  if (top.CrossIndustryInvoice) return parseCiiInvoice(xml, rec(top.CrossIndustryInvoice)!);

  const root = Object.keys(top).find((key) => !key.startsWith("?") && top[key] != null);
  throw new InvoiceParseError(
    "FORMAT-02",
    `Nicht unterstütztes XML-Format${root ? ` (Wurzelelement: ${root})` : ""}. Unterstützt werden XRechnung-UBL und ZUGFeRD-/Factur-X-CII.`,
  );
}

function parseUblInvoice(xml: string, root: XmlRecord): ParsedInvoice {
  const customizationId = text(root.CustomizationID);
  const declaredProfileId = text(root.ProfileID);
  const invoiceNumber = text(root.ID);
  const issueDate = text(root.IssueDate);
  const dueDate = text(root.DueDate);
  const deliveryDate = text(path(root, "Delivery", "ActualDeliveryDate"));
  const typeCode = text(root.InvoiceTypeCode);
  const currency = text(root.DocumentCurrencyCode);
  const buyerReference = text(root.BuyerReference);
  const notes = all(root.Note).map(text).filter(Boolean);
  const seller = parseUblParty(path(root, "AccountingSupplierParty", "Party"));
  const buyer = parseUblParty(path(root, "AccountingCustomerParty", "Party"));

  const paymentMeans = first(root.PaymentMeans);
  const paymentMeansCode = ptext(paymentMeans, "PaymentMeansCode");
  const iban = ptext(paymentMeans, "PayeeFinancialAccount", "ID");
  const bic = ptext(paymentMeans, "PayeeFinancialAccount", "FinancialInstitutionBranch", "ID");
  const paymentTerms = all(root.PaymentTerms).map((term) => ptext(term, "Note")).filter(Boolean).join("\n");

  const taxTotals = all(root.TaxTotal);
  const taxTotalNode =
    taxTotals.find((entry) => all(path(entry, "TaxSubtotal")).length > 0) ?? taxTotals[0];
  const reportedTaxGroups = all(path(taxTotalNode, "TaxSubtotal"))
    .map(parseUblTaxGroup)
    .filter((entry): entry is ParsedTaxGroup => entry !== null);

  const lines = all(root.InvoiceLine).map(parseUblLine);
  const reportedLineNetCents = all(root.InvoiceLine).map(
    (line) => cents(path(line, "LineExtensionAmount")) ?? 0,
  );

  const monetary = first(root.LegalMonetaryTotal);
  const reportedTotals = makeReportedTotals({
    lineExtension: cents(path(monetary, "LineExtensionAmount")),
    taxExclusive: cents(path(monetary, "TaxExclusiveAmount")),
    taxInclusive: cents(path(monetary, "TaxInclusiveAmount")),
    taxTotal: cents(path(taxTotalNode, "TaxAmount")),
    payable: cents(path(monetary, "PayableAmount")),
    prepaid: cents(path(monetary, "PrepaidAmount")),
    rounding: cents(path(monetary, "PayableRoundingAmount")),
    allowance: cents(path(monetary, "AllowanceTotalAmount")),
    charge: cents(path(monetary, "ChargeTotalAmount")),
  });

  const lineAllowanceCharges = all(root.InvoiceLine).flatMap((line) => all(path(line, "AllowanceCharge")));
  const headerAllowanceCharges = all(root.AllowanceCharge);
  const flags = detectAllowanceFlags(headerAllowanceCharges, [], "");
  let hasAllowances = flags.allowances;
  let hasCharges = flags.charges;
  for (const ac of lineAllowanceCharges) {
    if (boolText(path(ac, "ChargeIndicator"))) hasCharges = true;
    else hasAllowances = true;
  }
  // A document-level AllowanceCharge is not represented by the line objects, so line totals
  // are checked only when no such blocks exist.
  const effectiveAllowances = hasAllowances || headerAllowanceCharges.length > 0;
  const effectiveCharges = hasCharges || headerAllowanceCharges.length > 0;

  const categories = reportedTaxGroups.map((group) => group.category);
  const taxMode = inferTaxMode(categories, notes);
  const calculated = computeTotals({
    invoiceNumber,
    issueDate,
    dueDate,
    buyerReference,
    paymentTerms,
    iban,
    bic,
    notes: notes.join("\n"),
    currency,
    paymentMeansCode,
    taxMode,
    seller,
    buyer,
    lines,
  });

  const data: InvoiceData = {
    invoiceNumber,
    issueDate,
    deliveryDate,
    dueDate,
    buyerReference,
    paymentTerms,
    iban,
    bic,
    notes: notes.join("\n"),
    currency,
    paymentMeansCode,
    taxMode,
    exemptionReason:
      reportedTaxGroups.find((group) => group.category === "E")?.exemptionReason ?? "",
    seller,
    buyer,
    lines,
  };

  return {
    syntax: "UBL",
    root: "Invoice",
    customizationId,
    profileName: describeProfile(customizationId, "UBL"),
    declaredProfileId,
    reportedLineNetCents,
    typeCode,
    data,
    totals: calculated,
    reportedTotals,
    reportedTaxGroups,
    hasAllowances: effectiveAllowances,
    hasCharges: effectiveCharges,
    warnings: [],
    raw: xml,
  };
}

function parseCiiInvoice(xml: string, root: XmlRecord): ParsedInvoice {
  const context = first(root.ExchangedDocumentContext);
  const customizationId = ptext(context, "GuidelineSpecifiedDocumentContextParameter", "ID");
  const declaredProfileId = ptext(context, "BusinessProcessSpecifiedDocumentContextParameter", "ID");
  const document = first(root.ExchangedDocument);
  const invoiceNumber = ptext(document, "ID");
  const issueDate = ciiToDate(ptext(document, "IssueDateTime", "DateTimeString"));
  const typeCode = ptext(document, "TypeCode");
  const notes = all(path(document, "IncludedNote")).map((note) => ptext(note, "Content")).filter(Boolean);

  const transaction = rec(first(root.SupplyChainTradeTransaction)) ?? {};
  const agreement = rec(first(path(transaction, "ApplicableHeaderTradeAgreement"))) ?? {};
  const delivery = rec(first(path(transaction, "ApplicableHeaderTradeDelivery"))) ?? {};
  const settlement = rec(first(path(transaction, "ApplicableHeaderTradeSettlement"))) ?? {};
  const deliveryDate = ciiToDate(
    ptext(delivery, "ActualDeliverySupplyChainEvent", "OccurrenceDateTime", "DateTimeString"),
  );
  const currency = ptext(settlement, "InvoiceCurrencyCode");
  const buyerReference = ptext(agreement, "BuyerReference");

  const seller = parseCiiParty(path(agreement, "SellerTradeParty"));
  const buyer = parseCiiParty(path(agreement, "BuyerTradeParty"));

  const paymentMeans = first(settlement.SpecifiedTradeSettlementPaymentMeans);
  const paymentMeansCode = ptext(paymentMeans, "TypeCode");
  const iban = ptext(paymentMeans, "PayeePartyCreditorFinancialAccount", "IBANID");
  const bic = ptext(paymentMeans, "PayeeSpecifiedCreditorFinancialInstitution", "BICID");

  const paymentTermsNode = first(settlement.SpecifiedTradePaymentTerms);
  const paymentTerms = ptext(paymentTermsNode, "Description");
  const dueDate = ciiToDate(ptext(paymentTermsNode, "DueDateDateTime", "DateTimeString"));

  const reportedTaxGroups = all(settlement.ApplicableTradeTax)
    .map(parseCiiTaxGroup)
    .filter((entry): entry is ParsedTaxGroup => entry !== null);

  const lines = all(transaction.IncludedSupplyChainTradeLineItem).map(parseCiiLine);
  const reportedLineNetCents = all(transaction.IncludedSupplyChainTradeLineItem).map(
    (line) =>
      cents(
        path(
          line,
          "SpecifiedLineTradeSettlement",
          "SpecifiedTradeSettlementLineMonetarySummation",
          "LineTotalAmount",
        ),
      ) ?? 0,
  );

  const monetary = first(settlement.SpecifiedTradeSettlementHeaderMonetarySummation);
  const reportedTotals = makeReportedTotals({
    lineExtension: cents(path(monetary, "LineTotalAmount")),
    taxExclusive: cents(path(monetary, "TaxBasisTotalAmount")),
    taxInclusive: cents(path(monetary, "GrandTotalAmount")),
    taxTotal: cents(path(monetary, "TaxTotalAmount")),
    payable: cents(path(monetary, "DuePayableAmount")),
    prepaid: cents(path(monetary, "TotalPrepaidAmount")),
    rounding: cents(path(monetary, "RoundingAmount")),
    allowance: cents(path(monetary, "AllowanceTotalAmount")),
    charge: cents(path(monetary, "ChargeTotalAmount")),
  });

  const headerAllowances = all(settlement.SpecifiedTradeAllowanceCharge);
  const lineAllowances = all(transaction.IncludedSupplyChainTradeLineItem).flatMap((line) =>
    all(path(line, "SpecifiedLineTradeSettlement", "SpecifiedTradeAllowanceCharge")),
  );
  let hasAllowances = false;
  let hasCharges = false;
  for (const block of [...headerAllowances, ...lineAllowances]) {
    if (boolText(path(block, "ChargeIndicator", "Indicator"))) hasCharges = true;
    else hasAllowances = true;
  }

  const categories = reportedTaxGroups.map((group) => group.category);
  const taxMode = inferTaxMode(categories, notes);

  const data: InvoiceData = {
    invoiceNumber,
    issueDate,
    deliveryDate,
    dueDate,
    buyerReference,
    paymentTerms,
    iban,
    bic,
    notes: notes.join("\n"),
    currency,
    paymentMeansCode,
    taxMode,
    exemptionReason:
      reportedTaxGroups.find((group) => group.category === "E")?.exemptionReason ?? "",
    seller,
    buyer,
    lines,
  };

  const calculated = computeTotals(data);

  return {
    syntax: "CII",
    root: "CrossIndustryInvoice",
    customizationId,
    profileName: describeProfile(customizationId, "CII"),
    declaredProfileId,
    reportedLineNetCents,
    typeCode,
    data,
    totals: calculated,
    reportedTotals,
    reportedTaxGroups,
    hasAllowances,
    hasCharges,
    warnings: [],
    raw: xml,
  };
}

export function isXrechnungProfile(customizationId: string): boolean {
  return customizationId.trim() === XRECHNUNG_CUSTOMIZATION_ID;
}

export function isZugferdProfile(customizationId: string, syntax: InvoiceSyntax): boolean {
  const id = customizationId.trim();
  if (isXrechnungProfile(id) || /xrechnung_/i.test(id)) return false;
  if (syntax === "CII" && id === ZUGFERD_CUSTOMIZATION_ID) return true;
  if (/factur-x\.eu|zugferd\.de/i.test(id)) return true;
  return false;
}

export function isValidIsoDate(value: string): boolean {
  return isValidISODate(value);
}
