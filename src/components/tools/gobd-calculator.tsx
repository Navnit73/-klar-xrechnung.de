"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { dateToGerman, retentionDeletionDate } from "@/lib/invoice/dates";

const DOCUMENT_TYPES = [
  {
    id: "buchungsbeleg",
    label: "Buchungsbeleg / Rechnung",
    years: 8,
    hint: "Seit 2025 grundsätzlich 8 Jahre für Buchungsbelege.",
  },
  {
    id: "buecher",
    label: "Bücher, Inventar, Jahresabschluss",
    years: 10,
    hint: "Bücher, Inventare, Jahresabschlüsse und Lageberichte: 10 Jahre.",
  },
  {
    id: "handelsbrief",
    label: "Handelsbrief",
    years: 6,
    hint: "Geschäftsbriefe und Handelsbriefe: 6 Jahre.",
  },
] as const;

export function GobdCalculator() {
  const [typeId, setTypeId] = useState<(typeof DOCUMENT_TYPES)[number]["id"]>("buchungsbeleg");
  const [year, setYear] = useState("2026");

  const type = DOCUMENT_TYPES.find((entry) => entry.id === typeId) ?? DOCUMENT_TYPES[0];
  const yearValue = Number(year);
  const validYear = /^\d{4}$/.test(year) && yearValue >= 1990 && yearValue <= 2200;
  const endYear = yearValue + type.years;
  const deletionDate = validYear ? retentionDeletionDate(yearValue, type.years) : "";
  const endDate = validYear ? `${endYear}-12-31` : "";

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Unterlage und Jahr</h2>
        <div className="stack">
          <div>
            <span className="field-label">Art der Unterlage</span>
            <div className="stack-sm mt-8">
              {DOCUMENT_TYPES.map((entry) => (
                <label className="choice-card" key={entry.id}>
                  <input
                    type="radio"
                    name="gobd-type"
                    value={entry.id}
                    checked={typeId === entry.id}
                    onChange={() => setTypeId(entry.id)}
                  />
                  <span>
                    <span className="choice-title">{entry.label}</span>
                    <span className="choice-desc">
                      {entry.years} Jahre · {entry.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <TextField
            label="Kalenderjahr der Entstehung / Buchung"
            value={year}
            onChange={setYear}
            inputMode="numeric"
            hint="Die Frist beginnt mit dem Schluss des Kalenderjahres."
          />
          {!validYear ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>Bitte ein vierstelliges Jahr zwischen 1990 und 2200 eingeben.</div>
            </div>
          ) : null}
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Die GoBD regeln die ordnungsgemäße Führung und Aufbewahrung, nicht die
              Fristen selbst. Diese ergeben sich aus § 147 AO, § 257 HGB und § 14b
              UStG.
            </div>
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Frühestens löschen ab</div>
        <div className="big-number" style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}>
          {validYear ? dateToGerman(deletionDate) : "–"}
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Unterlagenart</span>
            <strong>{type.label}</strong>
          </div>
          <div className="breakdown-row">
            <span>Aufbewahrungsfrist</span>
            <strong>{type.years} Jahre</strong>
          </div>
          <div className="breakdown-row">
            <span>Beginn der Frist</span>
            <strong>31.12.{validYear ? yearValue : "–"}</strong>
          </div>
          <div className="breakdown-row">
            <span>Aufbewahrung bis</span>
            <strong>{validYear ? dateToGerman(endDate) : "–"}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Frühestens löschen ab</span>
            <strong>{validYear ? dateToGerman(deletionDate) : "–"}</strong>
          </div>
        </div>
        {typeId === "buchungsbeleg" && validYear && yearValue < 2025 ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>
              Für Altunterlagen vor 2025 gilt die verkürzte Acht-Jahres-Frist, wenn
              die Aufbewahrungsfrist am 31.12.2024 noch nicht abgelaufen war. Prüfen
              Sie den Einzelfall und dokumentieren Sie die Löschung.
            </div>
          </div>
        ) : null}
        <p className="fine-print mt-16">
          Die Aufbewahrung elektronischer Rechnungen muss im strukturierten
          Originalformat erfolgen. Ein PDF-Ausdruck ersetzt die XML nicht. Keine
          Steuer- oder Rechtsberatung.
        </p>
      </div>
    </div>
  );
}
