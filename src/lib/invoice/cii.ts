import {
  legalNoteForInvoice,
  ZUGFERD_CUSTOMIZATION_ID,
  type InvoiceData,
  type InvoiceParty,
} from "./types";
import { computeTotals, formatCentsXML, formatRateXML, quantityXML } from "./money";
import { dateToCII } from "./dates";
import { XmlBuilder } from "./xml-builder";

function endpoint(party: InvoiceParty): { id: string; scheme: string } | null {
  const id = party.electronicAddress?.trim() || party.email?.trim() || "";
  if (!id) return null;
  return { id, scheme: party.electronicAddressScheme?.trim() || "EM" };
}

function writeTradeParty(
  b: XmlBuilder,
  tag: "ram:SellerTradeParty" | "ram:BuyerTradeParty",
  party: InvoiceParty,
  includeContact: boolean,
): void {
  b.open(tag);
  if (includeContact && party.sellerId) {
    b.leaf("ram:ID", party.sellerId);
  }
  b.leaf("ram:Name", party.name);
  if (party.legalRegistrationId) {
    b.open("ram:SpecifiedLegalOrganization")
      .leaf("ram:ID", party.legalRegistrationId)
      .close("ram:SpecifiedLegalOrganization");
  }
  if (includeContact && (party.contactName || party.phone || party.email)) {
    b.open("ram:DefinedTradeContact");
    if (party.contactName) b.leaf("ram:PersonName", party.contactName);
    if (party.phone) {
      b.open("ram:TelephoneUniversalCommunication")
        .leaf("ram:CompleteNumber", party.phone)
        .close("ram:TelephoneUniversalCommunication");
    }
    if (party.email) {
      b.open("ram:EmailURIUniversalCommunication")
        .leaf("ram:URIID", party.email)
        .close("ram:EmailURIUniversalCommunication");
    }
    b.close("ram:DefinedTradeContact");
  }

  b.open("ram:PostalTradeAddress");
  b.leaf("ram:PostcodeCode", party.postalCode);
  b.leaf("ram:LineOne", party.street);
  b.leaf("ram:CityName", party.city);
  b.leaf("ram:CountryID", party.country || "DE");
  b.close("ram:PostalTradeAddress");

  const ep = endpoint(party);
  if (ep) {
    b.open("ram:URIUniversalCommunication")
      .leaf("ram:URIID", ep.id, { schemeID: ep.scheme })
      .close("ram:URIUniversalCommunication");
  }

  if (party.vatId) {
    b.open("ram:SpecifiedTaxRegistration")
      .leaf("ram:ID", party.vatId, { schemeID: "VA" })
      .close("ram:SpecifiedTaxRegistration");
  }
  if (party.taxNumber) {
    b.open("ram:SpecifiedTaxRegistration")
      .leaf("ram:ID", party.taxNumber, { schemeID: "FC" })
      .close("ram:SpecifiedTaxRegistration");
  }
  b.close(tag);
}

export function generateCiiInvoice(data: InvoiceData): string {
  const totals = computeTotals(data);
  const currency = data.currency || "EUR";
  const b = new XmlBuilder({ declaration: true, declarationStandalone: true });

  b.open("rsm:CrossIndustryInvoice", {
    "xmlns:rsm": "urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100",
    "xmlns:ram":
      "urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100",
    "xmlns:udt": "urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100",
  });

  b.open("rsm:ExchangedDocumentContext")
    .open("ram:GuidelineSpecifiedDocumentContextParameter")
    .leaf("ram:ID", ZUGFERD_CUSTOMIZATION_ID)
    .close("ram:GuidelineSpecifiedDocumentContextParameter")
    .close("rsm:ExchangedDocumentContext");

  b.open("rsm:ExchangedDocument");
  b.leaf("ram:ID", data.invoiceNumber);
  b.leaf("ram:TypeCode", "380");
  b.open("ram:IssueDateTime")
    .leaf("udt:DateTimeString", dateToCII(data.issueDate), { format: "102" })
    .close("ram:IssueDateTime");

  const notes: string[] = [];
  const legalNote = legalNoteForInvoice(data);
  if (legalNote) notes.push(legalNote);
  if (data.notes?.trim()) notes.push(data.notes.trim());
  for (const note of notes) {
    b.open("ram:IncludedNote").leaf("ram:Content", note).close("ram:IncludedNote");
  }
  b.close("rsm:ExchangedDocument");

  b.open("rsm:SupplyChainTradeTransaction");

  totals.lines.forEach((item, index) => {
    const { line, category, rate, netCents } = item;
    b.open("ram:IncludedSupplyChainTradeLineItem");
    b.open("ram:AssociatedDocumentLineDocument")
      .leaf("ram:LineID", String(index + 1))
      .close("ram:AssociatedDocumentLineDocument");
    b.open("ram:SpecifiedTradeProduct");
    b.leaf("ram:Name", line.name);
    if (line.description?.trim()) b.leaf("ram:Description", line.description.trim());
    b.close("ram:SpecifiedTradeProduct");
    b.open("ram:SpecifiedLineTradeAgreement")
      .open("ram:NetPriceProductTradePrice")
      .leaf("ram:ChargeAmount", formatCentsXML(Math.round(line.unitPrice * 100)))
      .leaf("ram:BasisQuantity", "1")
      .close("ram:NetPriceProductTradePrice")
      .close("ram:SpecifiedLineTradeAgreement");
    b.open("ram:SpecifiedLineTradeDelivery")
      .leaf("ram:BilledQuantity", quantityXML(line.quantity), { unitCode: line.unit || "C62" })
      .close("ram:SpecifiedLineTradeDelivery");
    b.open("ram:SpecifiedLineTradeSettlement");
    b.open("ram:ApplicableTradeTax");
    b.leaf("ram:TypeCode", "VAT");
    b.leaf("ram:CategoryCode", category);
    b.leaf("ram:RateApplicablePercent", formatRateXML(rate));
    b.close("ram:ApplicableTradeTax");
    b.open("ram:SpecifiedTradeSettlementLineMonetarySummation")
      .leaf("ram:LineTotalAmount", formatCentsXML(netCents))
      .close("ram:SpecifiedTradeSettlementLineMonetarySummation");
    b.close("ram:SpecifiedLineTradeSettlement");
    b.close("ram:IncludedSupplyChainTradeLineItem");
  });

  b.open("ram:ApplicableHeaderTradeAgreement");
  if (data.buyerReference?.trim()) b.leaf("ram:BuyerReference", data.buyerReference.trim());
  writeTradeParty(b, "ram:SellerTradeParty", data.seller, true);
  writeTradeParty(b, "ram:BuyerTradeParty", data.buyer, false);
  b.close("ram:ApplicableHeaderTradeAgreement");

  b.open("ram:ApplicableHeaderTradeDelivery");
  if (data.deliveryDate) {
    b.open("ram:ActualDeliverySupplyChainEvent")
      .open("ram:OccurrenceDateTime")
      .leaf("udt:DateTimeString", dateToCII(data.deliveryDate), { format: "102" })
      .close("ram:OccurrenceDateTime")
      .close("ram:ActualDeliverySupplyChainEvent");
  }
  b.close("ram:ApplicableHeaderTradeDelivery");

  b.open("ram:ApplicableHeaderTradeSettlement");
  b.leaf("ram:PaymentReference", data.invoiceNumber);
  b.leaf("ram:InvoiceCurrencyCode", currency);
  b.open("ram:SpecifiedTradeSettlementPaymentMeans");
  b.leaf("ram:TypeCode", data.paymentMeansCode || "58");
  b.open("ram:PayeePartyCreditorFinancialAccount")
    .leaf("ram:IBANID", data.iban)
    .close("ram:PayeePartyCreditorFinancialAccount");
  if (data.bic) {
    b.open("ram:PayeeSpecifiedCreditorFinancialInstitution")
      .leaf("ram:BICID", data.bic)
      .close("ram:PayeeSpecifiedCreditorFinancialInstitution");
  }
  b.close("ram:SpecifiedTradeSettlementPaymentMeans");

  for (const group of totals.groups) {
    b.open("ram:ApplicableTradeTax");
    b.leaf("ram:CalculatedAmount", formatCentsXML(group.taxCents));
    b.leaf("ram:TypeCode", "VAT");
    if (group.exemptionReason) b.leaf("ram:ExemptionReason", group.exemptionReason);
    b.leaf("ram:BasisAmount", formatCentsXML(group.basisCents));
    b.leaf("ram:CategoryCode", group.category);
    b.leaf("ram:RateApplicablePercent", formatRateXML(group.rate));
    b.close("ram:ApplicableTradeTax");
  }

  if (data.paymentTerms?.trim() || data.dueDate) {
    b.open("ram:SpecifiedTradePaymentTerms");
    if (data.paymentTerms?.trim()) b.leaf("ram:Description", data.paymentTerms.trim());
    if (data.dueDate) {
      b.open("ram:DueDateDateTime")
        .leaf("udt:DateTimeString", dateToCII(data.dueDate), { format: "102" })
        .close("ram:DueDateDateTime");
    }
    b.close("ram:SpecifiedTradePaymentTerms");
  }

  b.open("ram:SpecifiedTradeSettlementHeaderMonetarySummation");
  b.leaf("ram:LineTotalAmount", formatCentsXML(totals.netCents));
  b.leaf("ram:TaxBasisTotalAmount", formatCentsXML(totals.netCents));
  b.leaf("ram:TaxTotalAmount", formatCentsXML(totals.taxCents), { currencyID: currency });
  b.leaf("ram:GrandTotalAmount", formatCentsXML(totals.grossCents));
  b.leaf("ram:DuePayableAmount", formatCentsXML(totals.payableCents));
  b.close("ram:SpecifiedTradeSettlementHeaderMonetarySummation");

  b.close("ram:ApplicableHeaderTradeSettlement");
  b.close("rsm:SupplyChainTradeTransaction");
  b.close("rsm:CrossIndustryInvoice");
  return b.toString();
}
