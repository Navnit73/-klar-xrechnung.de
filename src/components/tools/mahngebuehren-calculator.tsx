"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { addDaysISO, dateToGerman, diffDaysISO, isValidISODate } from "@/lib/invoice/dates";
import { formatEUR, parseNumberInput, roundMoney } from "@/lib/invoice/money";

export function MahngebuehrenCalculator() {
  const [amount, setAmount] = useState("1.190,00");
  const [dueDate, setDueDate] = useState("2026-11-15");
  const [verzugStart, setVerzugStart] = useState("2026-11-15");
  const [calcDate, setCalcDate] = useState("2026-12-15");
  const [baseRate, setBaseRate] = useState("1,52");
  const [debtorType, setDebtorType] = useState<"business" | "consumer">("business");

  const amountValue = parseNumberInput(amount);
  const baseValue = parseNumberInput(baseRate);
  const datesOk =
    isValidISODate(dueDate) &&
    isValidISODate(verzugStart) &&
    isValidISODate(calcDate) &&
    verzugStart >= dueDate;
  const valuesOk =
    Number.isFinite(amountValue) &&
    amountValue >= 0 &&
    Number.isFinite(baseValue) &&
    baseValue >= 0 &&
    datesOk;
  const days = datesOk ? Math.max(0, diffDaysISO(verzugStart, calcDate)) : 0;
  const margin = debtorType === "business" ? 9 : 5;
  const annualRate = (Number.isFinite(baseValue) ? baseValue : 0) + margin;
  const interest =
    valuesOk && days > 0 && calcDate >= verzugStart
      ? roundMoney((amountValue * (annualRate / 100) * days) / 365)
      : 0;
  const flatFee = debtorType === "business" && days > 0 ? 40 : 0;
  const total = roundMoney(amountValue + interest + flatFee);
  const valid = valuesOk && !!calcDate && calcDate >= verzugStart;

  function changeDebtorType(next: "business" | "consumer") {
    setDebtorType(next);
    if (isValidISODate(dueDate)) {
      setVerzugStart(next === "consumer" ? addDaysISO(dueDate, 30) : dueDate);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Offene Rechnung und Verzug</h2>
        <div className="stack">
          <div>
            <span className="field-label">Schuldner</span>
            <div className="segmented mt-8" role="group" aria-label="Schuldner auswählen">
              <button
                type="button"
                className={debtorType === "business" ? "active" : ""}
                aria-pressed={debtorType === "business"}
                onClick={() => changeDebtorType("business")}
              >
                Unternehmen
              </button>
              <button
                type="button"
                className={debtorType === "consumer" ? "active" : ""}
                aria-pressed={debtorType === "consumer"}
                onClick={() => changeDebtorType("consumer")}
              >
                Verbraucher
              </button>
            </div>
          </div>
          <div className="form-grid">
            <TextField label="Offener Rechnungsbetrag" value={amount} onChange={setAmount} suffix="€" inputMode="decimal" />
            <TextField label="Fälligkeitsdatum" value={dueDate} onChange={setDueDate} type="date" />
            <TextField
              label="Verzug seit"
              value={verzugStart}
              onChange={setVerzugStart}
              type="date"
              hint={
                debtorType === "consumer"
                  ? "Bei Verbrauchern frühestens 30 Tage nach Fälligkeit und Rechnungserhalt."
                  : "Bei Unternehmen regelmäßig mit Fälligkeit."
              }
            />
            <TextField label="Berechnung bis" value={calcDate} onChange={setCalcDate} type="date" />
            <TextField
              label="Basiszinssatz"
              value={baseRate}
              onChange={setBaseRate}
              suffix="%"
              inputMode="decimal"
              hint="Seit 01.07.2026: 1,52 %. Aktuellen Wert prüfen."
            />
          </div>
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Zinssatz: Basiszinssatz + {margin} Prozentpunkte ({annualRate.toLocaleString("de-DE", { maximumFractionDigits: 2 })} %). 
              Die 40-€-Pauschale ist nur bei Unternehmen und nur bei Verzug anwendbar.
            </div>
          </div>
          {!valid ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>
                Bitte Betrag, Daten und Basiszinssatz prüfen. Der Verzugsbeginn darf
                nicht vor der Fälligkeit liegen und nicht nach dem Berechnungsdatum.
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Verzugszinsen</div>
        <div className="big-number">
          {formatEUR(interest).replace(/\s?€/g, "")} <small>€</small>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Offener Rechnungsbetrag</span>
            <strong>{formatEUR(amountValue)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Zinstage</span>
            <strong>{days}</strong>
          </div>
          <div className="breakdown-row">
            <span>Verzugszinsen</span>
            <strong>{formatEUR(interest)}</strong>
          </div>
          <div className="breakdown-row">
            <span>40-€-Pauschale</span>
            <strong>{formatEUR(flatFee)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Gesamtforderung</span>
            <strong>{formatEUR(total)}</strong>
          </div>
        </div>
        <div className="formula">
          <strong>Berechnung:</strong> {formatEUR(amountValue)} × {annualRate.toLocaleString("de-DE")} % × {days} / 365 ={" "}
          {formatEUR(interest)}. Der Basiszinssatz wird von der Deutschen Bundesbank
          zum 1. Januar und 1. Juli veröffentlicht.
        </div>
        <p className="fine-print mt-16">
          Keine Rechtsberatung. Eigene Mahnkosten und individuell vereinbarte
          Verzugszinsen sind gesondert zu prüfen. Stand:{" "}
          {dateToGerman(calcDate)}.
        </p>
        <p className="fine-print mt-8">
          <a
            className="text-link"
            href="https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820"
            target="_blank"
            rel="noopener noreferrer"
          >
            Aktuellen Basiszinssatz bei der Deutschen Bundesbank prüfen
          </a>
        </p>
      </div>
    </div>
  );
}
