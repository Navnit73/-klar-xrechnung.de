"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { formatEUR, parseNumberInput, roundMoney } from "@/lib/invoice/money";

export function StundensatzCalculator() {
  const [income, setIncome] = useState("4.500,00");
  const [costs, setCosts] = useState("1.200,00");
  const [hours, setHours] = useState("110");
  const [withVat, setWithVat] = useState(true);

  const incomeValue = parseNumberInput(income);
  const costValue = parseNumberInput(costs);
  const hourValue = parseNumberInput(hours);
  const valid =
    Number.isFinite(incomeValue) &&
    incomeValue >= 0 &&
    Number.isFinite(costValue) &&
    costValue >= 0 &&
    Number.isFinite(hourValue) &&
    hourValue > 0;
  const required = valid ? roundMoney(incomeValue + costValue) : 0;
  const hourlyNet = valid ? roundMoney(required / hourValue) : 0;
  const hourlyGross = withVat ? roundMoney(hourlyNet * 1.19) : hourlyNet;
  const dailyNet = roundMoney(hourlyNet * 8);
  const dailyGross = roundMoney(hourlyGross * 8);

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Bedarf und verfügbare Zeit</h2>
        <div className="stack">
          <div className="form-grid">
            <TextField
              label="Gewünschtes Einkommen pro Monat"
              value={income}
              onChange={setIncome}
              suffix="€"
              inputMode="decimal"
              hint="Vor Einkommensteuer und ohne Betriebskosten."
            />
            <TextField
              label="Laufende Betriebskosten pro Monat"
              value={costs}
              onChange={setCosts}
              suffix="€"
              inputMode="decimal"
              hint="z. B. Büro, Software, Versicherungen, Fortbildung."
            />
            <TextField
              label="Abrechenbare Stunden pro Monat"
              value={hours}
              onChange={setHours}
              suffix="Std."
              inputMode="decimal"
              hint="Realistisch planen: nicht jede Arbeitsstunde ist abrechenbar."
            />
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={withVat}
              onChange={(event) => setWithVat(event.target.checked)}
            />
            <span>
              Umsatzsteuer von 19 % im Bruttostundensatz berücksichtigen
              <small>Für Kleinunternehmer nach § 19 UStG nicht relevant.</small>
            </span>
          </label>
          {!valid ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>Bitte Einkommen, Kosten und Stunden als gültige Werte eingeben; die Stunden müssen größer als 0 sein.</div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Erforderlicher Stundensatz (netto)</div>
        <div className="big-number">
          {formatEUR(hourlyNet).replace(/\s?€/g, "")} <small>€</small>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Monatlicher Bedarf</span>
            <strong>{formatEUR(required)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Stundensatz netto</span>
            <strong>{formatEUR(hourlyNet)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Stundensatz brutto{withVat ? " (19 %)" : ""}</span>
            <strong>{formatEUR(hourlyGross)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Tagessatz netto (8 Std.)</span>
            <strong>{formatEUR(dailyNet)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Tagessatz brutto</span>
            <strong>{formatEUR(dailyGross)}</strong>
          </div>
        </div>
        <div className="formula">
          <strong>Formel:</strong> (Einkommensziel + Betriebskosten) / abrechenbare
          Stunden = Netto-Stundensatz. Der Bruttosatz enthält die Umsatzsteuer.
        </div>
        <p className="fine-print mt-16">
          Steuern, Krankenversicherung und Rücklagen sind im Einkommensziel
          einzupreisen. Der Rechner ist eine Kalkulationshilfe und keine
          Steuerberatung.
        </p>
      </div>
    </div>
  );
}
