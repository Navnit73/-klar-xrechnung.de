"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { validateIban } from "@/lib/iban";
import { copyToClipboard } from "@/lib/download";

export function IbanChecker() {
  const [value, setValue] = useState("DE02 1203 0000 0000 2020 51");
  const [copied, setCopied] = useState(false);
  const result = validateIban(value);

  async function copyIban() {
    const ok = await copyToClipboard(result.formatted);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>IBAN eingeben</h2>
        <div className="stack">
          <TextField
            label="Internationale Bankkontonummer"
            value={value}
            onChange={setValue}
            placeholder="DE02 1203 0000 0000 2020 51"
            hint="Leerzeichen und Bindestriche werden ignoriert. Die Prüfung erfolgt lokal."
          />
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Aufbau: Ländercode (2 Zeichen), Prüfziffer (2 Ziffern) und nationale
              Kontokennung. Die Prüfziffer wird nach ISO 13616 mit dem
              Modulo-97-Verfahren kontrolliert.
            </div>
          </div>
          <div className="notice notice-warning">
            <Icon name="TriangleAlert" size={18} />
            <div>
              Eine formal gültige IBAN bestätigt nicht, dass das Konto existiert
              oder dem angegebenen Inhaber gehört. Bei neuen Empfängern bitte
              zusätzlich verifizieren.
            </div>
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Ergebnis</div>
        <div className={`result-highlight ${result.valid ? "" : "fail"}`} style={{ marginTop: 12 }}>
          <span className={`status ${result.valid ? "status-pass" : "status-fail"}`}>
            <Icon name={result.valid ? "CheckCircle2" : "XCircle"} size={14} />
            {result.valid ? "IBAN gültig" : "IBAN nicht gültig"}
          </span>
          <p>{result.message}</p>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Ländercode</span>
            <strong>{result.country ?? "–"}</strong>
          </div>
          <div className="breakdown-row">
            <span>Erwartete Länge</span>
            <strong>{result.expectedLength ? `${result.expectedLength} Zeichen` : "nicht hinterlegt"}</strong>
          </div>
          <div className="breakdown-row">
            <span>Länge</span>
            <strong>{result.normalized.length} Zeichen {result.lengthOk ? "✓" : "✗"}</strong>
          </div>
          <div className="breakdown-row">
            <span>Prüfziffer (MOD 97)</span>
            <strong>{result.checksumOk ? "korrekt" : "falsch"}</strong>
          </div>
        </div>
        {result.normalized ? (
          <>
            <div className="calc-result-label mt-16">Format für die Rechnung</div>
            <div className="summary-card" style={{ marginTop: 8, padding: "13px 15px" }}>
              <strong className="mono" style={{ overflowWrap: "anywhere" }}>{result.formatted}</strong>
            </div>
            <div className="result-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyIban()}>
                <Icon name="Copy" size={15} /> {copied ? "Kopiert" : "Formatierte IBAN kopieren"}
              </button>
            </div>
          </>
        ) : null}
        <p className="fine-print mt-16">
          Die Prüfung für die Länge ist für viele europäische Länder hinterlegt.
          Kontoinhaber und Bank werden nicht geprüft.
        </p>
      </div>
    </div>
  );
}
