"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { FileDropzone } from "./file-dropzone";
import { InvoiceGenerator } from "./invoice-generator";
import {
  downloadText,
  fileKind,
  readFileAsBytes,
  readFileAsText,
  safeFileName,
} from "@/lib/download";
import { extractInvoiceFromPdfText } from "@/lib/invoice/extract";
import { generateUblInvoice } from "@/lib/invoice/ubl";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import { parseInvoiceXml, InvoiceParseError } from "@/lib/invoice/parse";
import { buildImportCandidate } from "@/lib/invoice/import";
import type { InvoiceData, ParsedInvoice } from "@/lib/invoice/types";

type SourceType = "pdf" | "zugferd";

interface ReviewState {
  data: InvoiceData | null;
  directXml: string | null;
  sourceName: string;
  sourceLabel: string;
  detectedFormat: string;
  note: string;
  messages: string[];
  foundFields: string[];
  blockingErrors: string[];
  gaps: string[];
  isXrechnung: boolean;
}

function gapsFor(data: InvoiceData): string[] {
  const xml = generateUblInvoice(data);
  const report = validateInvoiceXml(xml, { target: "xrechnung" });
  return report.issues
    .filter((issue) => issue.status === "fail")
    .map((issue) => issue.message)
    .slice(0, 8);
}

function formatFor(parsed: ParsedInvoice): string {
  return parsed.profileName;
}

export function ImportToXrechnungTool({ sourceType }: { sourceType: SourceType }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [review, setReview] = useState<ReviewState | null>(null);

  function reset() {
    setReview(null);
    setFileInfo(null);
    setError(null);
    setBusy(false);
  }

  function makeReview(input: {
    data: InvoiceData | null;
    directXml: string | null;
    sourceName: string;
    sourceLabel: string;
    detectedFormat: string;
    note: string;
    messages?: string[];
    foundFields?: string[];
    blockingErrors?: string[];
    isXrechnung?: boolean;
  }): ReviewState {
    return {
      ...input,
      messages: input.messages ?? [],
      foundFields: input.foundFields ?? [],
      blockingErrors: input.blockingErrors ?? [],
      gaps: input.data ? gapsFor(input.data) : [],
      isXrechnung: input.isXrechnung ?? false,
    };
  }

  function reviewFromParsed(
    parsed: ParsedInvoice,
    sourceName: string,
    sourceKind: "XML" | "PDF",
    extraMessage?: string,
  ): ReviewState | { error: string } {
    const candidate = buildImportCandidate(parsed);
    const isX = Boolean(candidate.directXrechnungXml);
    const sourceLabel =
      sourceKind === "PDF" ? "XML aus PDF extrahiert" : "XML-Datei";
    if (!candidate.data && !isX) {
      return {
        error:
          candidate.blockingErrors[0] ||
          "Die Rechnung kann nicht in eine XRechnung überführt werden.",
      };
    }
    const note =
      candidate.directXrechnungXml && candidate.data
        ? "Die Quelle ist bereits eine XRechnung 3.0.2. Sie können das Original direkt herunterladen oder die Daten prüfen und neu erzeugen."
        : candidate.data
          ? `Die Rechnungsdaten wurden aus der ${candidate.sourceLabel} gelesen. Prüfen Sie alle Angaben und ergänzen Sie die XRechnung-Pflichtfelder.`
          : "Die Rechnung kann nicht automatisch konvertiert werden. Das Original steht jedoch als XRechnung zum Download bereit.";
    return makeReview({
      data: candidate.data,
      directXml: candidate.directXrechnungXml,
      sourceName,
      sourceLabel: candidate.data
        ? `${sourceLabel}${extraMessage ? ` · ${extraMessage}` : ""}`
        : "XRechnung (direkt)",
      detectedFormat: formatFor(parsed),
      note,
      blockingErrors: candidate.blockingErrors,
      messages: parsed.warnings,
      isXrechnung: isX,
    });
  }

  async function processXml(xml: string, fileName: string, sourceKind: "XML" | "PDF", extra?: string): Promise<ReviewState | { error: string }> {
    try {
      const parsed = parseInvoiceXml(xml);
      const result = reviewFromParsed(parsed, fileName, sourceKind, extra);
      if ("error" in result) return { error: result.error };
      return result;
    } catch (caught) {
      return {
        error:
          caught instanceof InvoiceParseError
            ? caught.message
            : "Die XML konnte nicht als Rechnung gelesen werden.",
      };
    }
  }

  async function reviewFromPdfBytes(bytes: Uint8Array, fileName: string): Promise<ReviewState | { error: string; fallbackText?: string }> {
    let embeddedXml: string | null = null;
    let extractedFile: string | null = null;
    try {
      const { extractEmbeddedInvoiceXml } = await import("@/lib/pdf/read");
      const extracted = await extractEmbeddedInvoiceXml(bytes);
      embeddedXml = extracted.xml;
      extractedFile = extracted.fileName;
    } catch {
      // Text extraction below may still succeed for damaged XML attachments.
    }

    if (embeddedXml) {
      const fromXml = await processXml(
        embeddedXml,
        fileName,
        "PDF",
        extractedFile ? `aus ${extractedFile}` : undefined,
      );
      if (!("error" in fromXml)) {
        if (fromXml.data) return fromXml;
        if (fromXml.directXml) return fromXml;
      }
      if (sourceType === "zugferd") {
        return { error: ("error" in fromXml ? fromXml.error : "") || "Die XML im PDF konnte nicht übernommen werden." };
      }
    } else if (sourceType === "zugferd") {
      return { error: "Im PDF wurde keine eingebettete ZUGFeRD-/Factur-X-XML gefunden." };
    }

    // Text extraction for normal PDFs or as a fallback for embedded invoices that could not be converted.
    try {
      const { extractPdfText } = await import("@/lib/pdf/read");
      const text = await extractPdfText(bytes);
      if (text.replace(/\s/g, "").length < 30) {
        return {
          error:
            "Im PDF wurde kein maschinenlesbarer Text gefunden. Gescannte oder abfotografierte Rechnungen werden nicht unterstützt (keine OCR).",
        };
      }
      const extracted = extractInvoiceFromPdfText(text);
      const detectedFormat = "PDF-Text (keine strukturierte XML)";
      const candidate = extracted.data;
      return makeReview({
        data: candidate,
        directXml: null,
        sourceName: fileName,
        sourceLabel: "Daten aus PDF-Text ausgelesen",
        detectedFormat,
        note:
          "Die Daten wurden aus dem PDF-Text vorgeschlagen. Namen, Anschriften, Positionen und Steuern bitte vollständig prüfen und ergänzen.",
        foundFields: extracted.foundFields,
        messages: extracted.summary,
      });
    } catch {
      return {
        error:
          "Das PDF konnte nicht gelesen werden oder enthält keinen maschinenlesbaren Text. Bitte eine digital erzeugte Rechnung verwenden.",
      };
    }
  }

  async function handlePdf(file: File) {
    setBusy(true);
    setError(null);
    setReview(null);
    try {
      const bytes = await readFileAsBytes(file, 25 * 1024 * 1024);
      const result = await reviewFromPdfBytes(bytes, file.name);
      if ("error" in result) {
        setError(result.error);
        setFileInfo({ name: file.name, size: file.size });
        return;
      }
      setReview(result);
      setFileInfo({ name: file.name, size: file.size });
    } catch {
      setError("Das PDF konnte nicht gelesen werden. Es ist möglicherweise beschädigt oder passwortgeschützt.");
    } finally {
      setBusy(false);
    }
  }

  async function handleXml(file: File) {
    setBusy(true);
    setError(null);
    setReview(null);
    try {
      const xml = await readFileAsText(file, 8 * 1024 * 1024);
      const result = await processXml(xml, file.name, "XML");
      if ("error" in result) {
        setError(result.error);
        setFileInfo({ name: file.name, size: file.size });
        return;
      }
      setReview(result);
      setFileInfo({ name: file.name, size: file.size });
    } catch {
      setError("Die XML-Datei konnte nicht gelesen werden.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(file: File) {
    const kind = fileKind(file);
    if (kind === "pdf") {
      await handlePdf(file);
      return;
    }
    if (kind === "xml" && sourceType === "zugferd") {
      await handleXml(file);
      return;
    }
    reset();
    setError(
      sourceType === "pdf"
        ? "Bitte eine PDF-Rechnung auswählen. XML-Dateien können direkt im XRechnung Viewer gelesen werden."
        : "Bitte ein ZUGFeRD-PDF oder eine CII-XML auswählen.",
    );
  }

  async function loadSample(kind: "pdf" | "zugferd" | "xml") {
    setBusy(true);
    setError(null);
    setReview(null);
    try {
      const url =
        kind === "pdf"
          ? "/beispiele/rechnung-beispiel.pdf"
          : kind === "zugferd"
            ? "/beispiele/zugferd-beispiel.pdf"
            : "/beispiele/zugferd-beispiel.xml";
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
      if (url.endsWith(".xml")) {
        const xml = await response.text();
        const result = await processXml(xml, "zugferd-beispiel.xml", "XML");
        if ("error" in result) throw new Error(result.error);
        setReview(result);
      } else {
        const bytes = new Uint8Array(await response.arrayBuffer());
        const fileName = url.split("/").pop() ?? "beispiel.pdf";
        const result = await reviewFromPdfBytes(bytes, fileName);
        if ("error" in result) throw new Error(result.error);
        setReview(result);
      }
      setFileInfo({ name: url.split("/").pop() ?? "beispiel", size: 0 });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Das Beispiel konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  }

  if (review) {
    return (
      <div>
        <div className="form-card">
          <div className="form-card-head">
            <div>
              <h2 className="form-card-title">Übernommene Rechnung</h2>
              <p className="form-card-desc">
                {review.sourceLabel} · {review.detectedFormat}
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={reset}>
              <Icon name="Upload" size={15} /> Andere Datei wählen
            </button>
          </div>
          <div className="form-section">
            {review.note ? (
              <div className="notice notice-info">
                <Icon name="Info" size={18} />
                <div>{review.note}</div>
              </div>
            ) : null}

            {review.directXml ? (
              <div className="result-file mt-16">
                <span className="result-file-icon">
                  <Icon name="FileCheck2" size={17} />
                </span>
                <div className="result-file-meta">
                  <div className="result-file-name">Original-XRechnung (XML)</div>
                  <div className="result-file-desc">
                    Unveränderte XRechnung aus der Quelle – direkt herunterladbar.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    downloadText(
                      review.directXml ?? "",
                      `${safeFileName(review.sourceName.replace(/\.[^.]+$/, ""), "xrechnung")}-original.xml`,
                      "application/xml;charset=utf-8",
                    )
                  }
                >
                  <Icon name="Download" size={15} /> XML herunterladen
                </button>
              </div>
            ) : null}

            {review.messages.length > 0 ? (
              <ul className="advice-list mt-16">
                {review.messages.map((message) => (
                  <li key={message}>
                    <Icon name="Info" size={14} />
                    {message}
                  </li>
                ))}
              </ul>
            ) : null}

            {review.foundFields.length > 0 ? (
              <div className="pill-row mt-16">
                {review.foundFields.map((field) => (
                  <span className="pill" key={field}>
                    <Icon name="Check" size={13} /> {field}
                  </span>
                ))}
              </div>
            ) : null}

            {review.gaps.length > 0 && review.data ? (
              <div className="notice notice-warning mt-16">
                <Icon name="TriangleAlert" size={18} />
                <div>
                  <strong>Für eine gültige XRechnung noch ergänzen:</strong>
                  <ul className="advice-list">
                    {review.gaps.slice(0, 6).map((gap) => (
                      <li key={gap}>
                        <Icon name="CircleAlert" size={14} />
                        {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {review.blockingErrors.length > 0 ? (
              <div className="notice notice-danger mt-16">
                <Icon name="CircleAlert" size={18} />
                <div>
                  <strong>Automatische Umwandlung nicht möglich:</strong>
                  <ul className="advice-list">
                    {review.blockingErrors.map((entry) => (
                      <li key={entry}>
                        <Icon name="CircleAlert" size={14} />
                        {entry}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {!review.data && !review.directXml ? (
              <div className="notice notice-danger mt-16">
                <Icon name="CircleAlert" size={18} />
                <div>
                  Die Rechnung konnte nicht übernommen werden. Bitte eine andere
                  Datei verwenden.
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {review.data ? (
          <div className="mt-24">
            <div className="prose-block" style={{ border: 0, paddingBottom: 8 }}>
              <h2>Rechnungsdaten prüfen und XRechnung erstellen</h2>
              <p>
                Die übernommenen Daten sind editierbar. Pflichtfelder der
                XRechnung werden vor dem Export geprüft. Erst wenn alle
                Pflichtfelder passen, wird die XML zum Download angeboten.
              </p>
            </div>
            <InvoiceGenerator
              mode="xrechnung"
              initialData={review.data}
              importedNote="Die Rechnungsdaten wurden aus der Quelle übernommen. Bitte prüfen Sie alle Felder, bevor Sie die XRechnung herunterladen."
            />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <div className="form-card">
        <div className="form-card-head">
          <div>
            <h2 className="form-card-title">
              {sourceType === "pdf"
                ? "PDF-Rechnung in XRechnung umwandeln"
                : "ZUGFeRD in XRechnung umwandeln"}
            </h2>
            <p className="form-card-desc">
              {sourceType === "pdf"
                ? "Laden Sie eine PDF-Rechnung. Enthält sie bereits eine XML, wird diese bevorzugt. Andernfalls lesen wir den Rechnungstext aus und schlagen die Daten zur Prüfung vor."
                : "Laden Sie ein ZUGFeRD-PDF oder eine CII-XML. Die strukturierten Daten werden ausgelesen, auf die XRechnung-Pflichtfelder geprüft und zur Bearbeitung bereitgestellt."}
            </p>
          </div>
          <span className="badge badge-blue">
            <Icon name="ArrowLeftRight" size={12} /> Import mit Prüfung
          </span>
        </div>
        <div className="form-section">
          <FileDropzone
            onFile={handleFile}
            file={fileInfo}
            onClear={reset}
            busy={busy}
            accept={
              sourceType === "pdf"
                ? ".pdf,application/pdf"
                : ".xml,.pdf,application/xml,text/xml,application/pdf"
            }
            title={
              sourceType === "pdf"
                ? "PDF-Rechnung hier ablegen oder auswählen"
                : "ZUGFeRD-PDF oder CII-XML hier ablegen"
            }
            hint={
              sourceType === "pdf"
                ? "Digitale PDFs mit Text werden unterstützt. Gescannte Rechnungen ohne Textebene benötigen eine OCR – die ist hier nicht enthalten."
                : "Bei einem PDF wird die eingebettete factur-x.xml gelesen. Reine PDFs ohne XML werden hier nicht akzeptiert."
            }
            meta="Max. 25 MB · Verarbeitung im Browser · keine Speicherung"
          >
            <div className="sample-row">
              <span className="sample-label">Beispiele:</span>
              {sourceType === "pdf" ? (
                <>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("pdf")}
                    disabled={busy}
                  >
                    Rechnung als PDF laden
                  </button>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("zugferd")}
                    disabled={busy}
                  >
                    ZUGFeRD-PDF laden
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("zugferd")}
                    disabled={busy}
                  >
                    ZUGFeRD-PDF laden
                  </button>
                  <button
                    type="button"
                    className="sample-btn"
                    onClick={() => void loadSample("xml")}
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

      <div className="result-area">
        <div className="empty-state">
          <Icon name="FileUp" size={26} className="check-icon" />
          <h3>Noch keine Datei geladen</h3>
          <p>
            Laden Sie eine Rechnung oder ein Beispiel. Sie sehen anschließend die
            übernommenen Daten und können fehlende Pflichtfelder vor dem Export
            ergänzen.
          </p>
        </div>
      </div>
    </div>
  );
}
