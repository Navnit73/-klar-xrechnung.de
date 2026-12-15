"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { copyToClipboard, downloadBytes, safeFileName } from "@/lib/download";
import {
  createBlankInvoice,
  createDemoInvoice,
} from "@/lib/invoice/examples";
import { generateCiiInvoice } from "@/lib/invoice/cii";
import { generateUblInvoice } from "@/lib/invoice/ubl";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import {
  addDaysISO,
  isValidISODate,
  todayISO,
} from "@/lib/invoice/dates";
import {
  computeTotals,
  formatEURFromCents,
  formatMoneyInput,
  formatNumberInput,
  formatPercentDE,
  parseNumberInput,
} from "@/lib/invoice/money";
import {
  INVOICE_UNITS,
  TAX_MODE_LABELS,
  type InvoiceData,
  type InvoiceParty,
  type InvoiceTaxMode,
  type InvoiceValidationReport,
} from "@/lib/invoice/types";

type GeneratorMode = "xrechnung" | "zugferd" | "invoice" | "kleinunternehmer" | "db";
type OutputKind = "xrechnung-xml" | "pdf" | "zugferd-pdf" | "cii-xml";

interface DraftLine {
  id: string;
  name: string;
  description: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  taxRate: number;
}

interface Draft {
  invoiceNumber: string;
  issueDate: string;
  deliveryDate: string;
  dueDate: string;
  buyerReference: string;
  paymentTerms: string;
  iban: string;
  bic: string;
  notes: string;
  currency: string;
  paymentMeansCode: string;
  taxMode: InvoiceTaxMode;
  exemptionReason: string;
  seller: InvoiceParty;
  buyer: InvoiceParty;
  lines: DraftLine[];
}

interface GeneratedFile {
  fileName: string;
  label: string;
  description: string;
  bytes: Uint8Array;
  mimeType: string;
  text?: string;
}

interface GenerationResult {
  title: string;
  status: "success" | "failure";
  message: string;
  files: GeneratedFile[];
  report?: InvoiceValidationReport;
  errors?: string[];
}

const DB_LEITWEG_ID = "DB992-90009-96";
let lineCounter = 0;

function newLineId(): string {
  lineCounter += 1;
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${lineCounter}`;
  return `line-${random}`;
}

function draftFromInvoice(data: InvoiceData, mode: GeneratorMode): Draft {
  const taxMode: InvoiceTaxMode =
    mode === "kleinunternehmer" ? "kleinunternehmer" : data.taxMode || "standard";
  const lines = (data.lines.length > 0 ? data.lines : createBlankInvoice().lines).map((line) => ({
    id: line.id || newLineId(),
    name: line.name,
    description: line.description ?? "",
    quantity: formatNumberInput(line.quantity),
    unit: line.unit || "C62",
    unitPrice: formatMoneyInput(line.unitPrice),
    taxRate: line.taxRate,
  }));
  return {
    invoiceNumber: data.invoiceNumber,
    issueDate: data.issueDate,
    deliveryDate: data.deliveryDate ?? "",
    dueDate: data.dueDate,
    buyerReference: mode === "db" ? DB_LEITWEG_ID : data.buyerReference,
    paymentTerms: data.paymentTerms,
    iban: data.iban,
    bic: data.bic ?? "",
    notes: data.notes ?? "",
    currency: data.currency || "EUR",
    paymentMeansCode: data.paymentMeansCode || "58",
    taxMode,
    exemptionReason: data.exemptionReason ?? "",
    seller: { ...data.seller },
    buyer: { ...data.buyer },
    lines,
  };
}

function demoDataFor(mode: GeneratorMode): InvoiceData {
  if (mode === "kleinunternehmer") return createDemoInvoice("kleinunternehmer");
  if (mode === "db") return createDemoInvoice("db");
  return createDemoInvoice("standard");
}

function summaryInvoice(draft: Draft): InvoiceData {
  return {
    invoiceNumber: draft.invoiceNumber,
    issueDate: draft.issueDate,
    deliveryDate: draft.deliveryDate || undefined,
    dueDate: draft.dueDate,
    buyerReference: draft.buyerReference,
    paymentTerms: draft.paymentTerms,
    iban: draft.iban,
    bic: draft.bic || undefined,
    notes: draft.notes,
    currency: draft.currency,
    paymentMeansCode: draft.paymentMeansCode,
    taxMode: draft.taxMode,
    exemptionReason: draft.exemptionReason || undefined,
    seller: draft.seller,
    buyer: draft.buyer,
    lines: draft.lines.map((line) => ({
      id: line.id,
      name: line.name,
      description: line.description,
      quantity: Number.isFinite(parseNumberInput(line.quantity))
        ? parseNumberInput(line.quantity)
        : 0,
      unit: line.unit,
      unitPrice: Number.isFinite(parseNumberInput(line.unitPrice))
        ? parseNumberInput(line.unitPrice)
        : 0,
      taxRate: line.taxRate,
    })),
  };
}

function blankDraft(mode: GeneratorMode): Draft {
  const today = todayISO();
  const blank = createBlankInvoice();
  return {
    ...draftFromInvoice(blank, mode),
    issueDate: today,
    deliveryDate: today,
    dueDate: addDaysISO(today, 14),
    taxMode: mode === "kleinunternehmer" ? "kleinunternehmer" : "standard",
    paymentTerms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
  };
}

function validateDraft(draft: Draft, mode: GeneratorMode): string[] {
  const errors: string[] = [];
  if (!draft.seller.name.trim()) errors.push("Name des Rechnungsstellers fehlt.");
  if (!draft.buyer.name.trim()) errors.push("Name des Rechnungsempfängers fehlt.");
  if (!draft.invoiceNumber.trim()) errors.push("Rechnungsnummer fehlt.");
  if (!isValidISODate(draft.issueDate)) errors.push("Rechnungsdatum fehlt oder ist ungültig.");
  if (draft.deliveryDate && !isValidISODate(draft.deliveryDate)) {
    errors.push("Leistungsdatum ist ungültig.");
  }
  if (draft.dueDate && !isValidISODate(draft.dueDate)) errors.push("Fälligkeitsdatum ist ungültig.");
  if (draft.lines.length === 0) errors.push("Die Rechnung benötigt mindestens eine Position.");

  draft.lines.forEach((line, index) => {
    const pos = index + 1;
    if (!line.name.trim()) errors.push(`Position ${pos}: Bezeichnung fehlt.`);
    const quantity = parseNumberInput(line.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      errors.push(`Position ${pos}: Menge muss größer als 0 sein.`);
    }
    const price = parseNumberInput(line.unitPrice);
    if (!Number.isFinite(price) || price < 0) {
      errors.push(`Position ${pos}: Einzelpreis ist ungültig.`);
    }
    if (!line.unit.trim()) errors.push(`Position ${pos}: Einheit fehlt.`);
    if (draft.taxMode === "standard" && line.taxRate < 0) {
      errors.push(`Position ${pos}: Steuersatz ist ungültig.`);
    }
  });

  if (draft.taxMode === "reverseCharge" && !draft.buyer.vatId?.trim()) {
    errors.push("Reverse Charge: USt-IdNr. des Leistungsempfängers fehlt.");
  }
  if (
    draft.taxMode === "standard" &&
    draft.lines.some((line) => Number(line.taxRate) === 0) &&
    !draft.exemptionReason.trim()
  ) {
    errors.push("Für 0-%-Positionen fehlt der Grund der Steuerbefreiung.");
  }
  if (mode === "db" && draft.buyerReference !== DB_LEITWEG_ID) {
    errors.push("Die DB-Leitweg-ID wurde geändert. Bitte DB992-90009-96 verwenden.");
  }
  return errors;
}

function failureMessages(report: InvoiceValidationReport): string[] {
  return report.issues
    .filter((issue) => issue.status === "fail")
    .map((issue) => issue.message);
}

function statusMessage(report: InvoiceValidationReport): string {
  if (report.valid) {
    return report.warningCount > 0
      ? `Prüfung bestanden – ${report.warningCount} Hinweis${report.warningCount === 1 ? "" : "e"}.`
      : "Prüfung bestanden.";
  }
  return `Prüfung nicht bestanden – ${report.failedCount} Fehler.`;
}

function FieldErrorList({ items }: { items: string[] }) {
  return (
    <div className="notice notice-danger" role="alert">
      <Icon name="CircleAlert" size={18} />
      <div>
        <strong>Bitte Eingaben prüfen:</strong>
        <ul className="advice-list">
          {items.slice(0, 8).map((item) => (
            <li key={item}>
              <Icon name="CircleAlert" size={14} />
              {item}
            </li>
          ))}
        </ul>
        {items.length > 8 ? <p className="fine-print">Weitere Hinweise werden nach der Korrektur sichtbar.</p> : null}
      </div>
    </div>
  );
}

export function InvoiceGenerator({
  mode,
  initialData,
  importedNote,
}: {
  mode: GeneratorMode;
  initialData?: InvoiceData;
  importedNote?: string;
}) {
  const [draft, setDraft] = useState<Draft>(() =>
    draftFromInvoice(initialData ?? demoDataFor(mode), mode),
  );
  const [demoLoaded, setDemoLoaded] = useState(!initialData);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [busy, setBusy] = useState<OutputKind | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [result]);

  function edit(updater: (current: Draft) => Draft) {
    setDraft((current) => updater(current));
    setDemoLoaded(false);
    setResult(null);
  }

  function updateParty(role: "seller" | "buyer", key: keyof InvoiceParty, value: string) {
    edit((current) => ({
      ...current,
      [role]: { ...current[role], [key]: value },
    }));
  }

  function updateLine(id: string, patch: Partial<DraftLine>) {
    edit((current) => ({
      ...current,
      lines: current.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    }));
  }

  function addLine() {
    edit((current) => ({
      ...current,
      lines: [
        ...current.lines,
        {
          id: newLineId(),
          name: "",
          description: "",
          quantity: "1",
          unit: "C62",
          unitPrice: "",
          taxRate: 19,
        },
      ],
    }));
  }

  function removeLine(id: string) {
    if (draft.lines.length <= 1) return;
    edit((current) => ({
      ...current,
      lines: current.lines.filter((line) => line.id !== id),
    }));
  }

  function loadDemo() {
    setDraft(draftFromInvoice(demoDataFor(mode), mode));
    setDemoLoaded(true);
    setResult(null);
  }

  function clearForm() {
    setDraft(blankDraft(mode));
    setDemoLoaded(false);
    setResult(null);
  }

  function setTaxMode(next: InvoiceTaxMode) {
    if (mode === "kleinunternehmer") return;
    edit((current) => ({ ...current, taxMode: next }));
  }

  async function generate(kind: OutputKind) {
    const errors = validateDraft(draft, mode);
    if (errors.length > 0) {
      setResult({
        title: "Eingaben noch nicht vollständig",
        status: "failure",
        message: "Die Datei wurde nicht erstellt.",
        files: [],
        errors,
      });
      return;
    }
    setBusy(kind);
    setResult(null);
    try {
      const invoice = summaryInvoice(draft);
      const baseName = safeFileName(invoice.invoiceNumber, "rechnung");

      if (kind === "pdf") {
        const { generateInvoicePdf } = await import("@/lib/pdf/invoice-pdf");
        const bytes = await generateInvoicePdf(invoice);
        const file: GeneratedFile = {
          fileName: `${baseName}.pdf`,
          label: "Rechnung als PDF",
          description: "PDF/A-3B mit eingebetteten Schriften",
          bytes,
          mimeType: "application/pdf",
        };
        downloadBytes(bytes, file.fileName, "application/pdf");
        setResult({
          title: "Rechnung als PDF erstellt",
          status: "success",
          message: "Die Datei wurde erstellt und heruntergeladen.",
          files: [file],
        });
        return;
      }

      if (kind === "xrechnung-xml") {
        const xml = generateUblInvoice(invoice);
        const report = validateInvoiceXml(xml, { target: "xrechnung" });
        if (!report.valid) {
          setResult({
            title: "XRechnung noch nicht versandbereit",
            status: "failure",
            message: "Bitte die unten genannten Pflichtfelder ergänzen.",
            files: [],
            report,
            errors: failureMessages(report),
          });
          return;
        }
        const xmlBytes = new TextEncoder().encode(xml);
        const file: GeneratedFile = {
          fileName: `${baseName}.xml`,
          label: "XRechnung 3.0.2 (UBL)",
          description: "Maschinenlesbare E-Rechnung für den Versand",
          bytes: xmlBytes,
          mimeType: "application/xml;charset=utf-8",
          text: xml,
        };
        downloadBytes(xmlBytes, file.fileName, "application/xml;charset=utf-8");
        setResult({
          title: "XRechnung XML erstellt",
          status: "success",
          message: statusMessage(report),
          files: [file],
          report,
        });
        return;
      }

      if (kind === "cii-xml" || kind === "zugferd-pdf") {
        const xml = generateCiiInvoice(invoice);
        const report = validateInvoiceXml(xml, { target: "zugferd" });
        if (!report.valid) {
          setResult({
            title: "CII-XML noch nicht versandbereit",
            status: "failure",
            message: "Bitte die unten genannten Pflichtfelder ergänzen.",
            files: [],
            report,
            errors: failureMessages(report),
          });
          return;
        }
        const xmlBytes = new TextEncoder().encode(xml);
        const xmlFile: GeneratedFile = {
          fileName: `${baseName}-zugferd.xml`,
          label: "CII-XML",
          description: "Strukturierte Rechnung (EN 16931)",
          bytes: xmlBytes,
          mimeType: "application/xml;charset=utf-8",
          text: xml,
        };
        if (kind === "cii-xml") {
          downloadBytes(xmlBytes, xmlFile.fileName, "application/xml;charset=utf-8");
          setResult({
            title: "CII-XML erstellt",
            status: "success",
            message: statusMessage(report),
            files: [xmlFile],
            report,
          });
          return;
        }
        const { generateInvoicePdf } = await import("@/lib/pdf/invoice-pdf");
        const pdfBytes = await generateInvoicePdf(invoice, {
          embeddedXml: { bytes: xmlBytes, kind: "zugferd", filename: "factur-x.xml" },
        });
        const pdfFile: GeneratedFile = {
          fileName: `${baseName}-zugferd.pdf`,
          label: "ZUGFeRD-PDF",
          description: "PDF/A-3B mit eingebetteter XML (Profil EN 16931)",
          bytes: pdfBytes,
          mimeType: "application/pdf",
        };
        downloadBytes(pdfBytes, pdfFile.fileName, "application/pdf");
        setResult({
          title: "ZUGFeRD-PDF erstellt",
          status: "success",
          message: statusMessage(report),
          files: [pdfFile, xmlFile],
          report,
        });
      }
    } catch (caught) {
      setResult({
        title: "Datei konnte nicht erstellt werden",
        status: "failure",
        message: caught instanceof Error ? caught.message : "Bitte die Eingaben prüfen und erneut versuchen.",
        files: [],
      });
    } finally {
      setBusy(null);
    }
  }

  const invoiceForSummary = summaryInvoice(draft);
  const totals = computeTotals(invoiceForSummary);
  const zeroRated = draft.taxMode === "standard" && draft.lines.some((line) => Number(line.taxRate) === 0);
  const employeeMode = mode === "kleinunternehmer" ? "kleinunternehmer" : draft.taxMode;
  const outputButtons: { kind: OutputKind; label: string; icon: Parameters<typeof Icon>[0]["name"]; primary?: boolean }[] =
    mode === "xrechnung"
      ? [
          { kind: "xrechnung-xml", label: "XRechnung XML erstellen", icon: "FileCode2", primary: true },
          { kind: "pdf", label: "PDF-Vorschau herunterladen", icon: "FileDown" },
        ]
      : mode === "zugferd"
        ? [
            { kind: "zugferd-pdf", label: "ZUGFeRD-PDF erstellen", icon: "FilePlus2", primary: true },
            { kind: "cii-xml", label: "CII-XML separat", icon: "FileCode2" },
          ]
        : mode === "kleinunternehmer"
          ? [
              { kind: "pdf", label: "Kleinunternehmer-Rechnung als PDF", icon: "FileDown", primary: true },
              { kind: "xrechnung-xml", label: "XRechnung XML", icon: "FileCode2" },
            ]
          : mode === "db"
            ? [
                { kind: "xrechnung-xml", label: "DB XRechnung XML erstellen", icon: "FileCode2", primary: true },
                { kind: "pdf", label: "PDF-Vorschau", icon: "FileDown" },
              ]
            : [
                { kind: "pdf", label: "Rechnung als PDF erstellen", icon: "FileDown", primary: true },
                { kind: "xrechnung-xml", label: "XRechnung XML", icon: "FileCode2" },
                { kind: "zugferd-pdf", label: "ZUGFeRD-PDF", icon: "FilePlus2" },
              ];

  return (
    <div className="invoice-workspace">
      <div className="invoice-form-col">
        {importedNote ? (
          <div className="notice notice-info mb-16">
            <Icon name="Info" size={18} />
            <div>{importedNote}</div>
          </div>
        ) : null}

        <div className="form-intro-tools">
          <span className="fine-print">
            {demoLoaded
              ? "Die Felder sind mit Beispieldaten vorbelegt. Bitte vor dem Versand ersetzen."
              : "Pflichtfelder werden vor der XML-Ausgabe geprüft. Die Verarbeitung bleibt in Ihrem Browser."}
          </span>
          <div className="row">
            <button type="button" className="btn btn-ghost btn-sm" onClick={loadDemo}>
              <Icon name="RotateCcw" size={15} /> Beispieldaten laden
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearForm}>
              <Icon name="Trash2" size={15} /> Formular leeren
            </button>
          </div>
        </div>

        <form className="form-card" onSubmit={(event) => event.preventDefault()}>
          <div className="form-card-head">
            <div>
              <h2 className="form-card-title">
                {mode === "xrechnung"
                  ? "Rechnung für XRechnung"
                  : mode === "zugferd"
                    ? "Rechnung für ZUGFeRD"
                    : mode === "kleinunternehmer"
                      ? "Kleinunternehmer-Rechnung"
                      : mode === "db"
                        ? "Rechnung für die Deutsche Bahn"
                        : "Neue Rechnung"}
              </h2>
              <p className="form-card-desc">
                {mode === "xrechnung"
                  ? "Erzeugen Sie eine XRechnung 3.0.2 als UBL-XML. Alle Pflichtfelder werden vor der Ausgabe geprüft."
                  : mode === "zugferd"
                    ? "Erzeugen Sie ein PDF/A-3 mit eingebetteter CII-XML im Profil EN 16931."
                    : mode === "kleinunternehmer"
                      ? "Rechnung ohne Umsatzsteuer mit dem gesetzlichen Hinweis nach § 19 UStG."
                      : mode === "db"
                        ? "Die DB-Leitweg-ID ist vorbelegt. Dies ist ein unabhängiges Tool, kein Angebot der Deutschen Bahn AG."
                        : "Erstellen Sie eine Rechnung als PDF und optional als XRechnung oder ZUGFeRD."}
              </p>
            </div>
            <span className="badge badge-blue">
              <Icon name="LockKeyhole" size={12} /> Lokal im Browser
            </span>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <h3 className="form-section-title">Rechnungssteller</h3>
              <span className="form-section-note">Name und Anschrift sind Pflichtangaben.</span>
            </div>
            <div className="form-grid">
              <label className="field field-wide">
                <span className="field-label">Firma oder Name <span className="label-hint">Pflicht</span></span>
                <input
                  className="input"
                  value={draft.seller.name}
                  onChange={(event) => updateParty("seller", "name", event.target.value)}
                  placeholder="Muster & Partner GmbH"
                  autoComplete="organization"
                />
              </label>
              <label className="field">
                <span className="field-label">Straße und Hausnummer</span>
                <input
                  className="input"
                  value={draft.seller.street}
                  onChange={(event) => updateParty("seller", "street", event.target.value)}
                  placeholder="Friedrichstraße 120"
                  autoComplete="street-address"
                />
              </label>
              <label className="field">
                <span className="field-label">PLZ</span>
                <input
                  className="input"
                  value={draft.seller.postalCode}
                  onChange={(event) => updateParty("seller", "postalCode", event.target.value)}
                  placeholder="10117"
                  autoComplete="postal-code"
                />
              </label>
              <label className="field">
                <span className="field-label">Ort</span>
                <input
                  className="input"
                  value={draft.seller.city}
                  onChange={(event) => updateParty("seller", "city", event.target.value)}
                  placeholder="Berlin"
                  autoComplete="address-level2"
                />
              </label>
              <label className="field">
                <span className="field-label">Land <span className="label-hint">ISO, z. B. DE</span></span>
                <input
                  className="input"
                  value={draft.seller.country}
                  onChange={(event) => updateParty("seller", "country", event.target.value.toUpperCase().slice(0, 2))}
                  placeholder="DE"
                  maxLength={2}
                  autoComplete="country"
                />
              </label>
              <label className="field">
                <span className="field-label">Ansprechpartner <span className="label-hint">XRechnung</span></span>
                <input
                  className="input"
                  value={draft.seller.contactName ?? ""}
                  onChange={(event) => updateParty("seller", "contactName", event.target.value)}
                  placeholder="Buchhaltung"
                />
              </label>
              <label className="field">
                <span className="field-label">Telefon <span className="label-hint">XRechnung</span></span>
                <input
                  className="input"
                  value={draft.seller.phone ?? ""}
                  onChange={(event) => updateParty("seller", "phone", event.target.value)}
                  placeholder="+49 30 12345678"
                  autoComplete="tel"
                />
              </label>
              <label className="field">
                <span className="field-label">E-Mail <span className="label-hint">XRechnung</span></span>
                <input
                  className="input"
                  type="email"
                  value={draft.seller.email ?? ""}
                  onChange={(event) => updateParty("seller", "email", event.target.value)}
                  placeholder="rechnung@firma.de"
                  autoComplete="email"
                />
              </label>
              <label className="field">
                <span className="field-label">USt-IdNr.</span>
                <input
                  className="input"
                  value={draft.seller.vatId ?? ""}
                  onChange={(event) => updateParty("seller", "vatId", event.target.value)}
                  placeholder="DE123456788"
                />
              </label>
              <label className="field">
                <span className="field-label">Steuernummer</span>
                <input
                  className="input"
                  value={draft.seller.taxNumber ?? ""}
                  onChange={(event) => updateParty("seller", "taxNumber", event.target.value)}
                  placeholder="30/123/45678"
                />
              </label>
            </div>
            <details className="checks-detail">
              <summary>Weitere Stammdaten (Register-ID, Verkäufer-ID, elektronische Adresse)</summary>
              <div className="form-grid mt-16">
                <label className="field">
                  <span className="field-label">Register-ID <span className="label-hint">z. B. HRB</span></span>
                  <input
                    className="input"
                    value={draft.seller.legalRegistrationId ?? ""}
                    onChange={(event) => updateParty("seller", "legalRegistrationId", event.target.value)}
                    placeholder="HRB 123456 B"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Verkäufer-ID <span className="label-hint">vom Kunden</span></span>
                  <input
                    className="input"
                    value={draft.seller.sellerId ?? ""}
                    onChange={(event) => updateParty("seller", "sellerId", event.target.value)}
                    placeholder="Lieferantennummer"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Elektronische Adresse Verkäufer <span className="label-hint">BT-34</span></span>
                  <input
                    className="input"
                    value={draft.seller.electronicAddress ?? ""}
                    onChange={(event) => updateParty("seller", "electronicAddress", event.target.value)}
                    placeholder="Leer lassen für E-Mail"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Schema <span className="label-hint">z. B. EM</span></span>
                  <input
                    className="input"
                    value={draft.seller.electronicAddressScheme ?? ""}
                    onChange={(event) => updateParty("seller", "electronicAddressScheme", event.target.value.toUpperCase().slice(0, 4))}
                    placeholder="EM"
                    maxLength={4}
                  />
                </label>
              </div>
              <p className="field-hint mt-8">
                Ohne eigene elektronische Adresse wird die E-Mail des Verkäufers mit dem Schema EM verwendet. Für eine XRechnung ohne USt-IdNr. ist eine Register- oder Verkäufer-ID erforderlich.
              </p>
            </details>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <h3 className="form-section-title">Rechnungsempfänger</h3>
              <span className="form-section-note">Bei B2G ist die elektronische Adresse oft die Leitweg-ID.</span>
            </div>
            <div className="form-grid">
              <label className="field field-wide">
                <span className="field-label">Firma oder Name <span className="label-hint">Pflicht</span></span>
                <input
                  className="input"
                  value={draft.buyer.name}
                  onChange={(event) => updateParty("buyer", "name", event.target.value)}
                  placeholder="Beispielkunde AG"
                  autoComplete="organization"
                />
              </label>
              <label className="field">
                <span className="field-label">Straße und Hausnummer</span>
                <input
                  className="input"
                  value={draft.buyer.street}
                  onChange={(event) => updateParty("buyer", "street", event.target.value)}
                  placeholder="Marktplatz 5"
                  autoComplete="street-address"
                />
              </label>
              <label className="field">
                <span className="field-label">PLZ</span>
                <input
                  className="input"
                  value={draft.buyer.postalCode}
                  onChange={(event) => updateParty("buyer", "postalCode", event.target.value)}
                  placeholder="50667"
                  autoComplete="postal-code"
                />
              </label>
              <label className="field">
                <span className="field-label">Ort</span>
                <input
                  className="input"
                  value={draft.buyer.city}
                  onChange={(event) => updateParty("buyer", "city", event.target.value)}
                  placeholder="Köln"
                  autoComplete="address-level2"
                />
              </label>
              <label className="field">
                <span className="field-label">Land <span className="label-hint">ISO, z. B. DE</span></span>
                <input
                  className="input"
                  value={draft.buyer.country}
                  onChange={(event) => updateParty("buyer", "country", event.target.value.toUpperCase().slice(0, 2))}
                  placeholder="DE"
                  maxLength={2}
                  autoComplete="country"
                />
              </label>
              <label className="field">
                <span className="field-label">E-Mail <span className="label-hint">für BT-49</span></span>
                <input
                  className="input"
                  type="email"
                  value={draft.buyer.email ?? ""}
                  onChange={(event) => updateParty("buyer", "email", event.target.value)}
                  placeholder="einkauf@kunde.de"
                  autoComplete="email"
                />
              </label>
              <label className="field">
                <span className="field-label">USt-IdNr. des Kunden</span>
                <input
                  className="input"
                  value={draft.buyer.vatId ?? ""}
                  onChange={(event) => updateParty("buyer", "vatId", event.target.value)}
                  placeholder="DE987654328"
                />
              </label>
            </div>
            <details className="checks-detail">
              <summary>Elektronische Adresse des Käufers anpassen</summary>
              <div className="form-grid mt-16">
                <label className="field">
                  <span className="field-label">Elektronische Adresse Käufer <span className="label-hint">BT-49</span></span>
                  <input
                    className="input"
                    value={draft.buyer.electronicAddress ?? ""}
                    onChange={(event) => updateParty("buyer", "electronicAddress", event.target.value)}
                    placeholder="Leer lassen für E-Mail"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Schema <span className="label-hint">z. B. EM, 0204</span></span>
                  <input
                    className="input"
                    value={draft.buyer.electronicAddressScheme ?? ""}
                    onChange={(event) => updateParty("buyer", "electronicAddressScheme", event.target.value.toUpperCase().slice(0, 4))}
                    placeholder="EM"
                    maxLength={4}
                  />
                </label>
              </div>
              <p className="field-hint mt-8">
                Bei Rechnungen an Behörden wird häufig die Leitweg-ID mit Schema 0204 verwendet. Ohne Angabe nutzt das Tool die E-Mail des Käufers mit Schema EM.
              </p>
            </details>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <h3 className="form-section-title">Rechnungsdaten</h3>
              <span className="form-section-note">Beträge in Euro (EUR).</span>
            </div>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Rechnungsnummer <span className="label-hint">Pflicht</span></span>
                <input
                  className="input"
                  value={draft.invoiceNumber}
                  onChange={(event) => edit((current) => ({ ...current, invoiceNumber: event.target.value }))}
                  placeholder="RE-2026-0147"
                />
              </label>
              <label className="field">
                <span className="field-label">Rechnungsdatum <span className="label-hint">Pflicht</span></span>
                <input
                  className="input"
                  type="date"
                  value={draft.issueDate}
                  onChange={(event) => edit((current) => ({ ...current, issueDate: event.target.value }))}
                />
              </label>
              <label className="field">
                <span className="field-label">Leistungsdatum</span>
                <input
                  className="input"
                  type="date"
                  value={draft.deliveryDate}
                  onChange={(event) => edit((current) => ({ ...current, deliveryDate: event.target.value }))}
                />
              </label>
              <label className="field">
                <span className="field-label">Fälligkeitsdatum</span>
                <input
                  className="input"
                  type="date"
                  value={draft.dueDate}
                  onChange={(event) => edit((current) => ({ ...current, dueDate: event.target.value }))}
                />
              </label>
              <label className="field field-wide">
                <span className="field-label">Bestellreferenz / Buyer Reference <span className="label-hint">BT-10</span></span>
                <input
                  className="input"
                  value={draft.buyerReference}
                  readOnly={mode === "db"}
                  onChange={(event) =>
                    edit((current) => ({ ...current, buyerReference: event.target.value }))
                  }
                  placeholder={mode === "db" ? DB_LEITWEG_ID : "Bestellnummer des Kunden oder Leitweg-ID"}
                />
                <span className="field-hint">
                  {mode === "db"
                    ? "Für die Deutsche Bahn ist die Leitweg-ID DB992-90009-96 vorbelegt. Bitte aktuelle DB-Vorgaben prüfen."
                    : "Bei öffentlichen Auftraggebern steht hier in der Regel die Leitweg-ID. Bei B2B z. B. die Bestellnummer."}
                </span>
              </label>
              <label className="field">
                <span className="field-label">IBAN</span>
                <input
                  className="input"
                  value={draft.iban}
                  onChange={(event) => edit((current) => ({ ...current, iban: event.target.value }))}
                  placeholder="DE02120300000000202051"
                />
              </label>
              <label className="field">
                <span className="field-label">BIC <span className="label-hint">optional</span></span>
                <input
                  className="input"
                  value={draft.bic}
                  onChange={(event) => edit((current) => ({ ...current, bic: event.target.value }))}
                  placeholder="BYLADEM1001"
                />
              </label>
              <label className="field field-wide">
                <span className="field-label">Zahlungsbedingungen</span>
                <input
                  className="input"
                  value={draft.paymentTerms}
                  onChange={(event) => edit((current) => ({ ...current, paymentTerms: event.target.value }))}
                  placeholder="Zahlbar innerhalb von 14 Tagen ohne Abzug."
                />
                <span className="field-hint">
                  Für Skonto im XRechnung-Format: #SKONTO#TAGE=10#PROZENT=2.00# – jede Skonto-Zeile mit # abschließen. Freitext wie „2 % Skonto“ kann die XRechnung-Prüfung nicht als Skontoangabe erkennen.
                </span>
              </label>
              <label className="field field-wide">
                <span className="field-label">Hinweis auf der Rechnung <span className="label-hint">optional</span></span>
                <textarea
                  className="textarea"
                  value={draft.notes}
                  onChange={(event) => edit((current) => ({ ...current, notes: event.target.value }))}
                  placeholder="Vielen Dank für Ihren Auftrag."
                />
              </label>
            </div>

            <div className="mt-24">
              <div className="form-section-head">
                <div>
                  <span className="field-label">Steuerlicher Sonderfall</span>
                  <p className="field-hint">Der Modus wirkt sich auf Steuerausweis, Hinweise und Pflichtfelder aus.</p>
                </div>
              </div>
              {mode === "kleinunternehmer" ? (
                <div className="notice notice-info">
                  <Icon name="Info" size={18} />
                  <div>
                    <strong>Kleinunternehmer nach § 19 UStG:</strong> Es wird keine
                    Umsatzsteuer berechnet. Der gesetzliche Hinweis wird automatisch
                    auf der Rechnung und in der XML ergänzt.
                  </div>
                </div>
              ) : (
                <div className="segmented" role="group" aria-label="Steuermodus">
                  {(["standard", "kleinunternehmer", "reverseCharge"] as InvoiceTaxMode[]).map((taxMode) => (
                    <button
                      key={taxMode}
                      type="button"
                      className={employeeMode === taxMode ? "active" : ""}
                      aria-pressed={employeeMode === taxMode}
                      onClick={() => setTaxMode(taxMode)}
                    >
                      {TAX_MODE_LABELS[taxMode]}
                    </button>
                  ))}
                </div>
              )}
              {mode !== "kleinunternehmer" ? taxModeNote(employeeMode) : null}
              {zeroRated ? (
                <label className="field exemption-field">
                  <span className="field-label">Grund der Steuerbefreiung für 0-%-Positionen</span>
                  <input
                    className="input"
                    value={draft.exemptionReason}
                    onChange={(event) =>
                      edit((current) => ({ ...current, exemptionReason: event.target.value }))
                    }
                    placeholder="z. B. Steuerbefreiung gemäß § 4 Nr. 21 UStG"
                  />
                  <span className="field-hint">
                    Wird in der XML als Steuerbefreiungsgrund (BT-120) verwendet.
                  </span>
                </label>
              ) : null}
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <h3 className="form-section-title">Positionen</h3>
              <span className="form-section-note">
                {employeeMode === "standard"
                  ? "19 %, 7 % oder 0 % je Position."
                  : "Sonderfall: Es wird keine Umsatzsteuer ausgewiesen."}
              </span>
            </div>

            <div className="line-items">
              <div className="line-row line-row-head" aria-hidden="true">
                <div>Bezeichnung</div>
                <div>Menge</div>
                <div>Einheit</div>
                <div>Einzelpreis</div>
                <div>USt</div>
                <div />
              </div>
              {draft.lines.map((line, index) => {
                const netCents = Math.round(
                  (Number.isFinite(parseNumberInput(line.quantity)) ? parseNumberInput(line.quantity) : 0) *
                    (Number.isFinite(parseNumberInput(line.unitPrice))
                      ? Math.round(parseNumberInput(line.unitPrice) * 100)
                      : 0),
                );
                const lineTax =
                  employeeMode === "standard"
                    ? Math.round((netCents * Number(line.taxRate)) / 100)
                    : 0;
                const rateOptions = Array.from(new Set([19, 7, 0, line.taxRate]))
                  .filter((rate) => Number.isFinite(rate) && rate >= 0)
                  .sort((a, b) => b - a);
                return (
                  <div className="line-row" key={line.id}>
                    <div className="line-cell line-cell-name">
                      <span className="line-row-mobile-label">Bezeichnung</span>
                      <label className="field">
                        <span className="field-label">Bezeichnung</span>
                        <input
                          className="input input-sm"
                          value={line.name}
                          onChange={(event) => updateLine(line.id, { name: event.target.value })}
                          placeholder="Leistung oder Artikel"
                          aria-label={`Position ${index + 1}: Bezeichnung`}
                        />
                      </label>
                      <label className="field mt-8">
                        <span className="field-label">Beschreibung</span>
                        <input
                          className="input input-sm"
                          value={line.description}
                          onChange={(event) => updateLine(line.id, { description: event.target.value })}
                          placeholder="Optional: Details zur Leistung"
                          aria-label={`Position ${index + 1}: Beschreibung`}
                        />
                      </label>
                    </div>
                    <div className="line-cell">
                      <span className="line-row-mobile-label">Menge</span>
                      <input
                        className="input input-sm"
                        inputMode="decimal"
                        value={line.quantity}
                        onChange={(event) => updateLine(line.id, { quantity: event.target.value })}
                        placeholder="1"
                        aria-label={`Position ${index + 1}: Menge`}
                      />
                    </div>
                    <div className="line-cell">
                      <span className="line-row-mobile-label">Einheit</span>
                      <select
                        className="select input-sm"
                        value={line.unit}
                        onChange={(event) => updateLine(line.id, { unit: event.target.value })}
                        aria-label={`Position ${index + 1}: Einheit`}
                      >
                        {!INVOICE_UNITS.some((unit) => unit.code === line.unit) ? (
                          <option value={line.unit}>{line.unit || "Einheit"}</option>
                        ) : null}
                        {INVOICE_UNITS.map((unit) => (
                          <option key={unit.code} value={unit.code}>
                            {unit.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="line-cell">
                      <span className="line-row-mobile-label">Einzelpreis (netto)</span>
                      <input
                        className="input input-sm"
                        inputMode="decimal"
                        value={line.unitPrice}
                        onChange={(event) => updateLine(line.id, { unitPrice: event.target.value })}
                        placeholder="0,00"
                        aria-label={`Position ${index + 1}: Einzelpreis`}
                      />
                    </div>
                    <div className="line-cell">
                      <span className="line-row-mobile-label">Umsatzsteuer</span>
                      {employeeMode === "standard" ? (
                        <select
                          className="select input-sm"
                          value={String(line.taxRate)}
                          onChange={(event) =>
                            updateLine(line.id, { taxRate: Number(event.target.value) })
                          }
                          aria-label={`Position ${index + 1}: Steuersatz`}
                        >
                          {rateOptions.map((rate) => (
                            <option key={rate} value={String(rate)}>
                              {formatPercentDE(rate)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className="input input-sm"
                          value="0 %"
                          readOnly
                          aria-label={`Position ${index + 1}: Steuersatz`}
                        />
                      )}
                    </div>
                    <div className="line-cell line-cell-remove">
                      <button
                        type="button"
                        className="icon-btn line-remove"
                        onClick={() => removeLine(line.id)}
                        disabled={draft.lines.length <= 1}
                        aria-label={`Position ${index + 1} entfernen`}
                        title={draft.lines.length <= 1 ? "Mindestens eine Position ist erforderlich." : "Position entfernen"}
                      >
                        <Icon name="Trash2" size={16} />
                      </button>
                    </div>
                    <div className="line-total-note" style={{ gridColumn: "1 / -1" }}>
                      Positionssumme (netto):{" "}
                      <strong>{formatEURFromCents(netCents)}</strong>
                      {employeeMode === "standard" && lineTax > 0
                        ? ` · USt ${formatPercentDE(Number(line.taxRate))}: ${formatEURFromCents(lineTax)}`
                        : ""}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="line-add-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={addLine}>
                <Icon name="Plus" size={15} /> Position hinzufügen
              </button>
              <span className="line-total-note">
                Rundung je Position und je Steuergruppe auf Cent.
              </span>
            </div>
          </div>

          <div className="form-actions">
            <span className="form-footer-note">
              <Icon name="ShieldCheck" size={15} /> Prüfung und Erstellung im Browser · keine Speicherung
            </span>
            <div className="row">
              {outputButtons.map((button) => (
                <button
                  key={button.kind}
                  type="button"
                  className={`btn ${button.primary ? "btn-primary" : "btn-secondary"} btn-sm`}
                  onClick={() => void generate(button.kind)}
                  disabled={busy !== null}
                  aria-busy={busy === button.kind}
                >
                  <Icon name={button.icon} size={15} />
                  {busy === button.kind ? "Wird erstellt …" : button.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        {result ? (
          <div className="result-area" aria-live="polite" ref={resultRef}>
            <div className="result-card">
              <div className="result-head">
                <div>
                  <div className="result-title">{result.title}</div>
                  <div className="result-sub">{result.message}</div>
                </div>
                <span
                  className={`status ${result.status === "success" ? "status-pass" : "status-fail"}`}
                >
                  <Icon
                    name={result.status === "success" ? "CheckCircle2" : "CircleAlert"}
                    size={14}
                  />
                  {result.status === "success" ? "Erstellt" : "Prüfen"}
                </span>
              </div>
              <div className="result-body">
                {result.errors && result.errors.length > 0 ? (
                  <FieldErrorList items={result.errors} />
                ) : null}

                {result.files.length > 0 ? (
                  <div className="result-files">
                    {result.files.map((file) => (
                      <div className="result-file" key={file.fileName}>
                        <span className="result-file-icon">
                          <Icon
                            name={file.fileName.endsWith(".pdf") ? "FileText" : "FileCode2"}
                            size={17}
                          />
                        </span>
                        <div className="result-file-meta">
                          <div className="result-file-name">{file.fileName}</div>
                          <div className="result-file-desc">
                            {file.label} · {file.description}
                          </div>
                        </div>
                        <div className="row">
                          {file.text ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => void copyToClipboard(file.text ?? "")}
                            >
                              <Icon name="Copy" size={15} /> XML kopieren
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => downloadBytes(file.bytes, file.fileName, file.mimeType)}
                          >
                            <Icon name="Download" size={15} /> Herunterladen
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {result.report ? (
                  <>
                    <div className="checks-summary">
                      <span>
                        <strong>{result.report.passedCount}</strong> Prüfungen bestanden
                      </span>
                      <span>
                        <strong>{result.report.failedCount}</strong> Fehler
                      </span>
                      <span>
                        <strong>{result.report.warningCount}</strong> Hinweise
                      </span>
                      <span>
                        <strong>Format:</strong> {result.report.detectedFormat}
                      </span>
                    </div>
                    {result.report.valid ? (
                      <div className="notice notice-success result-note">
                        <Icon name="CheckCircle2" size={18} />
                        <div>
                          <strong>Automatische Prüfung bestanden.</strong> Für die
                          rechtsverbindliche Abnahme empfehlen wir zusätzlich die
                          Prüfung mit dem offiziellen KoSIT-Validator.
                        </div>
                      </div>
                    ) : result.errors && result.errors.length === 0 ? (
                      <FieldErrorList items={failureMessages(result.report)} />
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <aside className="invoice-summary-col" aria-label="Rechnungsübersicht">
        <div className="summary-card">
          <div className="summary-head">
            <h2>Rechnungsübersicht</h2>
            <span className="badge badge-blue">EUR</span>
          </div>
          <div className="summary-line">
            <span>Positionen</span>
            <strong>{draft.lines.length}</strong>
          </div>
          <div className="summary-line">
            <span>Steuermodus</span>
            <strong>{TAX_MODE_LABELS[employeeMode].replace(" nach § 19 UStG", "").replace(" nach § 13b UStG", "")}</strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-line">
            <span>Nettobetrag</span>
            <strong>{formatEURFromCents(totals.netCents)}</strong>
          </div>
          <div className="summary-line">
            <span>Umsatzsteuer</span>
            <strong>{formatEURFromCents(totals.taxCents)}</strong>
          </div>
          <div className="summary-total">
            <span>Rechnungsbetrag</span>
            <strong>{formatEURFromCents(totals.grossCents)}</strong>
          </div>
          <p className="summary-hint">
            {employeeMode === "kleinunternehmer"
              ? "Kleinunternehmer nach § 19 UStG: keine Umsatzsteuer."
              : employeeMode === "reverseCharge"
                ? "Reverse Charge: Steuerschuldnerschaft des Leistungsempfängers."
                : "Die Summen werden aus den Positionen berechnet."}
          </p>
        </div>
        <div className="summary-actions">
          {outputButtons.slice(0, 1).map((button) => (
            <button
              key={`side-${button.kind}`}
              type="button"
              className="btn btn-primary"
              onClick={() => void generate(button.kind)}
              disabled={busy !== null}
                  aria-busy={busy === button.kind}
            >
              <Icon name={button.icon} size={16} />
              {busy === button.kind ? "Wird erstellt …" : button.label}
            </button>
          ))}
        </div>
        <div className="mini-trust">
          <p>
            <Icon name="ShieldCheck" size={15} /> Pflichtfelder und Summen werden vor der XML-Ausgabe geprüft.
          </p>
          <p>
            <Icon name="FileText" size={15} /> PDFs werden als PDF/A-3B mit eingebetteten Schriften erzeugt.
          </p>
          <p>
            <Icon name="LockKeyhole" size={15} /> Keine Anmeldung, keine Speicherung, kein Upload.
          </p>
        </div>
      </aside>
    </div>
  );
}

function taxModeNote(mode: InvoiceTaxMode) {
  if (mode === "kleinunternehmer") {
    return (
      <div className="notice notice-info mt-16">
        <Icon name="Info" size={18} />
        <div>
          <strong>Kleinunternehmer nach § 19 UStG:</strong> Es wird keine
          Umsatzsteuer berechnet. Der gesetzliche Hinweis wird automatisch
          ergänzt.
        </div>
      </div>
    );
  }
  if (mode === "reverseCharge") {
    return (
      <div className="notice notice-info mt-16">
        <Icon name="Info" size={18} />
        <div>
          <strong>Reverse Charge:</strong> Die USt-IdNr. des
          Leistungsempfängers ist erforderlich. Bei Empfängern in Deutschland
          wird der Hinweis nach § 13b UStG ergänzt, bei EU-Kunden der allgemeine
          Reverse-Charge-Hinweis. Auf der Rechnung wird keine Umsatzsteuer
          ausgewiesen.
        </div>
      </div>
    );
  }
  return null;
}
