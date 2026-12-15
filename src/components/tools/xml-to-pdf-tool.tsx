"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { FileDropzone } from "./file-dropzone";
import { InvoicePreview } from "./invoice-preview";
import {
  downloadBytes,
  downloadText,
  fileKind,
  fileSizeLabel,
  readFileAsText,
  safeFileName,
} from "@/lib/download";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import { formatEURFromCents } from "@/lib/invoice/money";
import { dateToGerman } from "@/lib/invoice/dates";
import type { InvoiceValidationReport } from "@/lib/invoice/types";

interface GeneratedPdf {
  bytes: Uint8Array;
  fileName: string;
  size: number;
  embedded: boolean;
}

export function XmlToPdfTool() {
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [report, setReport] = useState<InvoiceValidationReport | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [embedXml, setEmbedXml] = useState(true);
  const [generated, setGenerated] = useState<GeneratedPdf | null>(null);

  function reset() {
    setReport(null);
    setFileInfo(null);
    setError(null);
    setPdfError(null);
    setGenerated(null);
  }

  async function showXml(xml: string, fileName: string, size?: number) {
    setError(null);
    setPdfError(null);
    setGenerated(null);
    setReport(validateInvoiceXml(xml, { target: "xrechnung" }));
    setFileInfo({ name: fileName, size: size ?? new TextEncoder().encode(xml).length });
  }

  async function handleFile(file: File) {
    if (fileKind(file) !== "xml") {
      reset();
      setError("Bitte eine XRechnung-XML auswählen. PDF-Dateien werden hier nicht verarbeitet.");
      return;
    }
    setBusy(true);
    reset();
    try {
      const xml = await readFileAsText(file, 8 * 1024 * 1024);
      await showXml(xml, file.name, file.size);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Die XML-Datei konnte nicht gelesen werden.");
    } finally {
      setBusy(false);
    }
  }

  async function loadSample() {
    setBusy(true);
    reset();
    try {
      const response = await fetch("/beispiele/xrechnung-beispiel.xml", { cache: "no-store" });
      if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
      const xml = await response.text();
      await showXml(xml, "xrechnung-beispiel.xml");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Das Beispiel konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  }

  const parsed = report?.parsed ?? null;
  const formatOk = Boolean(parsed && /xrechnung_/i.test(parsed.customizationId));
  const canRenderPdf =
    Boolean(parsed) && formatOk && !parsed?.hasAllowances && !parsed?.hasCharges;

  async function createPdf() {
    if (!parsed || !canRenderPdf) return;
    setPdfBusy(true);
    setPdfError(null);
    try {
      const { generateInvoicePdf } = await import("@/lib/pdf/invoice-pdf");
      const xmlBytes = new TextEncoder().encode(parsed.raw);
      const bytes = await generateInvoicePdf(parsed.data, {
        embeddedXml: embedXml
          ? { bytes: xmlBytes, kind: "xrechnung", filename: "xrechnung.xml" }
          : undefined,
      });
      const fileName = `${safeFileName(parsed.data.invoiceNumber, "xrechnung")}.pdf`;
      const pdf: GeneratedPdf = { bytes, fileName, size: bytes.length, embedded: embedXml };
      setGenerated(pdf);
      downloadBytes(bytes, fileName, "application/pdf");
    } catch (caught) {
      setPdfError(caught instanceof Error ? caught.message : "Das PDF konnte nicht erstellt werden.");
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <div>
      <div className="form-card">
        <div className="form-card-head">
          <div>
            <h2 className="form-card-title">XRechnung als PDF ausgeben</h2>
            <p className="form-card-desc">
              Laden Sie eine XRechnung-XML. KlarRechnung erstellt eine lesbare
              Rechnung und kann die XML als Anhang in ein PDF/A-3-Dokument
              einbetten.
            </p>
          </div>
          <span className="badge badge-blue">
            <Icon name="FileDown" size={12} /> PDF/A-3
          </span>
        </div>
        <div className="form-section">
          <FileDropzone
            onFile={handleFile}
            file={fileInfo}
            onClear={reset}
            busy={busy}
            accept=".xml,application/xml,text/xml"
            title="XRechnung-XML hier ablegen oder auswählen"
            hint="Unterstützt XRechnung 3.0.2 im UBL- und CII-Format. Die XML wird nicht hochgeladen."
            meta="Max. 8 MB · Verarbeitung im Browser"
          >
            <div className="sample-row">
              <span className="sample-label">Beispiel:</span>
              <button type="button" className="sample-btn" onClick={() => void loadSample()} disabled={busy}>
                XRechnung-Beispiel laden
              </button>
            </div>
          </FileDropzone>
          {error ? (
            <div className="notice notice-danger form-error-box mt-16" role="alert">
              <Icon name="CircleAlert" size={18} />
              <div>{error}</div>
            </div>
          ) : null}
        </div>
      </div>

      {parsed ? (
        <>
          {!formatOk ? (
            <div className="notice notice-danger mt-24">
              <Icon name="CircleAlert" size={18} />
              <div>
                <strong>Keine XRechnung erkannt.</strong> Das erkannte Format ist
                {` ${report?.detectedFormat}`}. Für ZUGFeRD-PDFs nutzen Sie den
                ZUGFeRD Viewer; für die Umwandlung von ZUGFeRD in XRechnung steht
                ein separater Konverter bereit.
              </div>
            </div>
          ) : null}
          {formatOk && (parsed.hasAllowances || parsed.hasCharges) ? (
            <div className="notice notice-warning mt-24">
              <Icon name="TriangleAlert" size={18} />
              <div>
                <strong>Zu-/Abschläge erkannt.</strong> Die PDF-Ausgabe ist dafür
                derzeit nicht freigegeben, damit keine falschen Summen
                dargestellt werden. Nutzen Sie den XRechnung Viewer für die
                Ansicht.
              </div>
            </div>
          ) : null}
          {formatOk && report && report.failedCount > 0 ? (
            <div className="notice notice-warning mt-24">
              <Icon name="TriangleAlert" size={18} />
              <div>
                Die XML enthält {report.failedCount} Auffälligkeit
                {report.failedCount === 1 ? "" : "en"}. Das PDF wird als
                Lesehilfe erstellt. Für den Versand als E-Rechnung sollte die XML
                zuvor korrigiert werden.
              </div>
            </div>
          ) : null}

          <div className="viewer-grid mt-24">
            <div className="tool-panel">
              <div className="row-between mb-16">
                <div>
                  <div className="result-title">Rechnungsvorschau</div>
                  <div className="result-sub">
                    {parsed.data.invoiceNumber} · {dateToGerman(parsed.data.issueDate)} ·{" "}
                    {formatEURFromCents(parsed.reportedTotals.taxInclusiveCents ?? parsed.totals.grossCents)}
                  </div>
                </div>
              </div>
              <InvoicePreview
                data={parsed.data}
                reportedTotals={parsed.reportedTotals}
                reportedTaxGroups={parsed.reportedTaxGroups}
                reportedLineNetCents={parsed.reportedLineNetCents}
              />
            </div>
            <aside className="viewer-side">
              <div className="side-card">
                <h2>PDF erstellen</h2>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={embedXml}
                    onChange={(event) => setEmbedXml(event.target.checked)}
                  />
                  <span>
                    XRechnung-XML einbetten
                    <small>
                      Erzeugt ein PDF/A-3-Dokument mit der XML als Anhang. Die
                      XML bleibt das maßgebliche Format.
                    </small>
                  </span>
                </label>
                <div className="summary-actions mt-16">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => void createPdf()}
                    disabled={!canRenderPdf || pdfBusy}
                  >
                    <Icon name="Download" size={16} />
                    {pdfBusy ? "PDF wird erstellt …" : "PDF erstellen & herunterladen"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      if (parsed) {
                        downloadText(
                          parsed.raw,
                          fileInfo?.name || `${safeFileName(parsed.data.invoiceNumber)}.xml`,
                          "application/xml;charset=utf-8",
                        );
                      }
                    }}
                  >
                    <Icon name="FileCode2" size={15} /> XML herunterladen
                  </button>
                </div>
                {pdfError ? (
                  <div className="notice notice-danger mt-16">
                    <Icon name="CircleAlert" size={18} />
                    <div>{pdfError}</div>
                  </div>
                ) : null}
                {generated ? (
                  <div className="result-file mt-16">
                    <span className="result-file-icon">
                      <Icon name="FileText" size={17} />
                    </span>
                    <div className="result-file-meta">
                      <div className="result-file-name">{generated.fileName}</div>
                      <div className="result-file-desc">
                        {fileSizeLabel(generated.size)} ·{" "}
                        {generated.embedded ? "XML eingebettet" : "ohne XML-Anhang"}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => downloadBytes(generated.bytes, generated.fileName, "application/pdf")}
                    >
                      <Icon name="Download" size={15} />
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="side-card side-card-soft">
                <h2>Für Behörden</h2>
                <p>
                  Die XML bleibt das maßgebliche Format. Das PDF ist eine lesbare
                  Kopie und ersetzt die Einreichung der XML nicht. Prüfen Sie die
                  Vorgaben des jeweiligen Portals.
                </p>
              </div>
              <div className="notice notice-info">
                <Icon name="LockKeyhole" size={18} />
                <div>Die Datei bleibt lokal in Ihrem Browser.</div>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <div className="result-area">
          <div className="empty-state">
            <Icon name="FileDown" size={26} className="check-icon" />
            <h3>Noch keine XRechnung geladen</h3>
            <p>
              Laden Sie eine XML-Datei oder ein Beispiel. Anschließend sehen Sie
              die Rechnungsvorschau und können das PDF erzeugen.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
