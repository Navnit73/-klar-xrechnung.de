import {
  legalNoteForInvoice,
  XRECHNUNG_CUSTOMIZATION_ID,
  XRECHNUNG_PROFILE_ID,
  type InvoiceData,
  type InvoiceParty,
} from "./types";
import { computeTotals, formatCentsXML, formatRateXML } from "./money";
import { XmlBuilder } from "./xml-builder";

function endpoint(party: InvoiceParty): { id: string; scheme: string } | null {
  const id = party.electronicAddress?.trim() || party.email?.trim() || "";
  if (!id) return null;
  const scheme = party.electronicAddressScheme?.trim() || "EM";
  return { id, scheme };
}

function writeParty(
  b: XmlBuilder,
  tag: "cac:AccountingSupplierParty" | "cac:AccountingCustomerParty",
  party: InvoiceParty,
  withContact: boolean,
): void {
  b.open(tag).open("cac:Party");
  const ep = endpoint(party);
  if (ep) {
    b.leaf("cbc:EndpointID", ep.id, { schemeID: ep.scheme });
  }
  if (withContact && party.sellerId) {
    b.open("cac:PartyIdentification")
      .leaf("cbc:ID", party.sellerId)
      .close("cac:PartyIdentification");
  }
  b.open("cac:PostalAddress");
  if (party.street) b.leaf("cbc:StreetName", party.street);
  if (party.city) b.leaf("cbc:CityName", party.city);
  if (party.postalCode) b.leaf("cbc:PostalZone", party.postalCode);
  b.open("cac:Country").leaf("cbc:IdentificationCode", party.country || "DE").close("cac:Country");
  b.close("cac:PostalAddress");

  if (party.vatId) {
    b.open("cac:PartyTaxScheme")
      .leaf("cbc:CompanyID", party.vatId)
      .open("cac:TaxScheme")
      .leaf("cbc:ID", "VAT")
      .close("cac:TaxScheme")
      .close("cac:PartyTaxScheme");
  }
  if (party.taxNumber) {
    b.open("cac:PartyTaxScheme")
      .leaf("cbc:CompanyID", party.taxNumber)
      .open("cac:TaxScheme")
      .leaf("cbc:ID", "FC")
      .close("cac:TaxScheme")
      .close("cac:PartyTaxScheme");
  }

  b.open("cac:PartyLegalEntity");
  b.leaf("cbc:RegistrationName", party.name);
  if (party.legalRegistrationId) {
    b.leaf("cbc:CompanyID", party.legalRegistrationId);
  }
  b.close("cac:PartyLegalEntity");

  if (withContact) {
    const hasContact = Boolean(party.contactName || party.phone || party.email);
    if (hasContact) {
      b.open("cac:Contact");
      if (party.contactName) b.leaf("cbc:Name", party.contactName);
      if (party.phone) b.leaf("cbc:Telephone", party.phone);
      if (party.email) b.leaf("cbc:ElectronicMail", party.email);
      b.close("cac:Contact");
    }
  }
  b.close("cac:Party").close(tag);
}

export function generateUblInvoice(data: InvoiceData): string {
  const totals = computeTotals(data);
  const currency = data.currency || "EUR";
  const b = new XmlBuilder({ declaration: true });

  b.open("Invoice", {
    xmlns: "urn:oasis:names:specification:ubl:schema:xsd:Invoice-2",
    "xmlns:cac":
      "urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2",
    "xmlns:cbc":
      "urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2",
  });

  b.leaf("cbc:CustomizationID", XRECHNUNG_CUSTOMIZATION_ID);
  b.leaf("cbc:ProfileID", XRECHNUNG_PROFILE_ID);
  b.leaf("cbc:ID", data.invoiceNumber);
  b.leaf("cbc:IssueDate", data.issueDate);
  if (data.dueDate) b.leaf("cbc:DueDate", data.dueDate);
  b.leaf("cbc:InvoiceTypeCode", "380");

  const notes: string[] = [];
  const legalNote = legalNoteForInvoice(data);
  if (legalNote) notes.push(legalNote);
  if (data.notes?.trim()) notes.push(data.notes.trim());
  for (const note of notes) {
    b.leaf("cbc:Note", note);
  }

  b.leaf("cbc:DocumentCurrencyCode", currency);
  if (data.buyerReference?.trim()) {
    b.leaf("cbc:BuyerReference", data.buyerReference.trim());
  }

  writeParty(b, "cac:AccountingSupplierParty", data.seller, true);
  writeParty(b, "cac:AccountingCustomerParty", data.buyer, false);

  if (data.deliveryDate) {
    b.open("cac:Delivery").leaf("cbc:ActualDeliveryDate", data.deliveryDate).close("cac:Delivery");
  }

  b.open("cac:PaymentMeans");
  b.leaf("cbc:PaymentMeansCode", data.paymentMeansCode || "58");
  b.open("cac:PayeeFinancialAccount");
  b.leaf("cbc:ID", data.iban);
  if (data.bic) {
    b.open("cac:FinancialInstitutionBranch")
      .leaf("cbc:ID", data.bic)
      .close("cac:FinancialInstitutionBranch");
  }
  b.close("cac:PayeeFinancialAccount");
  b.close("cac:PaymentMeans");

  if (data.paymentTerms?.trim()) {
    b.open("cac:PaymentTerms").leaf("cbc:Note", data.paymentTerms.trim()).close("cac:PaymentTerms");
  }

  b.open("cac:TaxTotal");
  b.leaf("cbc:TaxAmount", formatCentsXML(totals.taxCents), { currencyID: currency });
  for (const group of totals.groups) {
    b.open("cac:TaxSubtotal");
    b.leaf("cbc:TaxableAmount", formatCentsXML(group.basisCents), { currencyID: currency });
    b.leaf("cbc:TaxAmount", formatCentsXML(group.taxCents), { currencyID: currency });
    b.open("cac:TaxCategory");
    b.leaf("cbc:ID", group.category);
    b.leaf("cbc:Percent", formatRateXML(group.rate));
    if (group.exemptionReason) b.leaf("cbc:TaxExemptionReason", group.exemptionReason);
    b.open("cac:TaxScheme").leaf("cbc:ID", "VAT").close("cac:TaxScheme");
    b.close("cac:TaxCategory");
    b.close("cac:TaxSubtotal");
  }
  b.close("cac:TaxTotal");

  b.open("cac:LegalMonetaryTotal");
  b.leaf("cbc:LineExtensionAmount", formatCentsXML(totals.netCents), { currencyID: currency });
  b.leaf("cbc:TaxExclusiveAmount", formatCentsXML(totals.netCents), { currencyID: currency });
  b.leaf("cbc:TaxInclusiveAmount", formatCentsXML(totals.grossCents), { currencyID: currency });
  b.leaf("cbc:PayableAmount", formatCentsXML(totals.payableCents), { currencyID: currency });
  b.close("cac:LegalMonetaryTotal");

  totals.lines.forEach((item, index) => {
    const { line, category, rate, netCents } = item;
    b.open("cac:InvoiceLine");
    b.leaf("cbc:ID", String(index + 1));
    b.leaf("cbc:InvoicedQuantity", String(line.quantity), { unitCode: line.unit || "C62" });
    b.leaf("cbc:LineExtensionAmount", formatCentsXML(netCents), { currencyID: currency });
    b.open("cac:Item");
    if (line.description?.trim()) b.leaf("cbc:Description", line.description.trim());
    b.leaf("cbc:Name", line.name);
    b.open("cac:ClassifiedTaxCategory");
    b.leaf("cbc:ID", category);
    b.leaf("cbc:Percent", formatRateXML(rate));
    b.open("cac:TaxScheme").leaf("cbc:ID", "VAT").close("cac:TaxScheme");
    b.close("cac:ClassifiedTaxCategory");
    b.close("cac:Item");
    b.open("cac:Price");
    b.leaf("cbc:PriceAmount", formatCentsXML(Math.round(line.unitPrice * 100)), {
      currencyID: currency,
    });
    b.close("cac:Price");
    b.close("cac:InvoiceLine");
  });

  b.close("Invoice");
  return b.toString();
}

export function generateInvalidSampleUbl(data: InvoiceData): string {
  return generateUblInvoice(data)
    .replace(/<cbc:BuyerReference>.*?<\/cbc:BuyerReference>/, "")
    .replace(
      /<cac:LegalMonetaryTotal>[\s\S]*?<\/cac:LegalMonetaryTotal>/,
      `<cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">0.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">0.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">0.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">0.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>`,
    );
}
