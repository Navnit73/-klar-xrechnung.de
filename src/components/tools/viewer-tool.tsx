"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { FileDropzone } from "./file-dropzone";
import { InvoicePreview } from "./invoice-preview";
import { InvoiceFields } from "./invoice-fields";
import {
  copyToClipboard,
  downloadBytes,
  downloadText,
  fileKind,
  readFileAsBytes,
  readFileAsText,
  safeFileName,
} from "@/lib/download";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import type { InvoiceValidationReport } from "@/lib/invoice/types";
import { dateToGerman } from "@/lib/invoice/dates";
import { formatEURFromCents } from "@/lib/invoice/money";

type TabId = "preview" | "fields" | "xml";

interface SourceInfo {
  kind: "XML" | "PDF";
  fileName: string;
  extractedFile?: string | null;
}

export function ViewerTool({
  allowPdf,
  sampleMode,
}: {
  allowPdf: boolean;
  sampleMode: "xrechnung" | "zugferd";
}) {
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [report, setReport] = useState<InvoiceValidationReport | null>(null);
  const [source, setSource] = useState<SourceInfo | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("preview");

  function reset() {
    setReport(null);
    setSource(null);
    setFileInfo(null);
    setError(null);
    setPdfError(null);
    setCopied(false);
    setTab("preview");
  }

  async function showXml(xml: string, nextSource: SourceInfo, bytes?: Uint8Array) {
    setError(null);
    setPdfError(null);
    setSource(nextSource);
    setReport(validateInvoiceXml(xml, { target: "auto" }));
    setFileInfo({
      name: nextSource.fileName,
      size: bytes?.length ?? new TextEncoder().encode(xml).length,
    });
    setTab("preview");
  }

  async function handleXmlFile(file: File) {
    setBusy(true);
    reset();
    try {
      const xml = await readFileAsText(file, 8 * 1024 * 1024);
      await showXml(xml, { kind: "XML", fileName: file.name });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Die XML-Datei konnte nicht gelesen werden.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePdfFile(file: File) {
    setBusy(true);
    reset();
    try {
      const bytes = await readFileAsBytes(file, 25 * 1024 * 1024);
      const { extractEmbeddedInvoiceXml } = await import("@/lib/pdf/read");
      const extracted = await extractEmbeddedInvoiceXml(bytes);
      if (!extracted.xml) {
        setError("Im PDF wurde keine eingebettete XML gefunden. Reine PDF-Dateien sind keine E-Rechnung.");
        setFileInfo({ name: file.name, size: file.size });
        setSource({ kind: "PDF", fileName: file.name });
        return;
      }
      await showXml(
        extracted.xml,
        { kind: "PDF", fileName: file.name, extractedFile: extracted.fileName },
        bytes,
      );
    } catch {
      setError("Das PDF konnte nicht gelesen werden. Es ist möglicherweise beschädigt oder passwortgeschützt.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(file: File) {
    const kind = fileKind(file);
    if (kind === "xml") {
      await handleXmlFile(file);
      return;
    }
    if (kind === "pdf" && allowPdf) {
      await handlePdfFile(file);
      return;
    }
    reset();
    setError(
      allowPdf
        ? "Bitte eine XML- oder PDF-Datei auswählen."
        : "Bitte eine XML-Datei auswählen. Für ZUGFeRD-PDFs nutzen Sie den ZUGFeRD Viewer.",
    );
  }

  async function loadSample(kind: "xml" | "pdf") {
    setBusy(true);
    reset();
    try {
      if (kind === "pdf") {
        const response = await fetch("/beispiele/zugferd-beispiel.pdf", { cache: "no-store" });
        if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
        const bytes = new Uint8Array(await response.arrayBuffer());
        const { extractEmbeddedInvoiceXml } = await import("@/lib/pdf/read");
        const extracted = await extractEmbeddedInvoiceXml(bytes);
        if (!extracted.xml) throw new Error("Die Beispieldatei enthält keine XML.");
        await showXml(
          extracted.xml,
          { kind: "PDF", fileName: "zugferd-beispiel.pdf", extractedFile: extracted.fileName },
          bytes,
        );
        return;
      }
      const url =
        sampleMode === "zugferd"
          ? "/beispiele/zugferd-beispiel.xml"
          : "/beispiele/xrechnung-beispiel.xml";
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
      const xml = await response.text();
      const fileName = url.split("/").pop() ?? "beispiel.xml";
      await showXml(xml, { kind: "XML", fileName }, new TextEncoder().encode(xml));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Das Beispiel konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  }

  function downloadXml() {
    const parsed = report?.parsed;
    if (!parsed) return;
    downloadText(
      parsed.raw,
      `${safeFileName(parsed.data.invoiceNumber, "xrechnung")}.xml`,
      "application/xml;charset=utf-8",
    );
  }

  function downloadJson() {
    const parsed = report?.parsed;
    if (!parsed) return;
    const payload = {
      source: source?.fileName,
      format: report?.detectedFormat,
      syntax: parsed.syntax,
      customizationId: parsed.customizationId,
      declaredProfileId: parsed.declaredProfileId,
      invoice: parsed.data,
      totals: parsed.totals,
      reportedTotals: parsed.reportedTotals,
      reportedTaxGroups: parsed.reportedTaxGroups,
      checks: {
        valid: report?.valid,
        warnings: report?.warningCount,
        errors: report?.failedCount,
      },
    };
    downloadText(
      JSON.stringify(payload, null, 2),
      `${safeFileName(parsed.data.invoiceNumber, "rechnung")}.json`,
      "application/json;charset=utf-8",
    );
  }

  async function downloadPdf() {
    const parsed = report?.parsed;
    if (!parsed) return;
    if (parsed.hasAllowances || parsed.hasCharges) {
      setPdfError(
        "Diese Rechnung enthält Zu- oder Abschläge. Die PDF-Ausgabe ist dafür derzeit nicht freigegeben, damit keine falschen Summen entstehen.",
      );
      return;
    }
    setPdfBusy(true);
    setPdfError(null);
    try {
      const { generateInvoicePdf } = await import("@/lib/pdf/invoice-pdf");
      const bytes = await generateInvoicePdf(parsed.data);
      downloadBytes(
        bytes,
        `${safeFileName(parsed.data.invoiceNumber, "rechnung")}.pdf`,
        "application/pdf",
      );
    } catch (caught) {
      setPdfError(caught instanceof Error ? caught.message : "Das PDF konnte nicht erstellt werden.");
    } finally {
      setPdfBusy(false);
    }
  }

  async function copyXml() {
    if (!report?.parsed) return;
    const ok = await copyToClipboard(report.parsed.raw);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  const parsed = report?.parsed ?? null;
  const parseError =
    report && !report.parsed
      ? report.issues.find((issue) => issue.status === "fail")?.message ??
        "Die Datei konnte nicht als E-Rechnung gelesen werden."
      : null;
  const totalGross = parsed
    ? parsed.reportedTotals.taxInclusiveCents ?? parsed.totals.grossCents
    : 0;
  const canPdf = Boolean(parsed) && !parsed?.hasAllowances && !parsed?.hasCharges;

  return (
    <div>
      <div className="form-card">
        <div className="form-card-head">
          <div>
            <h2 className="form-card-title">
              {allowPdf ? "ZUGFeRD-Datei lesen" : "XRechnung-Datei lesen"}
            </h2>
            <p className="form-card-desc">
              {allowPdf
                ? "Laden Sie ein ZUGFeRD-PDF oder eine CII-XML. Die XML wird lokal extrahiert und als Rechnung aufbereitet."
                : "Laden Sie eine XRechnung im XML-Format. Die Datei wird lokal im Browser gelesen und als Rechnung dargestellt."}
            </p>
          </div>
          <span className="badge badge-green">
            <Icon name="Eye" size={12} /> Viewer
          </span>
        </div>
        <div className="form-section">
          <FileDropzone
            onFile={handleFile}
            file={fileInfo}
            onClear={reset}
            busy={busy}
            accept={
              allowPdf
                ? ".xml,.pdf,application/xml,text/xml,application/pdf"
                : ".xml,application/xml,text/xml"
            }
            title={allowPdf ? "ZUGFeRD-PDF oder XML hier ablegen" : "XRechnung-XML hier ablegen"}
            hint={
              allowPdf
                ? "Bei einem PDF wird die factur-x.xml gesucht und ausgelesen. Reine PDFs ohne XML werden nicht dargestellt."
                : "Unterstützt werden XRechnung 3.0.2 (UBL/CII) und weitere EN-16931-Rechnungen. Kein Upload, keine Speicherung."
            }
            meta="Max. 8 MB XML · max. 25 MB PDF · Verarbeitung im Browser"
          >
            <div className="sample-row">
              <span className="sample-label">Beispiele:</span>
              {allowPdf ? (
                <button
                  type="button"
                  className="sample-btn"
                  onClick={() => void loadSample("pdf")}
                  disabled={busy}
                >
                  ZUGFeRD-PDF laden
                </button>
              ) : null}
              <button
                type="button"
                className="sample-btn"
                onClick={() => void loadSample("xml")}
                disabled={busy}
              >
                XML-Beispiel laden
              </button>
            </div>
          </FileDropzone>
          {error ? (
            <div className="notice notice-danger form-error-box mt-16" role="alert">
              <Icon name="CircleAlert" size={18} />
              <div>{error}</div>
            </div>
          ) : null}
          {parseError ? (
            <div className="notice notice-danger form-error-box mt-16" role="alert">
              <Icon name="CircleAlert" size={18} />
              <div>{parseError}</div>
            </div>
          ) : null}
        </div>
      </div>

      {parsed ? (
        <div className="viewer-grid mt-24">
          <div className="tool-panel">
            <div className="tabs" role="tablist" aria-label="Ansicht wählen">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "preview"}
                className={`tab ${tab === "preview" ? "active" : ""}`}
                onClick={() => setTab("preview")}
              >
                Rechnungsvorschau
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "fields"}
                className={`tab ${tab === "fields" ? "active" : ""}`}
                onClick={() => setTab("fields")}
              >
                Felder
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "xml"}
                className={`tab ${tab === "xml" ? "active" : ""}`}
                onClick={() => setTab("xml")}
              >
                XML
              </button>
            </div>

            {tab === "preview" ? (
              <>
                {parsed.hasAllowances || parsed.hasCharges ? (
                  <div className="notice notice-warning mb-16">
                    <Icon name="TriangleAlert" size={18} />
                    <div>
                      <strong>Zu-/Abschläge erkannt:</strong> Die Vorschau zeigt die
                      Summen aus der Datei. Einzelne Zu- und Abschläge werden in der
                      Positionsdarstellung nicht aufgelöst.
                    </div>
                  </div>
                ) : null}
                <InvoicePreview
                  data={parsed.data}
                  reportedTotals={parsed.reportedTotals}
                  reportedTaxGroups={parsed.reportedTaxGroups}
                  reportedLineNetCents={parsed.reportedLineNetCents}
                />
              </>
            ) : null}

            {tab === "fields" ? <InvoiceFields data={parsed.data} /> : null}

            {tab === "xml" ? (
              <div className="code-block">
                <div className="code-head">
                  <span>XML-Quelle · {parsed.syntax} · {parsed.profileName}</span>
                  <button type="button" onClick={() => void copyXml()}>
                    {copied ? "Kopiert" : "XML kopieren"}
                  </button>
                </div>
                <div className="code-scroll">
                  <pre>{parsed.raw}</pre>
                </div>
              </div>
            ) : null}
          </div>

          <aside className="viewer-side" aria-label="Dateiinformationen">
            <div className="side-card">
              <h2>Datei</h2>
              <div className="file-meta-row">
                <span>
                  <strong>Quelle:</strong>{" "}
                  {source?.kind === "PDF"
                    ? `XML aus PDF${source.extractedFile ? ` (${source.extractedFile})` : ""}`
                    : "XML-Datei"}
                </span>
                <span>
                  <strong>Format:</strong> {report?.detectedFormat}
                </span>
                <span>
                  <strong>Rechnung:</strong> {parsed.data.invoiceNumber || "–"}
                </span>
                <span>
                  <strong>Datum:</strong> {dateToGerman(parsed.data.issueDate)}
                </span>
                <span>
                  <strong>Brutto:</strong> {formatEURFromCents(totalGross)}
                </span>
              </div>
              <div className="summary-actions mt-16">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void downloadPdf()}
                  disabled={pdfBusy || !canPdf}
                  title={
                    canPdf
                      ? "Lesbares PDF aus den Rechnungsdaten erstellen"
                      : "Bei Zu-/Abschlägen ist die PDF-Ausgabe derzeit nicht freigegeben"
                  }
                >
                  <Icon name="Download" size={15} />
                  {pdfBusy ? "PDF wird erstellt …" : "PDF herunterladen"}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={downloadXml}>
                  <Icon name="FileCode2" size={15} /> XML herunterladen
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={downloadJson}>
                  <Icon name="Download" size={15} /> Daten als JSON
                </button>
              </div>
              {pdfError ? (
                <div className="notice notice-warning mt-16">
                  <Icon name="TriangleAlert" size={18} />
                  <div>{pdfError}</div>
                </div>
              ) : null}
            </div>

            <div className="side-card">
              <h2>Prüfstatus</h2>
              <div className="row">
                <span
                  className={`status ${
                    report?.status === "passed"
                      ? "status-pass"
                      : report?.status === "warnings"
                        ? "status-warn"
                        : "status-fail"
                  }`}
                >
                  <Icon
                    name={
                      report?.status === "passed"
                        ? "CheckCircle2"
                        : report?.status === "warnings"
                          ? "TriangleAlert"
                          : "XCircle"
                    }
                    size={14}
                  />
                  {report?.status === "passed"
                    ? "Bestanden"
                    : report?.status === "warnings"
                      ? "Hinweise"
                      : "Fehler"}
                </span>
              </div>
              <p className="mt-8">
                {report?.failedCount ?? 0} Fehler, {report?.warningCount ?? 0} Hinweise.{" "}
                <Link className="text-link" href={allowPdf ? "/zugferd-validator" : "/xrechnung-validator"}>
                  Detaillierten Prüfbericht öffnen
                </Link>
              </p>
            </div>

            <div className="notice notice-info">
              <Icon name="LockKeyhole" size={18} />
              <div>
                Die Datei bleibt auf Ihrem Gerät. Es gibt keine Speicherung und
                keine Übertragung an einen Server.
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="result-area">
          <div className="empty-state">
            <Icon name="Eye" size={26} className="check-icon" />
            <h3>Noch keine Datei geladen</h3>
            <p>
              Laden Sie eine Datei hoch oder verwenden Sie ein Beispiel, um die
              Rechnung als Vorschau, in der Feldansicht und als XML zu sehen.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
