"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { formatEUR, parseNumberInput } from "@/lib/invoice/money";

const PRIOR_LIMIT = 25_000;
const CURRENT_LIMIT = 100_000;

function ProgressRow({
  label,
  value,
  limit,
}: {
  label: string;
  value: number;
  limit: number;
}) {
  const percent = Math.min(100, Math.max(0, (value / limit) * 100));
  const over = value > limit;
  const near = !over && value >= limit * 0.8;
  return (
    <div>
      <div className="progress-head">
        <span>{label}</span>
        <strong>
          {formatEUR(value)} / {formatEUR(limit)}
        </strong>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={value}
      >
        <div className={`progress-fill ${over ? "is-over" : near ? "is-warn" : ""}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function KleinunternehmerGrenzeCalculator() {
  const [prior, setPrior] = useState("18.000,00");
  const [current, setCurrent] = useState("42.000,00");

  const priorValue = parseNumberInput(prior);
  const currentValue = parseNumberInput(current);
  const valid =
    Number.isFinite(priorValue) &&
    priorValue >= 0 &&
    Number.isFinite(currentValue) &&
    currentValue >= 0;

  const priorOver = valid && priorValue > PRIOR_LIMIT;
  const currentOver = valid && currentValue > CURRENT_LIMIT;
  const applies = valid && !priorOver && !currentOver;
  const remainingCurrent = valid ? Math.max(0, CURRENT_LIMIT - currentValue) : 0;
  const remainingPrior = valid ? Math.max(0, PRIOR_LIMIT - priorValue) : 0;

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Gesamtumsatz nach § 19 UStG</h2>
        <div className="form-grid">
          <TextField
            label="Gesamtumsatz im Vorjahr"
            value={prior}
            onChange={setPrior}
            suffix="€"
            inputMode="decimal"
            hint="Entspricht dem Kalenderjahr vor dem Prüfungsjahr."
          />
          <TextField
            label="Gesamtumsatz im laufenden Jahr"
            value={current}
            onChange={setCurrent}
            suffix="€"
            inputMode="decimal"
            hint="Aktueller oder erwarteter Gesamtumsatz."
          />
        </div>
        <div className="progress-list">
          <ProgressRow label="Vorjahresgrenze (25.000 €)" value={Number.isFinite(priorValue) ? priorValue : 0} limit={PRIOR_LIMIT} />
          <ProgressRow label="Jahresgrenze (100.000 €)" value={Number.isFinite(currentValue) ? currentValue : 0} limit={CURRENT_LIMIT} />
        </div>
        {!valid ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>Bitte beide Umsätze als gültige Zahlen größer oder gleich 0 eingeben.</div>
          </div>
        ) : null}
        <div className="notice notice-info mt-16">
          <Icon name="Info" size={18} />
          <div>
            Die Kleinunternehmerregelung ist seit 2025 an 25.000 € im Vorjahr und
            100.000 € im laufenden Jahr geknüpft. Maßgeblich ist der Gesamtumsatz
            nach § 19 Abs. 2 UStG, nicht der Gewinn oder der bankmäßige Umsatz.
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Status</div>
        <div
          className={`result-highlight ${applies ? "" : priorOver || currentOver ? "fail" : "warn"}`}
          style={{ marginTop: 12 }}
        >
          <span className={`status ${applies ? "status-pass" : "status-fail"}`}>
            <Icon name={applies ? "CheckCircle2" : "XCircle"} size={14} />
            {applies ? "Kleinunternehmerregelung anwendbar" : "Grenze überschritten"}
          </span>
          <p>
            {!valid
              ? "Bitte Werte eingeben."
              : priorOver
                ? "Der Gesamtumsatz des Vorjahres liegt über 25.000 €. Die Kleinunternehmerregelung ist damit für das laufende Jahr nicht anwendbar."
                : currentOver
                  ? "Der Gesamtumsatz des laufenden Jahres liegt über 100.000 €. Die Kleinunternehmerregelung ist damit nicht mehr anwendbar."
                  : "Beide Grenzen sind eingehalten. Für die Anwendung bleiben die weiteren Voraussetzungen des § 19 UStG und die korrekte Ermittlung des Gesamtumsatzes zu prüfen."}
          </p>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Vorjahresumsatz</span>
            <strong>{formatEUR(valid ? priorValue : 0)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Spielraum Vorjahr</span>
            <strong>{formatEUR(remainingPrior)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Laufender Umsatz</span>
            <strong>{formatEUR(valid ? currentValue : 0)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Spielraum laufendes Jahr</span>
            <strong>{formatEUR(remainingCurrent)}</strong>
          </div>
        </div>
        <p className="fine-print mt-16">
          Orientierung, keine Steuerberatung. Bei Überschreitung sollten Sie
          kurzfristig steuerliche Beratung einholen. Stand der Grenzen: 2026.
        </p>
      </div>
    </div>
  );
}
