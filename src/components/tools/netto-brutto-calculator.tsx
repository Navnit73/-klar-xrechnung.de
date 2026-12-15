"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { parseNumberInput, roundMoney, formatEUR } from "@/lib/invoice/money";

interface Row {
  id: number;
  net: string;
  rate: number;
}

let nextId = 3;

export function NettoBruttoCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, net: "1.000,00", rate: 19 },
    { id: 2, net: "100,00", rate: 7 },
  ]);

  const parsed = rows.map((row) => {
    const raw = parseNumberInput(row.net);
    const net = Number.isFinite(raw) && raw >= 0 ? roundMoney(raw) : 0;
    const tax = roundMoney((net * row.rate) / 100);
    return { ...row, net, tax, gross: roundMoney(net + tax) };
  });
  const netTotal = roundMoney(parsed.reduce((sum, row) => sum + row.net, 0));
  const taxTotal = roundMoney(parsed.reduce((sum, row) => sum + row.tax, 0));
  const grossTotal = roundMoney(netTotal + taxTotal);
  const hasInvalid = rows.some((row) => !Number.isFinite(parseNumberInput(row.net)) || parseNumberInput(row.net) < 0);

  function updateRow(id: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function addRow() {
    setRows((current) => [...current, { id: nextId++, net: "", rate: 19 }]);
  }

  function removeRow(id: number) {
    setRows((current) => (current.length <= 1 ? current : current.filter((row) => row.id !== id)));
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Positionen</h2>
        <div>
          {rows.map((row, index) => (
            <div className="calc-line-row" key={row.id}>
              <input
                className="input"
                inputMode="decimal"
                value={row.net}
                onChange={(event) => updateRow(row.id, { net: event.target.value })}
                placeholder="Nettobetrag, z. B. 1.000,00"
                aria-label={`Position ${index + 1}: Nettobetrag`}
              />
              <select
                className="select"
                value={String(row.rate)}
                onChange={(event) => updateRow(row.id, { rate: Number(event.target.value) })}
                aria-label={`Position ${index + 1}: Steuersatz`}
              >
                <option value="19">19 %</option>
                <option value="7">7 %</option>
                <option value="0">0 %</option>
              </select>
              <button
                type="button"
                className="icon-btn line-remove"
                onClick={() => removeRow(row.id)}
                disabled={rows.length <= 1}
                aria-label={`Position ${index + 1} entfernen`}
              >
                <Icon name="Trash2" size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="line-add-row">
          <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
            <Icon name="Plus" size={15} /> Position hinzufügen
          </button>
          <span className="line-total-note">Rundung je Position auf Cent.</span>
        </div>
        {hasInvalid ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>Bitte alle Nettobeträge als gültige Zahl größer oder gleich 0 eingeben.</div>
          </div>
        ) : null}
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Bruttobetrag der Rechnung</div>
        <div className="big-number">
          {formatEUR(grossTotal).replace(/\s?€/g, "")} <small>€</small>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Nettobetrag gesamt</span>
            <strong>{formatEUR(netTotal)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Umsatzsteuer gesamt</span>
            <strong>{formatEUR(taxTotal)}</strong>
          </div>
          <div className="breakdown-row total">
            <span>Bruttobetrag</span>
            <strong>{formatEUR(grossTotal)}</strong>
          </div>
        </div>
        <div className="formula">
          <strong>Hinweis:</strong> Die Steuer wird je Position und Steuersatz
          berechnet. Für eine Rechnung mit mehreren Positionen entspricht das der
          üblichen kaufmännischen Rundung.
        </div>
        <p className="fine-print mt-16">
          Der Rechner prüft keine Steuerpflichten. 0 % kann steuerfrei oder nicht
          steuerbar bedeuten – der Grund muss auf der Rechnung kenntlich sein.
        </p>
      </div>
    </div>
  );
}
