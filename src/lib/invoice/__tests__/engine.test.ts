import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createDemoInvoice } from "../examples";
import { computeTotals } from "../money";
import { generateUblInvoice, generateInvalidSampleUbl } from "../ubl";
import { generateCiiInvoice } from "../cii";
import { parseInvoiceXml } from "../parse";
import { validateInvoiceXml } from "../validate";
import { buildImportCandidate } from "../import";
import { extractInvoiceFromPdfText } from "../extract";
import { validateIban } from "../../iban";
import { germanVatCheckDigit, validateVatIdFormat } from "../../ustid";

describe("invoice calculations", () => {
  it("calculates the standard demo invoice with mixed VAT rates", () => {
    const data = createDemoInvoice("standard");
    const totals = computeTotals(data);
    expect(totals.netCents).toBe(313_700);
    expect(totals.taxCents).toBe(57_839);
    expect(totals.grossCents).toBe(371_539);
    expect(totals.groups).toHaveLength(2);
  });

  it("calculates Kleinunternehmer and reverse-charge invoices without VAT", () => {
    for (const mode of ["kleinunternehmer", "reverseCharge"] as const) {
      const totals = computeTotals(createDemoInvoice(mode));
      expect(totals.taxCents).toBe(0);
      expect(totals.grossCents).toBe(totals.netCents);
    }
  });
});

describe("XRechnung UBL", () => {
  it("generates a valid XRechnung 3.0.2 for standard, Kleinunternehmer and reverse charge", () => {
    for (const mode of ["standard", "kleinunternehmer", "reverseCharge"] as const) {
      const xml = generateUblInvoice(createDemoInvoice(mode));
      const report = validateInvoiceXml(xml, { target: "xrechnung" });
      expect(report.valid, report.issues.filter((issue) => issue.status === "fail").map((issue) => issue.message).join("; ")).toBe(true);
      expect(report.customizationId).toBe(
        "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0",
      );
    }
  });

  it("rejects an invalid UBL with missing buyer reference and wrong totals", () => {
    const xml = generateInvalidSampleUbl(createDemoInvoice("standard"));
    const report = validateInvoiceXml(xml, { target: "xrechnung" });
    expect(report.valid).toBe(false);
    expect(report.issues.some((issue) => issue.code === "BR-DE-15" && issue.status === "fail")).toBe(true);
    expect(report.issues.some((issue) => issue.code === "BR-CO-15" && issue.status === "fail")).toBe(true);
  });

  it("decodes XML entities correctly on import", () => {
    const xml = generateUblInvoice(createDemoInvoice("standard"));
    const parsed = parseInvoiceXml(xml);
    expect(parsed.data.seller.name).toBe("Muster & Partner GmbH");
  });

  it("uses a general reverse-charge note for EU customers", () => {
    const xml = generateUblInvoice(createDemoInvoice("reverseCharge"));
    expect(xml).toContain("Reverse Charge");
    expect(xml).not.toContain("gemäß § 13b UStG. Der Rechnungsbetrag");
  });

  it("rejects a ZUGFeRD invoice when an XRechnung is expected", () => {
    const xml = generateCiiInvoice(createDemoInvoice("standard"));
    const report = validateInvoiceXml(xml, { target: "xrechnung" });
    expect(report.valid).toBe(false);
    expect(report.issues.some((issue) => issue.code === "BT-24" && issue.status === "fail")).toBe(true);
  });
});

describe("ZUGFeRD CII", () => {
  it("generates a valid EN 16931 CII invoice", () => {
    const xml = generateCiiInvoice(createDemoInvoice("standard"));
    const report = validateInvoiceXml(xml, { target: "zugferd" });
    expect(report.valid, report.issues.filter((issue) => issue.status === "fail").map((issue) => issue.message).join("; ")).toBe(true);
    expect(report.syntax).toBe("CII");
  });

  it("rejects an XRechnung in the ZUGFeRD validator", () => {
    const report = validateInvoiceXml(generateUblInvoice(createDemoInvoice("standard")), {
      target: "zugferd",
    });
    expect(report.valid).toBe(false);
  });
});

describe("security and conversion helpers", () => {
  it("rejects XML with DOCTYPE declarations", () => {
    const report = validateInvoiceXml(
      '<?xml version="1.0"?><!DOCTYPE x [<!ENTITY e "boom">]><Invoice>&e;</Invoice>',
      { target: "auto" },
    );
    expect(report.valid).toBe(false);
    expect(report.issues[0]?.code).toBe("XML-01");
  });

  it("builds an editable XRechnung candidate from a ZUGFeRD invoice", () => {
    const parsed = parseInvoiceXml(generateCiiInvoice(createDemoInvoice("standard")));
    const candidate = buildImportCandidate(parsed);
    expect(candidate.blockingErrors).toEqual([]);
    expect(candidate.data?.invoiceNumber).toBe("RE-2026-0147");
    expect(candidate.data?.lines).toHaveLength(3);
    expect(candidate.data?.seller.name).toBe("Muster & Partner GmbH");
  });

  it("extracts invoice fields from PDF text", () => {
    const result = extractInvoiceFromPdfText(
      "Rechnungsnummer: RE-2026-0042\nRechnungsdatum: 01.12.2026\nLeistungsdatum: 28.11.2026\nFälligkeitsdatum: 15.12.2026\nBestellnummer: PO-7744\nNetto 1.000,00\nUmsatzsteuer 19 % 190,00\nGesamtbetrag 1.190,00\nIBAN DE02 1203 0000 0000 2020 51\ninfo@example.de",
    );
    expect(result.data.invoiceNumber).toBe("RE-2026-0042");
    expect(result.data.issueDate).toBe("2026-12-01");
    expect(result.data.dueDate).toBe("2026-12-15");
    expect(result.data.buyerReference).toBe("PO-7744");
    expect(result.data.iban).toBe("DE02120300000000202051");
    expect(result.data.lines[0].unitPrice).toBe(1000);
  });


  it("handles labels and values that are visually interleaved in PDF text", () => {
    const result = extractInvoiceFromPdfText(
      "10117 Berlin Rechnungsnummer\nTel. +49 30 12345678 · RE-2026-0147 rechnung@example.de Rechnungsdatum\n01.12.2026\n50667 Köln Referenz\nPO-2026-0147\nUSt-IdNr.: DE987654328\nNettobetrag 3.137,00\nRechnungsbetrag 3.715,39",
    );
    expect(result.data.invoiceNumber).toBe("RE-2026-0147");
    expect(result.data.buyerReference).toBe("PO-2026-0147");
    expect(result.data.seller.vatId).toBe("");
  });

  it("checks IBAN and German VAT ID rules", () => {
    expect(validateIban("DE02 1203 0000 0000 2020 51").valid).toBe(true);
    expect(validateIban("DE02 1203 0000 0000 2020 52").valid).toBe(false);
    expect(germanVatCheckDigit("11111112")).toBe(5);
    expect(validateVatIdFormat("DE123456788").checksum).toBe("ok");
    expect(validateVatIdFormat("DE123456789").checksum).toBe("failed");
  });

  it("reads the checked-in example files", () => {
    const ubl = readFileSync("public/beispiele/xrechnung-beispiel.xml", "utf8");
    const cii = readFileSync("public/beispiele/zugferd-beispiel.xml", "utf8");
    expect(validateInvoiceXml(ubl, { target: "xrechnung" }).valid).toBe(true);
    expect(validateInvoiceXml(cii, { target: "zugferd" }).valid).toBe(true);
  });
});
