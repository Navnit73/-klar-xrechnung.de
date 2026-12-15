import {
  XRECHNUNG_CUSTOMIZATION_ID,
  type InvoiceData,
  type InvoiceValidationIssue,
  type InvoiceValidationReport,
  type ParsedInvoice,
  type ParsedTaxGroup,
  type ReportedTotals,
} from "./types";
import {
  InvoiceParseError,
  checkXmlWellFormed,
  isXrechnungProfile,
  isZugferdProfile,
  parseInvoiceXml,
} from "./parse";
import { isValidISODate } from "./dates";
import { isValidIban } from "../iban";
import { validateVatIdFormat } from "../ustid";

type Target = "xrechnung" | "zugferd" | "auto";

const TOLERANCE = 1;
const XR_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SKONTO_LINE = /^#SKONTO#TAGE=\d+#PROZENT=\d+\.\d{2}(#BASISBETRAG=\d+\.\d{2})?#$/;

function approx(a: number, b: number, tolerance = TOLERANCE): boolean {
  return Math.abs(a - b) <= tolerance;
}

function amount(value: number | null): number {
  return value ?? 0;
}

function hasSellerIdentification(data: InvoiceData): boolean {
  return Boolean(data.seller.vatId || data.seller.sellerId || data.seller.legalRegistrationId);
}

function contactEmailValid(email: string): boolean {
  return XR_EMAIL.test(email.trim());
}

function phoneDigits(phone: string): number {
  return (phone.match(/\d/g) ?? []).length;
}

export interface ValidateInvoiceOptions {
  target?: Target;
}

function createReportBase(target: Target): InvoiceValidationReport {
  return {
    target,
    detectedFormat: "Unbekannt",
    detectedProfile: "Unbekannt",
    syntax: null,
    customizationId: null,
    valid: false,
    status: "failed",
    issues: [],
    passedCount: 0,
    failedCount: 0,
    warningCount: 0,
    parsed: null,
  };
}

function makeGetter(issues: InvoiceValidationIssue[]) {
  return {
    pass(code: string, label: string, message: string, field?: string) {
      issues.push({ code, label, status: "pass", message, field });
    },
    fail(code: string, label: string, message: string, field?: string) {
      issues.push({ code, label, status: "fail", message, field });
    },
    warn(code: string, label: string, message: string, field?: string) {
      issues.push({ code, label, status: "warn", message, field });
    },
    expect(
      code: string,
      label: string,
      condition: boolean,
      passMessage: string,
      failMessage: string,
      field?: string,
    ) {
      if (condition) issues.push({ code, label, status: "pass", message: passMessage, field });
      else issues.push({ code, label, status: "fail", message: failMessage, field });
    },
    soft(
      code: string,
      label: string,
      condition: boolean,
      warnMessage: string,
      passMessage: string,
      field?: string,
    ) {
      if (condition) issues.push({ code, label, status: "pass", message: passMessage, field });
      else issues.push({ code, label, status: "warn", message: warnMessage, field });
    },
  };
}

function taxGroupLabel(group: Pick<ParsedTaxGroup, "category" | "rate">): string {
  return `${group.category} ${group.rate} %`;
}

function checkTaxIdFormat(
  g: ReturnType<typeof makeGetter>,
  vatId: string,
  label: string,
): void {
  if (!vatId.trim()) return;
  const result = validateVatIdFormat(vatId);
  if (result.formatOk && result.checksum !== "failed") {
    g.pass("UST-ID", label, "Format und Prüfziffer sind plausibel. Die steuerliche Gültigkeit ist damit nicht bestätigt (" + result.countryName + ").");
  } else {
    g.warn(
      "UST-ID",
      label,
      result.checksum === "failed"
        ? "Die Prüfziffer der deutschen USt-IdNr. ist ungültig."
        : result.message,
    );
  }
}

function validateFormat(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
  target: Target,
): void {
  const cid = parsed.customizationId.trim();
  if (target === "xrechnung") {
    if (isXrechnungProfile(cid)) {
      g.pass("BT-24", "Profilkennung", "XRechnung 3.0.2 erkannt.");
    } else if (/xrechnung_/i.test(cid)) {
      g.fail(
        "BT-24",
        "Profilkennung",
        "Es wurde eine ältere XRechnung-Version erkannt. Aktuell ist XRechnung 3.0.2 mit der Kennung " +
          XRECHNUNG_CUSTOMIZATION_ID +
          ".",
      );
    } else if (isZugferdProfile(cid, parsed.syntax) || /en16931/i.test(cid)) {
      g.fail(
        "BT-24",
        "Profilkennung",
        "Es wurde eine ZUGFeRD-/EN-16931-Kennung erkannt, aber keine XRechnung 3.0.2. Für XRechnung wird " +
          XRECHNUNG_CUSTOMIZATION_ID +
          " erwartet.",
      );
    } else {
      g.fail("BT-24", "Profilkennung", "Keine gültige XRechnung-3.0.2-Kennung gefunden.");
    }
  } else if (target === "zugferd") {
    if (isZugferdProfile(cid, parsed.syntax)) {
      g.pass("BT-24", "Profilkennung", "ZUGFeRD-/Factur-X-Profil erkannt.");
    } else if (isXrechnungProfile(cid) || /xrechnung_/i.test(cid)) {
      g.fail(
        "BT-24",
        "Profilkennung",
        "Es wurde eine XRechnung erkannt. Der ZUGFeRD-Validator erwartet ein ZUGFeRD-/Factur-X-Profil (EN 16931, CII).",
      );
    } else if (parsed.syntax === "UBL") {
      g.fail(
        "BT-24",
        "Profilkennung",
        "UBL ist kein ZUGFeRD-Format. ZUGFeRD-/Factur-X-Dokumente verwenden CII-XML mit einem EN-16931-Profil.",
      );
    } else {
      g.fail(
        "BT-24",
        "Profilkennung",
        "Kein anerkanntes ZUGFeRD-/Factur-X-Profil gefunden. Erwartet wird z. B. urn:cen.eu:en16931:2017.",
      );
    }
  } else if (parsed.syntax) {
    if (/xrechnung/i.test(cid) || /en16931/i.test(cid) || /factur-x|zugferd/i.test(cid)) {
      g.pass("BT-24", "Profilkennung", `${parsed.profileName} erkannt.`);
    } else {
      g.warn("BT-24", "Profilkennung", "Die Profilkennung ist unbekannt; die Prüfung beschränkt sich auf allgemeine Regeln.");
    }
  }
}

function validateNamespaces(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
): void {
  const expected =
    parsed.syntax === "UBL"
      ? "urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
      : "urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100";
  g.expect(
    "XML-NS",
    "XML-Namensraum",
    parsed.raw.includes(expected),
    "Der erwartete XML-Namensraum ist vorhanden.",
    `Der XML-Namensraum ${expected} fehlt im Dokument.`,
  );
}

function validateHeader(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
  target: Target,
): void {
  const { data } = parsed;
  const isXr = target === "xrechnung";
  const isInvoice = parsed.typeCode === "380";

  g.expect("BT-1", "Rechnungsnummer", Boolean(data.invoiceNumber.trim()), "Rechnungsnummer vorhanden.", "Die Rechnungsnummer (BT-1) fehlt.");
  g.expect("BT-2", "Rechnungsdatum", isValidISODate(data.issueDate), "Rechnungsdatum ist ein gültiges Datum.", "Das Rechnungsdatum (BT-2) fehlt oder ist ungültig.");
  if (data.dueDate) {
    g.expect("BT-9", "Fälligkeitsdatum", isValidISODate(data.dueDate), "Fälligkeitsdatum ist gültig.", "Das Fälligkeitsdatum (BT-9) ist ungültig.");
    if (isValidISODate(data.issueDate) && isValidISODate(data.dueDate)) {
      g.soft(
        "BT-9",
        "Fälligkeitsdatum",
        data.dueDate >= data.issueDate,
        "Das Fälligkeitsdatum liegt vor dem Rechnungsdatum. Bitte prüfen.",
        "Das Fälligkeitsdatum liegt nicht vor dem Rechnungsdatum.",
      );
    }
  }
  g.expect(
    "BR-CO-25",
    "Fälligkeit oder Zahlungsbedingungen",
    Boolean(data.dueDate || data.paymentTerms.trim()),
    "Fälligkeitsdatum oder Zahlungsbedingungen sind vorhanden.",
    "Weder Fälligkeitsdatum noch Zahlungsbedingungen sind vorhanden (BR-CO-25).",
  );
  if (data.deliveryDate) {
    g.expect("BT-72", "Leistungsdatum", isValidISODate(data.deliveryDate), "Leistungsdatum ist gültig.", "Das Leistungsdatum (BT-72) ist ungültig.");
  }

  if (!parsed.typeCode) {
    g.fail("BT-3", "Rechnungsart", "Der Rechnungstyp (BT-3) fehlt.");
  } else if (isInvoice) {
    g.pass("BT-3", "Rechnungsart", "Rechnung (Code 380) erkannt.");
  } else {
    g.warn(
      "BT-3",
      "Rechnungsart",
      `Sonder-Rechnungsart (Code ${parsed.typeCode}); die Prüfung ist eingeschränkt.`,
    );
  }

  g.expect(
    "BT-5",
    "Währung",
    /^[A-Z]{3}$/.test(data.currency),
    "Währungscode ist vorhanden.",
    "Der Währungscode (BT-5) fehlt oder ist ungültig.",
  );
  if (data.currency && data.currency !== "EUR") {
    g.warn("BT-5", "Währung", `Die Rechnung lautet auf ${data.currency}. Für deutsche Umsätze ist EUR üblich; prüfen Sie die Vereinbarung.`);
  }

  if (isXr) {
    g.expect("BR-DE-15", "Buyer Reference", Boolean(data.buyerReference.trim()), "Buyer Reference (BT-10) vorhanden.", "Das Element Buyer Reference (BT-10) fehlt (BR-DE-15).");
  } else if (data.buyerReference.trim()) {
    g.pass("BT-10", "Buyer Reference", "Buyer Reference vorhanden.");
  }

  if (isXr) {
    const hasSkontoMention = /skonto/i.test(data.paymentTerms);
    const lines = data.paymentTerms.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const hashLines = lines.filter((line) => line.startsWith("#"));
    if (hasSkontoMention || hashLines.length > 0) {
      const malformed = hashLines.some((line) => !SKONTO_LINE.test(line));
      const plainSkonto = lines.some((line) => /skonto/i.test(line) && !line.startsWith("#"));
      g.expect(
        "BR-DE-18",
        "Skontoformat",
        !malformed && !plainSkonto,
        "Skontoangaben entsprechen dem XRechnung-Format.",
        "Skonto ist nicht im XRechnung-Format angegeben. Erwartet wird z. B. #SKONTO#TAGE=10#PROZENT=2.00# (jede Skonto-Zeile mit # abschließen).",
      );
    } else {
      g.pass("BR-DE-18", "Skontoformat", "Keine Skontoangaben in den Zahlungsbedingungen gefunden.");
    }
  }

  checkParty(g, data, "seller", target);
  checkParty(g, data, "buyer", target);

  g.expect(
    "BR-CO-26",
    "Verkäuferidentifikation",
    hasSellerIdentification(data),
    "Der Verkäufer ist über USt-IdNr., Verkäufer-ID oder Register-ID identifizierbar.",
    "Für die automatische Zuordnung fehlt eine Verkäuferidentifikation: USt-IdNr. (BT-31), Verkäufer-ID (BT-29) oder Register-ID (BT-30).",
  );

  g.expect(
    "SELLER-TAX",
    "Steuerkennung Verkäufer",
    Boolean(data.seller.vatId?.trim() || data.seller.taxNumber?.trim()),
    "Steuerkennung des Verkäufers (USt-IdNr. oder Steuernummer) vorhanden.",
    isXr
      ? "Verkäufer-USt-IdNr. (BT-31) oder Steuernummer (BT-32) fehlt (BR-DE-16)."
      : "USt-IdNr. oder Steuernummer des Verkäufers fehlt.",
  );

  if (isXr) {
    checkSellerContact(g, data);
    checkEndpoints(g, data);
    g.expect(
      "PEPPOL-EN16931-R001",
      "Geschäftsprozess",
      Boolean(parsed.declaredProfileId.trim()),
      "Geschäftsprozesskennung ist vorhanden.",
      "Die Geschäftsprozess- bzw. Profile-ID (BT-23) fehlt.",
    );
  }

  if (data.taxMode === "reverseCharge") {
    g.expect(
      "RC-BUYER-VAT",
      "USt-IdNr. Leistungsempfänger",
      Boolean(data.buyer.vatId?.trim()),
      "USt-IdNr. des Leistungsempfängers vorhanden.",
      "Für Reverse Charge sollte die USt-IdNr. des Leistungsempfängers auf der Rechnung stehen.",
    );
  }

  checkPayment(g, data, target);
  const iban = data.iban.trim();
  if (iban) {
    const ibanResult = isValidIban(iban);
    g.expect(
      target === "xrechnung" ? "BR-DE-19" : "IBAN",
      "IBAN",
      ibanResult,
      "IBAN ist formal gültig.",
      "Die IBAN ist nicht gültig.",
    );
  }

  if (isXr) {
    const paymentCode = data.paymentMeansCode.trim();
    if (paymentCode === "30" || paymentCode === "58" || paymentCode === "59") {
      g.expect(
        "BT-84",
        "Zahlungskonto",
        Boolean(iban),
        "Zahlungskonto ist angegeben.",
        "Für Überweisung/Lastschrift fehlt die Kontokennung (IBAN).",
      );
    }
  }

  checkVatIds(g, data);
}

function checkParty(
  g: ReturnType<typeof makeGetter>,
  data: InvoiceData,
  role: "seller" | "buyer",
  target: Target,
): void {
  const party = role === "seller" ? data.seller : data.buyer;
  const isXr = target === "xrechnung";
  const prefix = role === "seller" ? "Verkäufer" : "Käufer";
  const cityCode = role === "seller" ? (isXr ? "BR-DE-3" : "BT-37") : (isXr ? "BR-DE-8" : "BT-52");
  const postalCode = role === "seller" ? (isXr ? "BR-DE-4" : "BT-38") : (isXr ? "BR-DE-9" : "BT-53");
  const streetCode = role === "seller" ? "BT-35" : "BT-50";
  const countryCode = role === "seller" ? "BT-40" : "BT-55";
  const nameCode = role === "seller" ? "BT-27" : "BT-44";

  g.expect(nameCode, `${prefix}name`, Boolean(party.name.trim()), `${prefix}name vorhanden.`, `${prefix}name fehlt.`);
  g.expect(cityCode, `${prefix}ort`, Boolean(party.city.trim()), `${prefix}ort vorhanden.`, `${prefix}ort (${cityCode}) fehlt.`);
  g.expect(postalCode, `${prefix}-PLZ`, Boolean(party.postalCode.trim()), `${prefix}-PLZ vorhanden.`, `${prefix}-PLZ (${postalCode}) fehlt.`);
  g.soft(streetCode, `${prefix}straße`, Boolean(party.street.trim()), `${prefix}straße fehlt. Für eine vollständige Anschrift nach § 14 UStG sollte sie ergänzt werden.`, `${prefix}straße vorhanden.`);
  g.expect(countryCode, `${prefix}land`, /^[A-Z]{2}$/.test((party.country || "").trim().toUpperCase()), `${prefix}land vorhanden.`, `${prefix}land fehlt oder ist kein zweistelliger Ländercode.`);
}

function checkSellerContact(
  g: ReturnType<typeof makeGetter>,
  data: InvoiceData,
): void {
  const seller = data.seller;
  g.expect("BR-DE-5", "Ansprechpartner Verkäufer", Boolean(seller.contactName?.trim()), "Ansprechpartner vorhanden.", "Der Name des Ansprechpartners (BT-41) fehlt (BR-DE-5).");
  g.expect("BR-DE-6", "Telefon Verkäufer", Boolean(seller.phone?.trim()), "Telefonnummer vorhanden.", "Die Telefonnummer des Ansprechpartners (BT-42) fehlt (BR-DE-6).");
  g.expect("BR-DE-7", "E-Mail Verkäufer", Boolean(seller.email?.trim()), "E-Mail-Adresse vorhanden.", "Die E-Mail-Adresse des Ansprechpartners (BT-43) fehlt (BR-DE-7).");
  if (seller.phone?.trim()) {
    g.soft("BR-DE-27", "Telefonformat", phoneDigits(seller.phone) >= 3, "Die Telefonnummer enthält weniger als drei Ziffern.", "Telefonnummer enthält mindestens drei Ziffern.");
  }
  if (seller.email?.trim()) {
    g.soft("BR-DE-28", "E-Mail-Format", contactEmailValid(seller.email), "Die E-Mail-Adresse ist syntaktisch nicht plausibel.", "E-Mail-Adresse ist syntaktisch plausibel.");
  }
}

function checkEndpoints(
  g: ReturnType<typeof makeGetter>,
  data: InvoiceData,
): void {
  const sellerEp = data.seller.electronicAddress?.trim() ?? "";
  const buyerEp = data.buyer.electronicAddress?.trim() ?? "";
  g.expect("PEPPOL-EN16931-R020", "Elektronische Adresse Verkäufer", Boolean(sellerEp), "Elektronische Adresse des Verkäufers vorhanden.", "Die elektronische Adresse des Verkäufers (BT-34) fehlt (PEPPOL-EN16931-R020).");
  g.expect("PEPPOL-EN16931-R010", "Elektronische Adresse Käufer", Boolean(buyerEp), "Elektronische Adresse des Käufers vorhanden.", "Die elektronische Adresse des Käufers (BT-49) fehlt (PEPPOL-EN16931-R010).");
  if (sellerEp) {
    g.expect("BT-34-scheme", "Schema Verkäuferadresse", Boolean(data.seller.electronicAddressScheme?.trim()), "Schema der Verkäuferadresse vorhanden.", "Das EAS-Schema der elektronischen Adresse des Verkäufers fehlt.");
  }
  if (buyerEp) {
    g.expect("BT-49-scheme", "Schema Käuferadresse", Boolean(data.buyer.electronicAddressScheme?.trim()), "Schema der Käuferadresse vorhanden.", "Das EAS-Schema der elektronischen Adresse des Käufers fehlt.");
  }
}

function checkPayment(
  g: ReturnType<typeof makeGetter>,
  data: InvoiceData,
  target: Target,
): void {
  const code = data.paymentMeansCode.trim();
  if (!code) {
    if (target === "xrechnung") {
      g.fail("BR-DE-1", "Zahlungsdaten", "Angaben zu Zahlungsdaten (BG-16) fehlen (BR-DE-1).");
    } else {
      g.warn("BG-16", "Zahlungsdaten", "Es wurden keine Zahlungsdaten (BG-16) gefunden.");
    }
    return;
  }
  g.pass(target === "xrechnung" ? "BR-DE-1" : "BG-16", "Zahlungsdaten", `Zahlungsart (Code ${code}) vorhanden.`);
  const knownCodes = new Set(["1", "10", "20", "30", "31", "42", "48", "49", "54", "55", "57", "58", "59", "97"]);
  if (!knownCodes.has(code)) {
    g.warn("BT-81", "Zahlungsart", `Der Zahlungsart-Code ${code} ist kein üblicher Code.`);
  }
  if (code === "30" || code === "58") {
    g.expect("BR-DE-23-a", "Überweisung", Boolean(data.iban.trim()), "Zahlungskonto für Überweisung vorhanden.", "Bei Überweisung (Code 30/58) wird ein Zahlungskonto benötigt.");
  }
}

function checkVatIds(
  g: ReturnType<typeof makeGetter>,
  data: InvoiceData,
): void {
  if (data.seller.vatId?.trim()) {
    checkTaxIdFormat(g, data.seller.vatId, "USt-IdNr. Verkäufer");
  }
  if (data.buyer.vatId?.trim()) {
    checkTaxIdFormat(g, data.buyer.vatId, "USt-IdNr. Käufer");
  }
}

function checkLines(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
  target: Target,
): void {
  const lines = parsed.data.lines;
  g.expect("LINES", "Positionen", lines.length > 0, `${lines.length} Rechnungsposition(en) gefunden.`, "Die Rechnung enthält keine Positionen (InvoiceLine).");

  const nameProblems: string[] = [];
  const quantityProblems: string[] = [];
  const unitProblems: string[] = [];
  const taxProblems: string[] = [];
  const netProblems: string[] = [];
  const unsupportedCategories = new Set<string>();
  const isInvoice = parsed.typeCode === "380";

  lines.forEach((line, index) => {
    const pos = index + 1;
    if (!line.name.trim()) nameProblems.push(`Position ${pos}: Bezeichnung fehlt`);
    if (isInvoice && !(line.quantity > 0)) quantityProblems.push(`Position ${pos}: Menge muss größer als 0 sein`);
    if (!isInvoice && line.quantity === 0) quantityProblems.push(`Position ${pos}: Menge ist 0`);
    if (!line.unit.trim()) unitProblems.push(`Position ${pos}: Einheitencode fehlt`);
    const category = line.taxCategory ?? "S";
    if (category === "S" && !(line.taxRate > 0)) {
      taxProblems.push(`Position ${pos}: Kategorie S benötigt einen Steuersatz größer 0`);
    }
    if (["Z", "E", "AE", "K", "G", "O"].includes(category) && line.taxRate !== 0) {
      taxProblems.push(`Position ${pos}: Kategorie ${category} muss Steuersatz 0 haben`);
    }
    if (!["S", "Z", "E", "AE", "K", "G", "O"].includes(category)) {
      unsupportedCategories.add(category);
    }
    if (!parsed.hasAllowances && !parsed.hasCharges) {
      const expected = Math.round(line.quantity * Math.round(line.unitPrice * 100));
      const reported = parsed.reportedLineNetCents[index];
      if (reported !== undefined && !approx(expected, reported)) {
        netProblems.push(`Position ${pos}: Menge × Einzelpreis ergibt ${(expected / 100).toFixed(2)} EUR, angegeben sind ${(reported / 100).toFixed(2)} EUR`);
      }
    }
  });

  g.expect("BT-131", "Positionsbezeichnungen", nameProblems.length === 0, "Alle Positionen haben eine Bezeichnung.", nameProblems.join("; "));
  g.expect("BT-130", "Mengen", quantityProblems.length === 0, "Alle Mengen sind plausibel.", quantityProblems.join("; "));
  g.expect("BT-130-UNIT", "Mengeneinheiten", unitProblems.length === 0, "Alle Einheiten sind angegeben.", unitProblems.join("; "));
  g.expect("BT-151", "Steuersätze der Positionen", taxProblems.length === 0, "Steuerkategorien und Steuersätze der Positionen sind plausibel.", taxProblems.join("; "));
  g.soft(
    "BT-151-UNSUPPORTED",
    "Steuerkategorien",
    unsupportedCategories.size === 0,
    `Nicht vollständig unterstützte Steuerkategorie(n): ${[...unsupportedCategories].join(", ")}.`,
    "Alle Steuerkategorien werden unterstützt.",
  );
  if (parsed.hasAllowances || parsed.hasCharges) {
    g.warn("ALLOWANCE", "Zu-/Abschläge", "Die Rechnung enthält Zu- oder Abschläge. Positionssummen werden nicht vollständig gegen Einzelpreise geprüft.");
  } else {
    g.expect("BR-CO-10", "Positionssummen", netProblems.length === 0, "Alle Positionsbeträge entsprechen Menge × Einzelpreis (kaufmännisch gerundet).", netProblems.join("; "));
  }
  void target;
}

function reportedLineSum(parsed: ParsedInvoice): number {
  return parsed.reportedLineNetCents.reduce((sum, value) => sum + value, 0);
}

function checkTaxGroups(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
): void {
  const groups = parsed.reportedTaxGroups;
  if (groups.length === 0) {
    g.fail("BT-110", "Steueraufschlüsselung", "Es fehlen Steuerbeträge bzw. Steuergruppen (BG-23).");
    return;
  }
  g.pass("BT-110", "Steueraufschlüsselung", `${groups.length} Steuergruppe(n) gefunden.`);

  const groupProblems: string[] = [];
  for (const group of groups) {
    const label = taxGroupLabel(group);
    if (group.category === "S") {
      if (!(group.rate > 0)) groupProblems.push(`${label}: Steuersatz muss größer 0 sein`);
      const expectedTax = Math.round((group.basisCents * group.rate) / 100);
      if (!approx(expectedTax, group.taxCents)) {
        groupProblems.push(`${label}: Steuerbetrag ${(group.taxCents / 100).toFixed(2)} EUR passt nicht zu ${(group.basisCents / 100).toFixed(2)} EUR × ${group.rate} %`);
      }
    } else {
      if (group.rate !== 0) groupProblems.push(`${label}: Für Kategorie ${group.category} muss der Steuersatz 0 sein`);
      if (group.taxCents !== 0) groupProblems.push(`${label}: Für Kategorie ${group.category} muss der Steuerbetrag 0 sein`);
      if (!group.exemptionReason && (group.category === "E" || group.category === "AE")) {
        groupProblems.push(`${label}: Steuerbefreiungsgrund fehlt`);
      }
    }
  }
  g.expect("BR-CO-17", "Steuerberechnung je Gruppe", groupProblems.length === 0, "Steuersätze und Steuerbeträge der Gruppen sind rechnerisch plausibel.", groupProblems.join("; "));

  const computedTax = groups.reduce((sum, group) => sum + group.taxCents, 0);
  if (parsed.reportedTotals.taxTotalCents != null) {
    g.expect(
      "BR-CO-14",
      "Summe der Steuerbeträge",
      approx(computedTax, parsed.reportedTotals.taxTotalCents),
      "Die Summe der Steuergruppen entspricht dem Gesamtsteuerbetrag.",
      `Die Summe der Steuergruppen (${(computedTax / 100).toFixed(2)} EUR) entspricht nicht dem Gesamtsteuerbetrag (${(amount(parsed.reportedTotals.taxTotalCents) / 100).toFixed(2)} EUR).`,
    );
  }

  if (!parsed.hasAllowances && !parsed.hasCharges) {
    const lineGroups = parsed.totals.groups;
    const issues: string[] = [];
    const reportedMap = new Map(groups.map((group) => [`${group.category}|${group.rate}`, group]));
    for (const lineGroup of lineGroups) {
      const reported = reportedMap.get(`${lineGroup.category}|${lineGroup.rate}`);
      if (!reported) {
        issues.push(`Gruppe ${lineGroup.category} ${lineGroup.rate} % fehlt in der Steueraufschlüsselung`);
        continue;
      }
      if (!approx(reported.basisCents, lineGroup.basisCents)) {
        issues.push(`Bemessungsgrundlage ${lineGroup.category} ${lineGroup.rate} % weicht von der Summe der Positionen ab`);
      }
    }
    for (const reported of groups) {
      const exists = lineGroups.some(
        (lineGroup) => lineGroup.category === reported.category && lineGroup.rate === reported.rate,
      );
      if (!exists) issues.push(`Steuergruppe ${reported.category} ${reported.rate} % hat keine passenden Positionen`);
    }
    g.expect("BR-CO-18", "Steuergruppen und Positionen", issues.length === 0, "Die Steuergruppen passen zu den Positionen.", issues.join("; "));
  }
}

function checkArithmetic(
  g: ReturnType<typeof makeGetter>,
  parsed: ParsedInvoice,
): void {
  const totals: ReportedTotals = parsed.reportedTotals;

  g.expect(
    "BT-106",
    "Summe Nettobeträge",
    totals.lineExtensionCents != null,
    "Summe der Nettopositionen vorhanden.",
    "Die Summe der Nettobeträge (BT-106) fehlt.",
  );
  g.expect(
    "BT-109",
    "Nettobetrag der Rechnung",
    totals.taxExclusiveCents != null,
    "Nettobetrag der Rechnung vorhanden.",
    "Der Rechnungsbetrag ohne Umsatzsteuer (BT-109) fehlt.",
  );
  g.expect(
    "BT-112",
    "Bruttobetrag der Rechnung",
    totals.taxInclusiveCents != null,
    "Bruttobetrag der Rechnung vorhanden.",
    "Der Rechnungsbetrag mit Umsatzsteuer (BT-112) fehlt.",
  );
  g.expect(
    "BT-115",
    "Fälliger Betrag",
    totals.payableCents != null,
    "Fälliger Betrag vorhanden.",
    "Der fällige Betrag (BT-115) fehlt.",
  );
  g.expect(
    "BT-110",
    "Gesamtsteuerbetrag",
    totals.taxTotalCents != null,
    "Gesamtsteuerbetrag vorhanden.",
    "Der Gesamtsteuerbetrag (BT-110) fehlt.",
  );

  if (
    totals.lineExtensionCents == null ||
    totals.taxExclusiveCents == null ||
    totals.taxInclusiveCents == null ||
    totals.payableCents == null ||
    totals.taxTotalCents == null
  ) {
    return;
  }

  const allowances = amount(totals.allowanceCents);
  const charges = amount(totals.chargeCents);
  const lineSum = reportedLineSum(parsed);
  if (!parsed.hasAllowances && !parsed.hasCharges) {
    g.expect(
      "BR-CO-10",
      "Positionssumme",
      approx(lineSum, totals.lineExtensionCents),
      "Die Summe der Positionsbeträge entspricht der Summe der Nettopositionen.",
      `Die Summe der Positionsbeträge (${(lineSum / 100).toFixed(2)} EUR) weicht von BT-106 (${(totals.lineExtensionCents / 100).toFixed(2)} EUR) ab.`,
    );
  } else {
    g.warn("BR-CO-10", "Positionssumme", "Zu-/Abschläge vorhanden; die Summe der Positionsbeträge wird nicht abschließend geprüft.");
  }

  const expectedNet = totals.lineExtensionCents - allowances + charges;
  g.expect(
    "BR-CO-13",
    "Nettosumme",
    approx(expectedNet, totals.taxExclusiveCents),
    "Der Nettobetrag der Rechnung entspricht den Positionen abzüglich Abschlägen plus Zuschlägen.",
    `Der Nettobetrag der Rechnung (${(totals.taxExclusiveCents / 100).toFixed(2)} EUR) passt nicht zu den Positionen, Abschlägen und Zuschlägen (${(expectedNet / 100).toFixed(2)} EUR).`,
  );

  g.expect(
    "BR-CO-15",
    "Bruttosumme",
    approx(totals.taxExclusiveCents + totals.taxTotalCents, totals.taxInclusiveCents),
    "Bruttobetrag entspricht Nettobetrag plus Steuer.",
    `Bruttobetrag (${(totals.taxInclusiveCents / 100).toFixed(2)} EUR) entspricht nicht Nettobetrag plus Steuer (${((totals.taxExclusiveCents + totals.taxTotalCents) / 100).toFixed(2)} EUR).`,
  );

  const expectedPayable = totals.taxInclusiveCents - amount(totals.prepaidCents) + amount(totals.roundingCents);
  g.expect(
    "BR-CO-16",
    "Fälliger Betrag",
    approx(expectedPayable, totals.payableCents),
    "Der fällige Betrag ist aus Bruttobetrag, Vorauszahlungen und Rundung konsistent.",
    `Der fällige Betrag (${(totals.payableCents / 100).toFixed(2)} EUR) entspricht nicht Bruttobetrag minus Vorauszahlungen plus Rundung (${(expectedPayable / 100).toFixed(2)} EUR).`,
  );
}

export function validateInvoiceXml(
  rawXml: string,
  options: ValidateInvoiceOptions = {},
): InvoiceValidationReport {
  const target = options.target ?? "auto";
  const report = createReportBase(target);
  const issues: InvoiceValidationIssue[] = [];
  const g = makeGetter(issues);

  const wellFormed = checkXmlWellFormed(rawXml);
  if (!wellFormed.ok) {
    g.fail("XML-01", "XML wohlgeformt", wellFormed.error ?? "XML ist nicht wohlgeformt.");
    report.issues = issues;
    report.failedCount = 1;
    report.status = "failed";
    return report;
  }
  g.pass("XML-01", "XML wohlgeformt", "Die Datei ist wohlgeformtes XML.");

  let parsed: ParsedInvoice;
  try {
    parsed = parseInvoiceXml(rawXml);
  } catch (error) {
    const err = error instanceof InvoiceParseError ? error : new InvoiceParseError("PARSE", "Die Rechnung konnte nicht gelesen werden.");
    g.fail(err.code, "Dokument lesbar", err.message);
    report.issues = issues;
    report.failedCount = 1;
    report.status = "failed";
    return report;
  }

  report.parsed = parsed;
  report.syntax = parsed.syntax;
  report.customizationId = parsed.customizationId;
  report.detectedFormat = parsed.profileName;
  report.detectedProfile = parsed.profileName;

  validateNamespaces(g, parsed);
  validateFormat(g, parsed, target);
  validateHeader(g, parsed, target);
  checkLines(g, parsed, target);
  checkTaxGroups(g, parsed);
  checkArithmetic(g, parsed);

  report.issues = issues;
  report.passedCount = issues.filter((issue) => issue.status === "pass").length;
  report.failedCount = issues.filter((issue) => issue.status === "fail").length;
  report.warningCount = issues.filter((issue) => issue.status === "warn").length;
  report.valid = report.failedCount === 0;
  report.status = report.failedCount > 0 ? "failed" : report.warningCount > 0 ? "warnings" : "passed";
  return report;
}

