"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { SITE } from "@/lib/site";
import { copyToClipboard } from "@/lib/download";

interface Circle {
  next: number;
  last: string | null;
}

const STORAGE_KEY = "klar-rechnung-nummernkreise-v1";

function padded(value: number, digits: number): string {
  return String(value).padStart(digits, "0");
}

function circleKey(prefix: string, year: string, digits: string): string {
  return `${prefix}|${year}|${digits}`;
}

function formatNumber(prefix: string, year: string, digits: number, next: number): string {
  const parts = [prefix.trim(), year.trim(), padded(next, digits)].filter(Boolean);
  return parts.join("-");
}

export function RechnungsnummerGenerator() {
  const [prefix, setPrefix] = useState("RE");
  const [year, setYear] = useState(String(SITE.copyrightYear));
  const [digits, setDigits] = useState("4");
  const [circles, setCircles] = useState<Record<string, Circle>>({});
  const [copied, setCopied] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Record<string, Circle>;
          if (parsed && typeof parsed === "object") setCircles(parsed);
        }
      } catch {
        setStorageError(true);
      }
      setYear(String(new Date().getFullYear()));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const digitsValue = Number(digits);
  const digitsValid = Number.isInteger(digitsValue) && digitsValue >= 1 && digitsValue <= 8;
  const yearValid = /^\d{4}$/.test(year);
  const prefixValid = /^[A-Z0-9]{0,12}$/.test(prefix) && prefix.length > 0;
  const settingsValid = digitsValid && yearValid && prefixValid;
  const key = circleKey(prefix, year, digits);
  const current = circles[key] ?? { next: 1, last: null };
  const nextNumber = useMemo(
    () => (settingsValid ? formatNumber(prefix, year, digitsValue, current.next) : ""),
    [prefix, year, digitsValue, current.next, settingsValid],
  );

  function persist(nextCircles: Record<string, Circle>) {
    setCircles(nextCircles);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCircles));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  async function generate() {
    if (!settingsValid) return;
    const number = nextNumber;
    const nextCircles = {
      ...circles,
      [key]: { next: current.next + 1, last: number },
    };
    persist(nextCircles);
    const ok = await copyToClipboard(number);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  async function copyLast() {
    if (!current.last) return;
    const ok = await copyToClipboard(current.last);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Nummernkreis</h2>
        <div className="stack">
          <div className="form-grid">
            <label className="field">
              <span className="field-label">Präfix</span>
              <input
                className="input"
                value={prefix}
                onChange={(event) => setPrefix(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12))}
                placeholder="RE"
                maxLength={12}
              />
              <span className="field-hint">Nur Buchstaben und Ziffern, z. B. RE oder KU.</span>
            </label>
            <label className="field">
              <span className="field-label">Jahr</span>
              <input
                className="input"
                inputMode="numeric"
                value={year}
                onChange={(event) => setYear(event.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="2026"
                maxLength={4}
              />
            </label>
            <label className="field">
              <span className="field-label">Stellen der laufenden Nummer</span>
              <select
                className="select"
                value={digits}
                onChange={(event) => setDigits(event.target.value)}
              >
                {[3, 4, 5, 6].map((value) => (
                  <option key={value} value={String(value)}>
                    {value} Stellen
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!settingsValid ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>
                Bitte Präfix, ein vierstelliges Jahr und 1 bis 8 Stellen für die
                laufende Nummer angeben.
              </div>
            </div>
          ) : null}
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Die Nummern werden fortlaufend je Nummernkreis (Präfix, Jahr, Stellen)
              hochgezählt. Der Zählerstand wird nur lokal in diesem Browser
              gespeichert. Eine unternehmensweite, revisionssichere Vergabe gehört
              in Ihre Buchhaltungs- oder ERP-Software.
            </div>
          </div>
          {storageError ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>
                Der Zählerstand konnte nicht dauerhaft gespeichert werden (z. B.
                privater Modus). Die Nummern werden nur für diese Sitzung
                hochgezählt.
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Nächste verfügbare Nummer</div>
        <div
          className="big-number"
          style={{ fontSize: "clamp(1.85rem, 4.5vw, 2.7rem)", overflowWrap: "anywhere" }}
        >
          {nextNumber || "–"}
        </div>
        {current.last ? (
          <>
            <div className="calc-result-label mt-16">Zuletzt vergeben</div>
            <div className="summary-card" style={{ marginTop: 8, padding: "13px 15px" }}>
              <div className="row-between">
                <strong className="mono" style={{ overflowWrap: "anywhere" }}>
                  {current.last}
                </strong>
                <span className="badge badge-green">reserviert</span>
              </div>
            </div>
          </>
        ) : null}
        <div className="result-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void generate()}
            disabled={!settingsValid}
          >
            <Icon name="Plus" size={16} /> {copied ? "Erzeugt und kopiert" : "Nächste Nummer erzeugen"}
          </button>
          {current.last ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void copyLast()}
            >
              <Icon name="Copy" size={15} /> Zuletzt vergebene kopieren
            </button>
          ) : null}
        </div>
        <div className="formula">
          <strong>Aktuelles Muster:</strong>{" "}
          {settingsValid ? formatNumber(prefix, year, digitsValue, current.next) : "–"}
          . Wenn Sie Präfix, Jahr oder Stellen ändern, verwendet das Tool den
          gespeicherten Stand des jeweiligen Nummernkreises.
        </div>
        <p className="fine-print mt-16">
          Jede Rechnungsnummer muss eindeutig sein. Prüfen Sie vor der Nutzung, ob
          der gewählte Nummernkreis mit Ihrer bestehenden Buchhaltung kollidiert.
        </p>
      </div>
    </div>
  );
}
