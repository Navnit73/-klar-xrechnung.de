import type { InvoiceParty, InvoiceTaxMode } from "./types";
import type { InvoiceData } from "./types";

const seller: InvoiceParty = {
  name: "Muster & Partner GmbH",
  street: "Friedrichstraße 120",
  postalCode: "10117",
  city: "Berlin",
  country: "DE",
  email: "rechnung@muster-partner.example",
  phone: "+49 30 12345678",
  contactName: "Buchhaltung",
  vatId: "DE123456788",
  taxNumber: "30/123/45678",
  legalRegistrationId: "HRB 123456 B",
};

const buyer: InvoiceParty = {
  name: "Beispielkunde AG",
  street: "Marktplatz 5",
  postalCode: "50667",
  city: "Köln",
  country: "DE",
  email: "einkauf@beispielkunde.example",
  phone: "+49 221 9876543",
  contactName: "Einkauf",
  vatId: "DE987654328",
};

function withTaxMode(mode: InvoiceTaxMode): InvoiceData {
  if (mode === "kleinunternehmer") {
    return {
      invoiceNumber: "KU-2026-0042",
      issueDate: "2026-12-01",
      deliveryDate: "2026-11-28",
      dueDate: "2026-12-15",
      buyerReference: "Bestellung 2026-0815",
      paymentTerms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
      iban: "DE02120300000000202051",
      bic: "BYLADEM1001",
      notes: "Vielen Dank für Ihren Auftrag.",
      currency: "EUR",
      paymentMeansCode: "58",
      taxMode: "kleinunternehmer",
      seller: {
        ...seller,
        name: "Muster Kleinunternehmen",
        vatId: "",
        taxNumber: "30/123/45678",
      },
      buyer,
      lines: [
        {
          id: "1",
          name: "Grafikdesign Leistungspaket",
          description: "Gestaltung von Logo, Farbwelt und Visitenkarten",
          quantity: 1,
          unit: "C62",
          unitPrice: 890,
          taxRate: 0,
        },
      ],
    };
  }
  if (mode === "reverseCharge") {
    return {
      invoiceNumber: "RC-2026-0084",
      issueDate: "2026-12-01",
      deliveryDate: "2026-11-30",
      dueDate: "2026-12-15",
      buyerReference: "Bestellung 2026-0815",
      paymentTerms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
      iban: "DE02120300000000202051",
      bic: "BYLADEM1001",
      notes: "Vielen Dank für Ihren Auftrag.",
      currency: "EUR",
      paymentMeansCode: "58",
      taxMode: "reverseCharge",
      seller,
      buyer: {
        name: "Beispiel SARL",
        street: "12 Rue de l'Exemple",
        postalCode: "75002",
        city: "Paris",
        country: "FR",
        email: "comptabilite@beispiel-sarl.example",
        phone: "+33 1 23456789",
        vatId: "FR12345678901",
      },
      lines: [
        {
          id: "1",
          name: "Beratungsleistung E-Rechnung",
          description: "Analyse und Einführung eines E-Rechnungsprozesses",
          quantity: 5,
          unit: "HUR",
          unitPrice: 160,
          taxRate: 0,
        },
      ],
    };
  }
  return {
    invoiceNumber: "RE-2026-0147",
    issueDate: "2026-12-01",
    deliveryDate: "2026-11-28",
    dueDate: "2026-12-15",
    buyerReference: "PO-2026-0147",
    paymentTerms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
    iban: "DE02120300000000202051",
    bic: "BYLADEM1001",
    notes: "Vielen Dank für Ihren Auftrag.",
    currency: "EUR",
    paymentMeansCode: "58",
    taxMode: mode,
    seller,
    buyer,
    lines: [
      {
        id: "1",
        name: "Beratung E-Rechnung",
        description: "Analyse und Einführung der E-Rechnung",
        quantity: 12,
        unit: "HUR",
        unitPrice: 145,
        taxRate: 19,
      },
      {
        id: "2",
        name: "XRechnung-Schnittstelle",
        description: "Implementierung und Test der Schnittstelle",
        quantity: 1,
        unit: "C62",
        unitPrice: 1250,
        taxRate: 19,
      },
      {
        id: "3",
        name: "Fachbuch E-Rechnung & GoBD",
        description: "Praxisbuch, 2. Auflage",
        quantity: 3,
        unit: "C62",
        unitPrice: 49,
        taxRate: 7,
      },
    ],
  };
}

export function createDemoInvoice(
  mode: InvoiceTaxMode | "db" = "standard",
): InvoiceData {
  if (mode === "db") {
    const data = withTaxMode("standard");
    return {
      ...data,
      invoiceNumber: "DB-2026-0312",
      buyerReference: "DB992-90009-96",
      dueDate: "2026-12-31",
      paymentTerms: "Zahlbar innerhalb von 30 Tagen ohne Abzug.",
      buyer: {
        name: "Deutsche Bahn AG",
        street: "Potsdamer Platz 2",
        postalCode: "10785",
        city: "Berlin",
        country: "DE",
        email: "rechnung@deutschebahn.example",
        vatId: "",
      },
    };
  }
  return withTaxMode(mode);
}

export function createBlankInvoice(): InvoiceData {
  return {
    invoiceNumber: "",
    issueDate: "",
    deliveryDate: "",
    dueDate: "",
    buyerReference: "",
    paymentTerms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
    iban: "",
    bic: "",
    notes: "",
    currency: "EUR",
    paymentMeansCode: "58",
    taxMode: "standard",
    exemptionReason: "",
    seller: {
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
    },
    buyer: {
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
    },
    lines: [
      {
        id: "line-1",
        name: "",
        description: "",
        quantity: 1,
        unit: "C62",
        unitPrice: 0,
        taxRate: 19,
      },
    ],
  };
}
