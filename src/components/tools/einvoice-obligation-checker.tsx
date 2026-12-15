"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { dateToGerman, isoYear, isValidISODate } from "@/lib/invoice/dates";
import { parseNumberInput } from "@/lib/invoice/money";

type Role = "issuer" | "recipient";
type RecipientType = "b2b" | "b2c" | "b2g";

interface Obligation {
  status: "must" | "transition" | "none" | "xrechnung" | "future";
  title: string;
  summary: string;
  details: string[];
  actions: string[];
}

const THRESHOLD = 800_000;

function evaluate(
  role: Role,
  recipientType: RecipientType,
  year: number,
  turnover: number | null,
): Obligation {
  if (recipientType === "b2c") {
    return {
      status: "none",
      title: "Keine E-Rechnungspflicht",
      summary:
        "Rechnungen an Privatpersonen (B2C) sind von der E-Rechnungspflicht im B2B-Bereich nicht erfasst. Sie können weiterhin klassische Rechnungen ausstellen.",
      details: [
        "Die B2B-Empfangspflicht seit 2025 gilt nicht für B2C-Rechnungen.",
        "Freiwillig können Sie auch an Privatkunden elektronisch abrechnen, sofern der Empfänger einverstanden ist.",
      ],
      actions: ["Keine Umstellung nur wegen der E-Rechnungspflicht erforderlich."],
    };
  }

  if (recipientType === "b2g") {
    return {
      status: "xrechnung",
      title: "XRechnung für öffentliche Auftraggeber",
      summary:
        role === "issuer"
          ? "Rechnungen an öffentliche Auftraggeber werden in Deutschland in der Regel als XRechnung erstellt und über den vorgegebenen Kanal übermittelt. Ein PDF allein reicht nicht."
          : "Öffentliche Auftraggeber müssen strukturierte E-Rechnungen annehmen. Der maßgebliche deutsche Standard ist die XRechnung.",
      details: [
        "Die XRechnung baut auf EN 16931 auf und verlangt zusätzliche deutsche Pflichtfelder.",
        "Bei B2G ist häufig eine Leitweg-ID als Buyer Reference erforderlich.",
        "Die konkreten Portal- und Formatvorgaben unterscheiden sich je nach Auftraggeber.",
      ],
      actions:
        role === "issuer"
          ? ["Leitweg-ID beim Auftraggeber erfragen.", "XRechnung erzeugen und vor dem Versand prüfen."]
          : ["Eingang für XRechnung und ZUGFeRD einrichten.", "PDF-Rechnungen nicht als E-Rechnung behandeln."],
    };
  }

  if (role === "recipient") {
    if (year < 2025) {
      return {
        status: "future",
        title: "Empfangspflicht noch nicht erreicht",
        summary:
          "Die Pflicht, E-Rechnungen im B2B-Bereich empfangen zu können, gilt seit 1. Januar 2025.",
        details: [
          "Für Rechnungen aus 2025 und später müssen Unternehmen den Empfang strukturierter E-Rechnungen ermöglichen.",
          "Ein PDF-Postfach allein genügt nicht, weil die strukturierte XML verarbeitet werden muss.",
        ],
        actions: ["Prüfen Sie, ob Ihr Rechnungsempfang für XRechnung und ZUGFeRD vorbereitet ist."],
      };
    }
    return {
      status: "must",
      title: "E-Rechnungen empfangen können",
      summary:
        "Unternehmen müssen seit 1. Januar 2025 E-Rechnungen im B2B-Bereich empfangen können. Das betrifft die Rechnungen Ihrer Lieferanten, nicht Ihre eigene Ausstellungspflicht.",
      details: [
        "Zum Empfang gehören mindestens XRechnung (XML) und ZUGFeRD/Factur-X (PDF mit XML).",
        "Der Rechnungsempfang muss die strukturierten Daten auswerten können; ein normaler PDF-Eingang reicht nicht.",
        "Die Ausstellungspflicht ist davon unabhängig und wird stufenweise eingeführt.",
      ],
      actions: ["E-Mail-Postfach, DMS oder Buchhaltungssoftware für E-Rechnungseingang prüfen.", "Lieferanten über das bevorzugte Format informieren."],
    };
  }

  if (year < 2025) {
    return {
      status: "none",
      title: "Keine Ausstellungspflicht nach aktueller Regelung",
      summary:
        "Für Rechnungen, die vor dem 1. Januar 2025 ausgestellt wurden, galt die neue E-Rechnungspflicht noch nicht.",
      details: [
        "Die neuen Regeln gelten für Rechnungen nach dem 31. Dezember 2024.",
        "Empfangen müssen Unternehmen E-Rechnungen seit 2025.",
      ],
      actions: ["Für neue Rechnungen die ab 2025 geltenden Regeln beachten."],
    };
  }

  if (year <= 2026) {
    return {
      status: "transition",
      title: "Übergangsfrist: Papier oder PDF möglich",
      summary:
        "Für Rechnungen aus 2025 und 2026 dürfen Unternehmen noch Papier oder PDF verwenden. Die Empfangspflicht für E-Rechnungen gilt aber bereits seit 2025.",
      details: [
        "Die Übergangsfrist gilt unabhängig von der Höhe des Umsatzes.",
        "Ihre Kunden müssen E-Rechnungen annehmen können – Sie können 2025/2026 aber noch Ausnahmen nutzen.",
        "Ab 2027 werden die Pflichten für Unternehmen mit mehr als 800.000 € Vorjahresumsatz verbindlich.",
      ],
      actions: ["Format und Prozesse jetzt vorbereiten.", "E-Rechnungseingang im Unternehmen sicherstellen."],
    };
  }

  if (year === 2027) {
    if (turnover != null && turnover > THRESHOLD) {
      return {
        status: "must",
        title: "E-Rechnungspflicht ab 2027",
        summary:
          "Ihr Gesamtumsatz im Vorjahr liegt über 800.000 €. Damit müssen Sie Rechnungen im inländischen B2B-Bereich ab 2027 als E-Rechnung ausstellen.",
        details: [
          "Maßgeblich ist der Gesamtumsatz im Vorjahr, nicht der Umsatz des Empfängers.",
          "Die Übergangsfrist für kleinere Unternehmen gilt für Sie nicht.",
          "Ein PDF ohne eingebettete XML ist keine E-Rechnung.",
        ],
        actions: ["Format festlegen (z. B. ZUGFeRD für den PDF-Versand oder XRechnung für B2G).", "Software und Rechnungsprozesse anpassen.", "Personal und Kunden informieren."],
      };
    }
    return {
      status: "transition",
      title: "Übergangsfrist bis Ende 2027",
      summary:
        "Ihr Gesamtumsatz im Vorjahr liegt bei höchstens 800.000 €. Für Rechnungen aus 2027 dürfen Sie die Übergangsfrist noch nutzen; ab 2028 gilt die E-Rechnungspflicht dann auch für Sie.",
      details: [
        "Die Umsatzgrenze beträgt 800.000 € Gesamtumsatz im Vorjahr.",
        "Auch wenn Sie 2027 noch PDF verwenden dürfen, müssen Sie E-Rechnungen empfangen können.",
        "Ab 1. Januar 2028 sollen alle inländischen B2B-Unternehmen E-Rechnungen ausstellen.",
      ],
      actions: ["2027 als Vorbereitungsjahr nutzen.", "Format, Postfach und Archivierung einrichten."],
    };
  }

  return {
    status: "must",
    title: "E-Rechnungspflicht ab 2028",
    summary:
      "Ab 2028 müssen alle Unternehmen im inländischen B2B-Bereich E-Rechnungen ausstellen. Die Umsatzgrenze spielt dann keine Rolle mehr.",
    details: [
      "Die allgemeine E-Rechnungspflicht soll zum 1. Januar 2028 greifen.",
      "Rechnungen an Privatpersonen (B2C) bleiben außerhalb der Pflicht.",
      "Für öffentliche Auftraggeber gilt weiterhin die XRechnung nach deren Vorgaben.",
    ],
    actions: ["Format wählen und Rechnungsprozess umstellen.", "E-Rechnungseingang und Archivierung sicherstellen."],
  };
}

export function EinvoiceObligationChecker() {
  const [role, setRole] = useState<Role>("issuer");
  const [recipientType, setRecipientType] = useState<RecipientType>("b2b");
  const [invoiceDate, setInvoiceDate] = useState("2027-01-15");
  const [turnover, setTurnover] = useState("720.000,00");

  const dateOk = isValidISODate(invoiceDate);
  const year = dateOk ? isoYear(invoiceDate) : 0;
  const turnoverValue = parseNumberInput(turnover);
  const turnoverNeeded = role === "issuer" && recipientType === "b2b" && year === 2027;
  const turnoverOk = !turnoverNeeded || (Number.isFinite(turnoverValue) && turnoverValue >= 0);
  const outcome = dateOk && turnoverOk
    ? evaluate(role, recipientType, year, Number.isFinite(turnoverValue) ? turnoverValue : null)
    : null;
  const badgeClass =
    outcome?.status === "must"
      ? "status-fail"
      : outcome?.status === "xrechnung"
        ? "status-pass"
        : outcome?.status === "transition"
          ? "status-warn"
          : outcome?.status === "future"
            ? "status-info"
            : "status-pass";
  const statusText =
    outcome?.status === "must"
      ? "Pflicht"
      : outcome?.status === "xrechnung"
        ? "XRechnung"
        : outcome?.status === "transition"
          ? "Übergangsfrist"
          : outcome?.status === "future"
            ? "Zukünftig"
            : "Keine Pflicht";

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Ihre Situation</h2>
        <div className="stack">
          <div>
            <span className="field-label">Meine Rolle</span>
            <div className="segmented mt-8" role="group" aria-label="Rolle auswählen">
              <button
                type="button"
                className={role === "issuer" ? "active" : ""}
                aria-pressed={role === "issuer"}
                onClick={() => setRole("issuer")}
              >
                Ich stelle die Rechnung aus
              </button>
              <button
                type="button"
                className={role === "recipient" ? "active" : ""}
                aria-pressed={role === "recipient"}
                onClick={() => setRole("recipient")}
              >
                Ich empfange die Rechnung
              </button>
            </div>
          </div>
          <label className="field">
            <span className="field-label">Rechnungsempfänger</span>
            <select
              className="select"
              value={recipientType}
              onChange={(event) => setRecipientType(event.target.value as RecipientType)}
            >
              <option value="b2b">Unternehmen (B2B)</option>
              <option value="b2c">Privatperson (B2C)</option>
              <option value="b2g">Öffentliche Stelle (B2G)</option>
            </select>
          </label>
          <TextField
            label="Rechnungsdatum"
            value={invoiceDate}
            onChange={setInvoiceDate}
            type="date"
            hint="Maßgeblich für die Frage, welche Frist gilt."
          />
          <TextField
            label={`Gesamtumsatz ${dateOk ? year - 1 : "im Vorjahr"}`}
            value={turnover}
            onChange={setTurnover}
            suffix="€"
            inputMode="decimal"
            hint={
              turnoverNeeded
                ? "Erforderlich für die 800.000-€-Grenze bei Rechnungen aus 2027."
                : "Wird nur benötigt, wenn Sie 2027 als Rechnungssteller im B2B tätig sind."
            }
          />
          {!dateOk ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>Bitte ein gültiges Rechnungsdatum auswählen.</div>
            </div>
          ) : null}
          {!turnoverOk ? (
            <div className="notice notice-warning">
              <Icon name="TriangleAlert" size={18} />
              <div>Bitte den Gesamtumsatz des Vorjahres als gültige Zahl eingeben.</div>
            </div>
          ) : null}
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Die Prüfung unterstellt einen inländischen Umsatz zwischen
              Unternehmen. Für grenzüberschreitende Rechnungen und öffentliche
              Auftraggeber gelten eigene Regeln. Stand: Dezember 2026.
            </div>
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Ergebnis für Rechnungen vom {dateOk ? dateToGerman(invoiceDate) : "–"}</div>
        {outcome ? (
          <>
            <div className={`result-highlight ${outcome.status === "must" ? "fail" : outcome.status === "transition" ? "warn" : ""}`} style={{ marginTop: 12 }}>
              <span className={`status ${badgeClass}`}>
                <Icon
                  name={
                    outcome.status === "must"
                      ? "CircleAlert"
                      : outcome.status === "xrechnung"
                        ? "CheckCircle2"
                        : outcome.status === "transition"
                          ? "Clock3"
                          : "Info"
                  }
                  size={14}
                />
                {statusText}
              </span>
              <h2>{outcome.title}</h2>
              <p>{outcome.summary}</p>
            </div>
            <div className="advice-list">
              {outcome.details.map((detail) => (
                <div key={detail} className="row" style={{ alignItems: "flex-start" }}>
                  <Icon name="Info" size={14} />
                  <span>{detail}</span>
                </div>
              ))}
            </div>
            <h3 style={{ fontSize: "0.92rem", marginTop: 20 }}>Nächste Schritte</h3>
            <ul className="advice-list">
              {outcome.actions.map((action) => (
                <li key={action}>
                  <Icon name="Check" size={14} />
                  {action}
                </li>
              ))}
            </ul>
            {role === "issuer" && recipientType === "b2b" && year === 2027 && outcome.status === "must" ? (
              <div className="notice notice-warning mt-16">
                <Icon name="TriangleAlert" size={18} />
                <div>
                  Ihr Vorjahresumsatz von {turnoverValue.toLocaleString("de-DE")} € liegt über der
                  800.000-€-Grenze. Prüfen Sie vor dem Jahreswechsel, ob Ihre
                  Rechnungssoftware E-Rechnungen erzeugen kann.
                </div>
              </div>
            ) : null}
            <p className="fine-print mt-16">
              Orientierung nach derzeitiger Rechtslage, keine Rechtsberatung.
              Prüfen Sie die aktuelle Fassung von § 14 UStG und § 27 Abs. 38 UStG
              sowie die FAQ des Bundesfinanzministeriums.
            </p>
          </>
        ) : (
          <div className="empty-state mt-16">Bitte die Eingaben vervollständigen.</div>
        )}
      </div>
    </div>
  );
}
