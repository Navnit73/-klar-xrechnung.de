"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { addDaysISO, dateToGerman, isValidISODate } from "@/lib/invoice/dates";
import { formatEUR, parseNumberInput, roundMoney } from "@/lib/invoice/money";
import { copyToClipboard } from "@/lib/download";

export function SkontoCalculator() {
  const [gross, setGross] = useState("1.190,00");
  const [percent, setPercent] = useState("2");
  const [skontoDays, setSkontoDays] = useState("10");
  const [netDays, setNetDays] = useState("30");
  const [issueDate, setIssueDate] = useState("2026-12-01");
  const [paymentDate, setPaymentDate] = useState("2026-12-08");
  const [copied, setCopied] = useState(false);

  const amount = parseNumberInput(gross);
  const rate = parseNumberInput(percent);
  const skontoTerm = parseNumberInput(skontoDays);
  const netTerm = parseNumberInput(netDays);
  const datesOk = isValidISODate(issueDate) && isValidISODate(paymentDate);
  const valuesOk =
    Number.isFinite(amount) &&
    amount >= 0 &&
    Number.isFinite(rate) &&
    rate >= 0 &&
    Number.isFinite(skontoTerm) &&
    skontoTerm >= 0 &&
    Number.isFinite(netTerm) &&
    netTerm >= skontoTerm &&
    datesOk;

  const skontoDeadline = datesOk ? addDaysISO(issueDate, Math.round(skontoTerm || 0)) : "";
  const dueDate = datesOk ? addDaysISO(issueDate, Math.round(netTerm || 0)) : "";
  const inSkontoPeriod =
    datesOk && paymentDate >= issueDate && paymentDate <= skontoDeadline;
  const discount = valuesOk && inSkontoPeriod ? roundMoney((amount * rate) / 100) : 0;
  const payment = valuesOk ? roundMoney(amount - discount) : 0;
  const daysGained = valuesOk ? Math.max(1, Math.round(netTerm - skontoTerm)) : 0;
  const annualReturn =
    valuesOk && inSkontoPeriod && discount > 0
      ? roundMoney((discount / (amount - discount)) * (360 / daysGained) * 100)
      : 0;

  async function copyResult() {
    const ok = await copyToClipboard(
      `Rechnungsbetrag: ${formatEUR(amount)} · Skonto: ${formatEUR(discount)} · Zahlbetrag: ${formatEUR(payment)} · Effektiver Jahreszins: ${annualReturn.toLocaleString("de-DE")} %`,
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Rechnung und Zahlung</h2>
        <div className="form-grid">
          <TextField label="Bruttorechnungsbetrag" value={gross} onChange={setGross} suffix="€" inputMode="decimal" placeholder="0,00" />
          <TextField label="Rechnungsdatum" value={issueDate} onChange={setIssueDate} type="date" />
          <TextField label="Skontosatz" value={percent} onChange={setPercent} suffix="%" inputMode="decimal" placeholder="2" />
          <TextField label="Skontofrist" value={skontoDays} onChange={setSkontoDays} suffix="Tage" inputMode="numeric" placeholder="10" />
          <TextField label="Zahlungsziel (netto)" value={netDays} onChange={setNetDays} suffix="Tage" inputMode="numeric" placeholder="30" />
          <TextField label="Tatsächliches Zahlungsdatum" value={paymentDate} onChange={setPaymentDate} type="date" />
        </div>
        {valuesOk && datesOk ? (
          <div className="notice notice-info mt-16">
            <Icon name="Info" size={18} />
            <div>
              Skontofrist endet am <strong>{dateToGerman(skontoDeadline)}</strong>, Fälligkeit am{" "}
              <strong>{dateToGerman(dueDate)}</strong>. Zahlung am {dateToGerman(paymentDate)}:{" "}
              <strong>{inSkontoPeriod ? "innerhalb der Skontofrist" : "außerhalb der Skontofrist"}</strong>.
            </div>
          </div>
        ) : (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>
              Bitte Betrag, Prozentsatz, Tage und Daten plausibel eingeben. Das Zahlungsziel
              darf nicht kürzer als die Skontofrist sein.
            </div>
          </div>
        )}
      </div>

      <div className="calc-result">
        <div className="calc-result-label">
          {inSkontoPeriod ? "Skontoersparnis" : "Skonto nicht fristgerecht genutzt"}
        </div>
        <div className="big-number">
          {formatEUR(discount).replace(/\s?€/g, "")} <small>€</small>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Rechnungsbetrag</span>
            <strong>{formatEUR(amount)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Skonto ({Number.isFinite(rate) ? rate.toLocaleString("de-DE") : "–"} %)</span>
            <strong>{formatEUR(discount)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Zahlbetrag</span>
            <strong>{formatEUR(payment)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Effektiver Jahreszins des Skontos</span>
            <strong>{Number.isFinite(annualReturn) ? `${annualReturn.toLocaleString("de-DE", { maximumFractionDigits: 2 })} %` : "–"}</strong>
          </div>
        </div>
        <div className="formula">
          <strong>Jahreszins:</strong> (Skonto / Zahlbetrag) × (360 / Tage zwischen
          Skontofrist und Fälligkeit). Die Berechnung unterstellt 360 Zinstage.
        </div>
        <div className="result-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyResult()}>
            <Icon name="Copy" size={15} /> {copied ? "Kopiert" : "Ergebnis kopieren"}
          </button>
        </div>
        <p className="fine-print mt-16">
          Die Berechnung ist eine kaufmännische Orientierung. Ob Skonto auf den
          Bruttobetrag gewährt wird, richtet sich nach der Vereinbarung.
        </p>
      </div>
    </div>
  );
}
