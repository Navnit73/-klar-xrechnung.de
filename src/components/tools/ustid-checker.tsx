"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { validateVatIdFormat } from "@/lib/ustid";

interface ViesResult {
  valid: boolean;
  name: string | null;
  address: string | null;
  requestDate: string | null;
  userError: string | null;
}

function formatRequestDate(value: string | null): string {
  if (!value) return "–";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function UstIdChecker() {
  const [value, setValue] = useState("DE123456788");
  const [vies, setVies] = useState<ViesResult | null>(null);
  const [viesLoading, setViesLoading] = useState(false);
  const [viesError, setViesError] = useState<string | null>(null);

  const format = useMemo(() => validateVatIdFormat(value), [value]);
  const canCheckVies = format.formatOk && format.checksum !== "failed";

  function changeValue(next: string) {
    setValue(next);
    setVies(null);
    setViesError(null);
  }

  async function checkVies() {
    if (!canCheckVies) return;
    setViesLoading(true);
    setVies(null);
    setViesError(null);
    try {
      const response = await fetch("/api/ust-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vatId: format.normalized }),
        signal: AbortSignal.timeout(16_000),
      });
      const data = (await response.json()) as { vies?: ViesResult; error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Die VIES-Abfrage ist fehlgeschlagen.");
      }
      if (!data.vies) throw new Error("VIES hat keine verwertbare Antwort geliefert.");
      setVies(data.vies);
    } catch (caught) {
      setViesError(
        caught instanceof Error
          ? caught.message
          : "VIES ist derzeit nicht erreichbar. Bitte später erneut versuchen.",
      );
    } finally {
      setViesLoading(false);
    }
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Umsatzsteuer-Identifikationsnummer</h2>
        <div className="stack">
          <TextField
            label="USt-IdNr. mit Ländercode"
            value={value}
            onChange={changeValue}
            placeholder="DE123456788"
            hint="Die Nummer wird zuerst lokal auf Format und – bei DE – auf die Prüfziffer geprüft."
          />
          <div className="pill-row">
            <span className="pill">
              <Icon name="Globe2" size={14} />
              {format.countryName ?? "Ländercode fehlt"}
            </span>
            {format.normalized ? <span className="pill mono">{format.normalized}</span> : null}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void checkVies()}
            disabled={!canCheckVies || viesLoading}
            aria-busy={viesLoading}
          >
            <Icon name="ShieldCheck" size={16} />
            {viesLoading ? "VIES wird abgefragt …" : "Jetzt bei VIES prüfen"}
          </button>
          {!canCheckVies && value ? (
            <p className="field-hint">
              Die VIES-Abfrage ist verfügbar, sobald Format und Prüfziffer stimmen.
            </p>
          ) : null}
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Die Formatprüfung läuft lokal im Browser. Für die optionale VIES-Abfrage
              wird die USt-IdNr. an unseren Server und von dort an VIES übermittelt. Die
              Nummer wird nicht dauerhaft gespeichert.
            </div>
          </div>
          <p className="fine-print">
            Ein Beispiel: <button type="button" className="form-discard" onClick={() => changeValue("DE123456788")}>DE123456788</button>. Die Nummer hat eine korrekte Prüfziffer, ist aber nicht automatisch steuerlich registriert.
          </p>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Formatprüfung</div>
        <div className={`result-highlight ${format.formatOk && format.checksum !== "failed" ? "" : "fail"}`} style={{ marginTop: 12 }}>
          <span className={`status ${format.formatOk && format.checksum !== "failed" ? "status-pass" : "status-fail"}`}>
            <Icon name={format.formatOk && format.checksum !== "failed" ? "CheckCircle2" : "XCircle"} size={14} />
            {!value
              ? "Keine Eingabe"
              : format.formatOk && format.checksum !== "failed"
                ? "Format plausibel"
                : "Format oder Prüfziffer fehlerhaft"}
          </span>
          <p>{value ? format.message : "Bitte eine USt-IdNr. eingeben."}</p>
        </div>

        {format.country === "DE" && value ? (
          <div className="breakdown">
            <div className="breakdown-row">
              <span>Ländercode</span>
              <strong>{format.country}</strong>
            </div>
            <div className="breakdown-row">
              <span>Prüfziffer (ISO 7064, MOD 11,10)</span>
              <strong>{format.checksum === "ok" ? "korrekt" : format.checksum === "failed" ? "falsch" : "–"}</strong>
            </div>
          </div>
        ) : null}

        <div className="breakdown">
          <div className="breakdown-row">
            <span>VIES-Abfrage</span>
            <strong>
              {viesLoading
                ? "läuft …"
                : vies
                  ? vies.valid
                    ? "Registrierung bestätigt"
                    : "nicht bestätigt"
                  : viesError
                    ? "nicht verfügbar"
                    : "nicht durchgeführt"}
            </strong>
          </div>
        </div>

        {vies ? (
          <div className={`result-highlight ${vies.valid ? "" : "fail"}`} style={{ marginTop: 12 }}>
            <span className={`status ${vies.valid ? "status-pass" : "status-fail"}`}>
              <Icon name={vies.valid ? "CheckCircle2" : "XCircle"} size={14} />
              {vies.valid ? "VIES: gültig" : "VIES: ungültig"}
            </span>
            <p>
              {vies.valid
                ? "Die Nummer ist bei VIES aktuell als gültig geführt. Name und Anschrift werden für deutsche Nummern häufig nicht angezeigt."
                : "VIES bestätigt die Nummer derzeit nicht. Prüfen Sie Schreibweise und Länderkennung."}
            </p>
            {vies.name ? <p><strong>Name:</strong> {vies.name}</p> : null}
            {vies.address ? <p style={{ whiteSpace: "pre-line" }}><strong>Anschrift:</strong> {vies.address}</p> : null}
            <p className="fine-print">
              Abfragezeitpunkt: {formatRequestDate(vies.requestDate)}
              {vies.userError ? ` · Status: ${vies.userError}` : ""}
            </p>
          </div>
        ) : null}

        {viesError ? (
          <div className="notice notice-warning mt-16">
            <Icon name="TriangleAlert" size={18} />
            <div>{viesError}</div>
          </div>
        ) : null}

        <p className="fine-print mt-16">
          VIES ist die offizielle EU-Datenbank für Umsatzsteuer-Identifikationsnummern.
          Für eine qualifizierte Bestätigung mit Name und Anschrift ist das
          Bundeszentralamt für Steuern zuständig. Die Abfrage ersetzt keine
          steuerliche Prüfung des Einzelfalls.
        </p>
      </div>
    </div>
  );
}
