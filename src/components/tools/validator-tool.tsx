"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { FileDropzone } from "./file-dropzone";
import {
  fileKind,
  downloadText,
  readFileAsBytes,
  readFileAsText,
  safeFileName,
} from "@/lib/download";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import type {
  InvoiceValidationIssue,
  InvoiceValidationReport,
} from "@/lib/invoice/types";
import { dateToGerman } from "@/lib/invoice/dates";
import { formatEURFromCents } from "@/lib/invoice/money";

interface SourceInfo {
  kind: "XML" | "PDF";
  fileName: string;
  extractedFile?: string | null;
}

function statusMeta(status: InvoiceValidationReport["status"]) {
  if (status === "passed") {
    return {
      label: "Bestanden",
      title: "Prüfung bestanden",
      icon: "CheckCircle2" as const,
      cls: "status-pass",
    };
  }
  if (status === "warnings") {
    return {
      label: "Hinweise",
      title: "Prüfung mit Hinweisen",
      icon: "TriangleAlert" as const,
      cls: "status-warn",
    };
  }
  return {
    label: "Fehler",
    title: "Prüfung nicht bestanden",
    icon: "XCircle" as const,
    cls: "status-fail",
  };
}

function issueIcon(status: InvoiceValidationIssue["status"]): "CheckCircle2" | "XCircle" | "TriangleAlert" | "Info" {
  if (status === "pass") return "CheckCircle2";
  if (status === "fail") return "XCircle";
  if (status === "warn") return "TriangleAlert";
  return "Info";
}

export function ValidatorTool({
  target,
  allowPdf,
}: {
  target: "xrechnung" | "zugferd";
  allowPdf: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<InvoiceValidationReport | null>(null);
  const [source, setSource] = useState<SourceInfo | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function clearResult() {
    setReport(null);
    setSource(null);
    setFileInfo(null);
    setError(null);
  }

  async function runXml(xml: string, sourceInfo: SourceInfo, bytes?: Uint8Array) {
    setSource(sourceInfo);
    setError(null);
    const result = validateInvoiceXml(xml, { target });
    setReport(result);
    if (bytes) {
      setFileInfo({ name: sourceInfo.fileName, size: bytes.length });
    }
  }

  async function handleXmlFile(file: File) {
    setBusy(true);
    clearResult();
    try {
      const xml = await readFileAsText(file, 8 * 1024 * 1024);
      await runXml(xml, { kind: "XML", fileName: file.name }, new TextEncoder().encode(xml));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Die XML-Datei konnte nicht gelesen werden.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePdfFile(file: File) {
    setBusy(true);
    clearResult();
    try {
      const bytes = await readFileAsBytes(file, 25 * 1024 * 1024);
      const { extractEmbeddedInvoiceXml } = await import("@/lib/pdf/read");
      const result = await extractEmbeddedInvoiceXml(bytes);
      if (!result.xml) {
        setError(
          "Im PDF wurde keine eingebettete E-Rechnung gefunden. Reine PDF-Dateien sind keine E-Rechnung. Nutzen Sie den ZUGFeRD-Validator nur mit ZUGFeRD-/Factur-X-PDFs.",
        );
        setFileInfo({ name: file.name, size: file.size });
        setSource({ kind: "PDF", fileName: file.name });
        return;
      }
      await runXml(
        result.xml,
        { kind: "PDF", fileName: file.name, extractedFile: result.fileName },
        bytes,
      );
    } catch {
      setError(
        "Das PDF konnte nicht gelesen werden. Es ist möglicherweise beschädigt oder passwortgeschützt.",
      );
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
    clearResult();
    setFileInfo(null);
    setError(
      allowPdf
        ? "Bitte eine XML- oder PDF-Datei auswählen."
        : "Bitte eine XML-Datei auswählen. PDF-Dateien werden auf dieser Seite nicht verarbeitet.",
    );
  }

  async function loadSample(kind: "valid" | "invalid" | "pdf" | "cii") {
    setBusy(true);
    clearResult();
    try {
      if (kind === "pdf") {
        const response = await fetch("/beispiele/zugferd-beispiel.pdf", { cache: "no-store" });
        if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
        const bytes = new Uint8Array(await response.arrayBuffer());
        const { extractEmbeddedInvoiceXml } = await import("@/lib/pdf/read");
        const result = await extractEmbeddedInvoiceXml(bytes);
        if (!result.xml) throw new Error("Die Beispieldatei enthält keine XML.");
        await runXml(
          result.xml,
          { kind: "PDF", fileName: "zugferd-beispiel.pdf", extractedFile: result.fileName },
          bytes,
        );
        return;
      }
      const map = {
        valid: target === "xrechnung" ? "/beispiele/xrechnung-beispiel.xml" : "/beispiele/zugferd-beispiel.xml",
        invalid: "/beispiele/xrechnung-beispiel-fehlerhaft.xml",
        cii: "/beispiele/zugferd-beispiel.xml",
      } as const;
      const response = await fetch(map[kind], { cache: "no-store" });
      if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
      const xml = await response.text();
      const fileName = map[kind].split("/").pop() ?? "beispiel.xml";
      await runXml(xml, { kind: "XML", fileName }, new TextEncoder().encode(xml));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Das Beispiel konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  }

  function exportReport() {
    if (!report) return;
    const exported = {
      ...report,
      exportedAt: new Date().toISOString(),
      scope: "Vorprüfung durch KlarRechnung, kein Ersatz für den KoSIT-Validator",
      parsed: report.parsed ? { ...report.parsed, raw: undefined } : null,
    };
    downloadText(
      JSON.stringify(exported, null, 2),
      `${safeFileName(report.parsed?.data.invoiceNumber ?? "pruefbericht", "pruefbericht")}-pruefbericht.json`,
      "application/json;charset=utf-8",
    );
  }

  const meta = report ? statusMeta(report.status) : null;
  const parsed = report?.parsed ?? null;
  const failOrWarn = report?.issues.filter((issue) => issue.status === "fail" || issue.status === "warn") ?? [];

  return (
    <div className="validator-shell">
      <div className="form-card">
        <div className="form-card-head">
          <div>
            <h2 className="form-card-title">
              {target === "xrechnung" ? "XRechnung-Datei prüfen" : "ZUGFeRD- oder CII-Datei prüfen"}
            </h2>
            <p className="form-card-desc">
              {target === "xrechnung"
                ? "Laden Sie eine XRechnung im UBL- oder CII-Format. Die Datei bleibt auf Ihrem Gerät."
                : "Laden Sie ein ZUGFeRD-PDF oder eine CII-XML. Bei einem PDF wird die eingebettete XML automatisch extrahiert."}
            </p>
          </div>
          <span className="badge badge-blue">
            <Icon name="ShieldCheck" size={12} /> Sofortprüfung
          </span>
        </div>
        <div className="form-section">
          <FileDropzone
            onFile={handleFile}
            file={fileInfo}
            onClear={() => {
              clearResult();
              setBusy(false);
            }}
            busy={busy}
            accept={allowPdf ? ".xml,.pdf,application/xml,text/xml,application/pdf" : ".xml,application/xml,text/xml"}
            title={
              target === "xrechnung"
                ? "XRechnung-XML hier ablegen oder auswählen"
                : "ZUGFeRD-PDF oder CII-XML hier ablegen oder auswählen"
            }
            hint={
              target === "xrechnung"
                ? "Unterstützt werden XRechnung 3.0.2 (UBL/CII) sowie Rechnungen im EN-16931-Kontext. Die Datei wird nicht hochgeladen."
                : "Bei einem ZUGFeRD-PDF wird die eingebettete factur-x.xml ausgelesen. Reine PDFs ohne XML werden abgelehnt."
            }
            meta="Max. 8 MB XML · max. 25 MB PDF · Verarbeitung im Browser"
          >
            <div className="sample-row">
              <span className="sample-label">Beispiele:</span>
              {target === "xrechnung" ? (
                <>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("valid")}
                    disabled={busy}
                  >
                    Gültige XRechnung laden
                  </button>
                  <button
                    type="button"
                    className="sample-btn sample-btn-danger"
                    onClick={() => void loadSample("invalid")}
                    disabled={busy}
                  >
                    Fehlerhaftes Beispiel laden
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("pdf")}
                    disabled={busy}
                  >
                    ZUGFeRD-PDF laden
                  </button>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("cii")}
                    disabled={busy}
                  >
                    CII-XML laden
                  </button>
                </>
              )}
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

      {report ? (
        <div className="result-area" aria-live="polite">
          <div className="result-card">
            <div className="result-head">
              <div>
                <div className="result-title">Prüfbericht</div>
                <div className="result-sub">
                  {target === "xrechnung" ? "XRechnung" : "ZUGFeRD"} ·{" "}
                  {source?.kind === "PDF"
                    ? `XML aus PDF extrahiert${source.extractedFile ? ` (${source.extractedFile})` : ""}`
                    : "XML-Datei"}{" "}
                  · {source?.fileName}
                </div>
              </div>
              {meta ? (
                <span className={`status ${meta.cls}`}>
                  <Icon name={meta.icon} size={14} /> {meta.label}
                </span>
              ) : null}
            </div>
            <div className="result-body">
              <div className="result-title">{meta?.title}</div>
              <div className="result-sub">{report.detectedFormat}</div>
              <div className="result-metrics mt-16">
                <div className="metric">
                  <div className="metric-label">Fehler</div>
                  <div className="metric-value">{report.failedCount}</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Hinweise</div>
                  <div className="metric-value">{report.warningCount}</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Bestanden</div>
                  <div className="metric-value">{report.passedCount}</div>
                </div>
                <div className="metric">
                  <div className="metric-label">Format</div>
                  <div className="metric-value" style={{ fontSize: "0.95rem" }}>
                    {report.syntax ?? "–"}
                  </div>
                </div>
              </div>

              {parsed ? (
                <div className="file-meta-row">
                  <span>
                    <strong>Rechnung:</strong> {parsed.data.invoiceNumber || "ohne Nummer"}
                  </span>
                  <span>
                    <strong>Datum:</strong> {dateToGerman(parsed.data.issueDate)}
                  </span>
                  <span>
                    <strong>Verkäufer:</strong> {parsed.data.seller.name || "–"}
                  </span>
                  <span>
                    <strong>Brutto:</strong>{" "}
                    {formatEURFromCents(
                      parsed.reportedTotals.taxInclusiveCents ?? parsed.totals.grossCents,
                    )}
                  </span>
                </div>
              ) : null}

              {failOrWarn.length > 0 ? (
                <>
                  <h3 className="mt-24" style={{ fontSize: "0.95rem" }}>
                    Fehler und Hinweise
                  </h3>
                  <div className="check-list">
                    {failOrWarn.map((issue, index) => (
                      <div className={`check-item ${issue.status}`} key={`${issue.code}-${index}`}>
                        <Icon
                          name={issueIcon(issue.status)}
                          size={17}
                          className="check-icon"
                        />
                        <div className="check-body">
                          <div className="check-top">
                            <span className="check-label">{issue.label}</span>
                            <span className="check-code">{issue.code}</span>
                          </div>
                          <div className="check-msg">{issue.message}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="notice notice-success mt-16">
                  <Icon name="CheckCircle2" size={18} />
                  <div>
                    <strong>Alle automatischen Prüfungen bestanden.</strong> Bitte
                    beachten Sie die Grenzen der Vorprüfung.
                  </div>
                </div>
              )}

              <details className="checks-detail">
                <summary>Alle Prüfungen anzeigen ({report.issues.length})</summary>
                <div className="check-list">
                  {report.issues.map((issue, index) => (
                    <div className={`check-item ${issue.status}`} key={`${issue.code}-all-${index}`}>
                      <Icon
                        name={issueIcon(issue.status)}
                        size={17}
                        className="check-icon"
                      />
                      <div className="check-body">
                        <div className="check-top">
                          <span className="check-label">{issue.label}</span>
                          <span className="check-code">{issue.code}</span>
                        </div>
                        <div className="check-msg">{issue.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </details>

              <div className="result-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={exportReport}>
                  <Icon name="Download" size={15} /> Prüfbericht als JSON
                </button>
              </div>

              <div className="result-note notice notice-info">
                <Icon name="Info" size={18} />
                <div>
                  <strong>Prüfumfang:</strong> Diese Prüfung ist eine
                  Vorprüfung für Struktur, Pflichtfelder, Steuern und Summen.
                  Sie ersetzt keine vollständige KoSIT-Validierung mit XSD und
                  Schematron und keine Prüfung der PDF/A-3-Konformität.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="result-area">
          <div className="empty-state">
            <Icon name="ShieldCheck" size={26} className="check-icon" />
            <h3>Noch keine Datei geprüft</h3>
            <p>
              Laden Sie eine Datei hoch oder verwenden Sie eines der Beispiele,
              um zu sehen, wie der Prüfbericht aufgebaut ist. Die Datei bleibt
              lokal auf Ihrem Gerät.
            </p>
          </div>
        </div>
      )}

      <div className="notice notice-warning mt-24">
        <Icon name="TriangleAlert" size={18} />
        <div>
          <strong>Hinweis:</strong> Die Prüfung ist keine Steuer- oder
          Rechtsberatung. Für die rechtsverbindliche Konformitätsprüfung nutzen
          Sie bitte den offiziellen KoSIT-Validator mit der aktuellen
          XRechnung-Konfiguration.
        </div>
      </div>
    </div>
  );
}
