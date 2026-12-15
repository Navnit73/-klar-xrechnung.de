"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import {
  addDaysISO,
  addMonthsISO,
  dateToGerman,
  diffDaysISO,
  isValidISODate,
} from "@/lib/invoice/dates";
import { parseNumberInput } from "@/lib/invoice/money";

export function RechnungsfristenCalculator() {
  const [serviceDate, setServiceDate] = useState("2026-11-15");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-01");
  const [paymentTerm, setPaymentTerm] = useState("14");

  const term = parseNumberInput(paymentTerm);
  const datesOk = isValidISODate(serviceDate) && isValidISODate(invoiceDate);
  const valid = datesOk && Number.isFinite(term) && term >= 0;
  const deadline = datesOk ? addMonthsISO(serviceDate, 6) : "";
  const dueDate = datesOk && valid ? addDaysISO(invoiceDate, Math.round(term)) : "";
  const daysToDeadline = datesOk ? diffDaysISO(invoiceDate, deadline) : 0;
  const issuedInTime = valid && datesOk && invoiceDate <= deadline;
  const lateDays = valid && datesOk && invoiceDate > deadline ? diffDaysISO(deadline, invoiceDate) : 0;

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Leistung, Rechnung und Zahlungsziel</h2>
        <div className="form-grid">
          <TextField label="Leistungsdatum" value={serviceDate} onChange={setServiceDate} type="date" />
          <TextField label="Rechnungsdatum" value={invoiceDate} onChange={setInvoiceDate} type="date" />
          <TextField
            label="Zahlungsziel"
            value={paymentTerm}
            onChange={setPaymentTerm}
            suffix="Tage"
            inputMode="numeric"
            hint="Tage ab Rechnungsdatum."
          />
        </div>
        <div className="notice notice-info mt-16">
          <Icon name="Info" size={18} />
          <div>
            Die Ausstellungsfrist beträgt im Grundfall sechs Monate ab Ausführung
            der Leistung (§ 14 Abs. 2 UStG). Für bestimmte Beförderungsleistungen
            und Reverse-Charge-Fälle können Sonderregeln gelten.
          </div>
        </div>
        {!valid ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>Bitte Leistungsdatum, Rechnungsdatum und ein gültiges Zahlungsziel angeben.</div>
          </div>
        ) : null}
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Späteste Rechnungsstellung</div>
        <div className="big-number" style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}>
          {valid ? dateToGerman(deadline) : "–"}
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Leistungsdatum</span>
            <strong>{dateToGerman(serviceDate)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Rechnungsdatum</span>
            <strong>{dateToGerman(invoiceDate)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Fälligkeit (Rechnung + {valid ? Math.round(term) : "–"} Tage)</span>
            <strong>{valid ? dateToGerman(dueDate) : "–"}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Ausstellungsfrist</span>
            <strong style={{ color: issuedInTime ? "var(--green-dark)" : "var(--red)" }}>
              {!valid ? "–" : issuedInTime ? "eingehalten" : `${lateDays} Tage überschritten`}
            </strong>
          </div>
        </div>
        {valid && issuedInTime ? (
          <div className="notice notice-success mt-16">
            <Icon name="CheckCircle2" size={18} />
            <div>
              Die Rechnung wurde {daysToDeadline} Tage vor Ablauf der
              Sechs-Monats-Frist ausgestellt. Die Fälligkeit liegt am{" "}
              {dateToGerman(dueDate)}.
            </div>
          </div>
        ) : null}
        {valid && !issuedInTime ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>
              Das Rechnungsdatum liegt {lateDays} Tage nach Ablauf der
              Sechs-Monats-Frist. Lassen Sie den Einzelfall steuerlich prüfen.
            </div>
          </div>
        ) : null}
        <p className="fine-print mt-16">
          Die Frist ist keine Zahlungsfrist. Für den Verzug gelten § 286 BGB und
          die vereinbarten Zahlungsbedingungen.
        </p>
      </div>
    </div>
  );
}
