export {
  KLEINUNTERNEHMER_NOTE,
  XRECHNUNG_CUSTOMIZATION_ID,
  type InvoiceData,
  type ParsedInvoice,
} from "./types";

export function isXrechnungProfileCid(
  customizationId: string,
): boolean {
  return customizationId === "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0";
}
