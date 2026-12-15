"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { parseNumberInput } from "@/lib/invoice/money";
import { formatEUR, roundMoney } from "@/lib/invoice/money";
import { copyToClipboard } from "@/lib/download";

const RATES = [19, 7, 0];

export function VatCalculator() {
  const [direction, setDirection] = useState<"netto" | "brutto">("netto");
  const [amount, setAmount] = useState("1.000,00");
  const [rate, setRate] = useState(19);
  const [copied, setCopied] = useState(false);

  const raw = parseNumberInput(amount);
  const valid = Number.isFinite(raw) && raw >= 0;
  const value = valid ? raw : 0;
  const factor = 1 + rate / 100;
  const net = direction === "netto" ? value : value / factor;
  const gross = direction === "netto" ? value * factor : value;
  const netRounded = roundMoney(net);
  const grossRounded = roundMoney(gross);
  const taxRounded = roundMoney(grossRounded - netRounded);

  async function copyResult() {
    const text = `Netto: ${formatEUR(netRounded)} · Umsatzsteuer (${rate} %): ${formatEUR(taxRounded)} · Brutto: ${formatEUR(grossRounded)}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Betrag und Steuersatz</h2>
        <div className="stack">
          <div>
            <span className="field-label">Richtung</span>
            <div className="segmented mt-8" role="group" aria-label="Berechnungsrichtung">
              <button
                type="button"
                className={direction === "netto" ? "active" : ""}
                aria-pressed={direction === "netto"}
                onClick={() => setDirection("netto")}
              >
                Netto → Brutto
              </button>
              <button
                type="button"
                className={direction === "brutto" ? "active" : ""}
                aria-pressed={direction === "brutto"}
                onClick={() => setDirection("brutto")}
              >
                Brutto → Netto
              </button>
            </div>
          </div>
          <TextField
            label={direction === "netto" ? "Nettobetrag" : "Bruttobetrag"}
            value={amount}
            onChange={setAmount}
            suffix="€"
            inputMode="decimal"
            placeholder="0,00"
            hint="Komma oder Punkt werden akzeptiert, z. B. 1.234,56."
          />
          <div>
            <span className="field-label">Steuersatz</span>
            <div className="pill-row mt-8" role="group" aria-label="Steuersatz auswählen">
              {RATES.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`pill ${rate === option ? "active" : ""}`}
                  aria-pressed={rate === option}
                  onClick={() => setRate(option)}
                >
                  {option} %
                </button>
              ))}
            </div>
          </div>
          {!valid ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>Bitte einen gültigen Betrag größer oder gleich 0 eingeben.</div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Bruttobetrag</div>
        <div className="big-number">
          {formatEUR(grossRounded).replace(/\s?€/g, "")} <small>€</small>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Nettobetrag</span>
            <strong>{formatEUR(netRounded)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Umsatzsteuer ({rate} %)</span>
            <strong>{formatEUR(taxRounded)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Bruttobetrag</span>
            <strong>{formatEUR(grossRounded)}</strong>
          </div>
        </div>
        <div className="formula">
          <strong>Formel:</strong>{" "}
          {direction === "netto"
            ? `Brutto = Netto × (1 + ${rate}/100)`
            : `Netto = Brutto / (1 + ${rate}/100)`}
          . Die Steuer wird als Differenz bzw. mit dem Steuersatz berechnet und auf
          Cent gerundet.
        </div>
        <div className="result-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyResult()}>
            <Icon name="Copy" size={15} /> {copied ? "Kopiert" : "Ergebnis kopieren"}
          </button>
        </div>
        <p className="fine-print mt-16">
          Die Anwendung des richtigen Steuersatzes hängt von der konkreten
          Leistung ab. Bei Zweifeln steuerlich prüfen lassen.
        </p>
      </div>
    </div>
  );
}
