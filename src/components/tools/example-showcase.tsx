"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { validateInvoiceXml } from "@/lib/invoice/validate";
import type { InvoiceValidationReport } from "@/lib/invoice/types";

interface Example {
  id: string;
  title: string;
  badge: string;
  description: string;
  tags: string[];
  xml: string;
  files: { label: string; sub: string; href: string }[];
}

const EXAMPLES: Example[] = [
  {
    id: "standard",
    title: "Standardrechnung",
    badge: "Regelbesteuerung",
    description:
      "Klassische B2B-Rechnung mit zwei Steuersätzen (19 % und 7 %), mehreren Positionen und vollständigen XRechnung-Pflichtfeldern.",
    tags: ["XRechnung 3.0.2", "UBL 2.1", "19 % + 7 %"],
    xml: "/beispiele/xrechnung-beispiel.xml",
    files: [
      { label: "XRechnung XML", sub: "UBL 2.1 · XRechnung 3.0.2", href: "/beispiele/xrechnung-beispiel.xml" },
      { label: "Lesbares PDF", sub: "PDF/A-3B · ohne XML-Einbettung", href: "/beispiele/xrechnung-beispiel.pdf" },
    ],
  },
  {
    id: "kleinunternehmer",
    title: "Kleinunternehmer § 19 UStG",
    badge: "Ohne Umsatzsteuer",
    description:
      "Rechnung mit Hinweis auf die Kleinunternehmerregelung, ohne Umsatzsteuer und mit Steuerkennung des Verkäufers.",
    tags: ["§ 19 UStG", "Steuerkategorie E"],
    xml: "/beispiele/xrechnung-beispiel-kleinunternehmer.xml",
    files: [
      { label: "XRechnung XML", sub: "UBL 2.1 · XRechnung 3.0.2", href: "/beispiele/xrechnung-beispiel-kleinunternehmer.xml" },
      { label: "Lesbares PDF", sub: "PDF/A-3B · ohne XML-Einbettung", href: "/beispiele/xrechnung-beispiel-kleinunternehmer.pdf" },
    ],
  },
  {
    id: "reverse-charge",
    title: "Reverse Charge",
    badge: "Steuerschuldnerschaft",
    description:
      "Grenzüberschreitende Dienstleistung an einen französischen Unternehmer mit Steuerkategorie AE, 0 % Umsatzsteuer und Reverse-Charge-Hinweis.",
    tags: ["Reverse Charge", "EU-B2B", "Steuerkategorie AE"],
    xml: "/beispiele/xrechnung-beispiel-reverse-charge.xml",
    files: [
      { label: "XRechnung XML", sub: "UBL 2.1 · XRechnung 3.0.2", href: "/beispiele/xrechnung-beispiel-reverse-charge.xml" },
      { label: "Lesbares PDF", sub: "PDF/A-3B · ohne XML-Einbettung", href: "/beispiele/xrechnung-beispiel-reverse-charge.pdf" },
    ],
  },
];

export function ExampleShowcase() {
  const [results, setResults] = useState<Record<string, InvoiceValidationReport>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function validate(example: Example) {
    setBusyId(example.id);
    setErrors((current) => ({ ...current, [example.id]: "" }));
    try {
      const response = await fetch(example.xml, { cache: "no-store" });
      if (!response.ok) throw new Error("Die Beispieldatei ist derzeit nicht verfügbar.");
      const xml = await response.text();
      const report = validateInvoiceXml(xml, { target: "xrechnung" });
      setResults((current) => ({ ...current, [example.id]: report }));
    } catch {
      setErrors((current) => ({
        ...current,
        [example.id]: "Das Beispiel konnte nicht geladen oder geprüft werden.",
      }));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="example-grid">
        {EXAMPLES.map((example) => {
          const report = results[example.id];
          return (
            <article className="example-card" key={example.id}>
              <div className="example-card-head">
                <h2>{example.title}</h2>
                <span className="badge badge-green">{example.badge}</span>
              </div>
              <p>{example.description}</p>
              <div className="example-meta">
                {example.tags.map((tag) => (
                  <span className="badge badge-blue" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="example-files">
                {example.files.map((file) => (
                  <a className="example-file" href={file.href} download key={file.href}>
                    <span>
                      <Icon name={file.href.endsWith(".pdf") ? "FileText" : "FileCode2"} size={16} />
                      {file.label}
                      <small>{file.sub}</small>
                    </span>
                    <Icon name="Download" size={16} />
                  </a>
                ))}
              </div>
              <div className="example-check">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void validate(example)}
                  disabled={busyId === example.id}
                  aria-busy={busyId === example.id}
                >
                  <Icon name="ShieldCheck" size={15} />
                  {busyId === example.id ? "Wird geprüft …" : "Beispiel prüfen"}
                </button>
                {report ? (
                  <div className={`notice ${report.valid ? "notice-success" : "notice-danger"}`}>
                    <Icon name={report.valid ? "CheckCircle2" : "XCircle"} size={18} />
                    <div>
                      <strong>
                        {report.valid ? "Prüfung bestanden" : `${report.failedCount} Fehler`}
                      </strong>
                      {report.valid
                        ? ` · ${report.passedCount} Prüfungen bestanden${report.warningCount > 0 ? `, ${report.warningCount} Hinweise` : ""}.`
                        : " – siehe Einzelheiten im XRechnung Validator."}
                    </div>
                  </div>
                ) : null}
                {errors[example.id] ? (
                  <div className="notice notice-danger">
                    <Icon name="CircleAlert" size={18} />
                    <div>{errors[example.id]}</div>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
      <p className="fine-print mt-16">
        Die Beispieldateien sind frei erfunden und dienen ausschließlich Test- und
        Lernzwecken. Sie wurden für die aktuelle XRechnung-3.0.2-Konfiguration
        erstellt. Ersetzen Sie vor einer echten Nutzung alle Daten.
      </p>
    </div>
  );
}
