"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import { downloadText, safeFileName } from "@/lib/download";
import { formatEUR, parseNumberInput, roundMoney } from "@/lib/invoice/money";
import { validateVatIdFormat } from "@/lib/ustid";

interface Check {
  code: string;
  label: string;
  status: "pass" | "fail" | "warn";
  message: string;
}

function CheckList({ checks }: { checks: Check[] }) {
  return (
    <div className="check-list">
      {checks.map((check) => (
        <div className={`check-item ${check.status}`} key={check.code}>
          <Icon
            name={check.status === "pass" ? "CheckCircle2" : check.status === "fail" ? "XCircle" : "TriangleAlert"}
            size={17}
            className="check-icon"
          />
          <div className="check-body">
            <div className="check-top">
              <span className="check-label">{check.label}</span>
              <span className="check-code">{check.code}</span>
            </div>
            <div className="check-msg">{check.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function InvoiceChecker() {
  const [sellerAddress, setSellerAddress] = useState(true);
  const [buyerAddress, setBuyerAddress] = useState(true);
  const [description, setDescription] = useState(true);
  const [sequentialNumber, setSequentialNumber] = useState(true);
  const [invoiceNumber, setInvoiceNumber] = useState("RE-2026-0147");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-01");
  const [serviceDate, setServiceDate] = useState("2026-11-28");
  const [taxId, setTaxId] = useState("DE123456788");
  const [net, setNet] = useState("1.000,00");
  const [rate, setRate] = useState("19");
  const [gross, setGross] = useState("1.190,00");
  const [isKlein, setIsKlein] = useState(false);
  const [isReverse, setIsReverse] = useState(false);
  const [kleinNote, setKleinNote] = useState(false);
  const [reverseNote, setReverseNote] = useState(false);
  const [buyerVatId, setBuyerVatId] = useState("");

  const netValue = parseNumberInput(net);
  const grossValue = parseNumberInput(gross);
  const rateValue = isKlein || isReverse ? 0 : parseNumberInput(rate);
  const taxValue = Number.isFinite(netValue) && Number.isFinite(rateValue) ? roundMoney((netValue * rateValue) / 100) : 0;
  const expectedGross = Number.isFinite(netValue) ? roundMoney(netValue + taxValue) : 0;
  const taxIdFormat = validateVatIdFormat(taxId);

  const checks = useMemo<Check[]>(() => {
    const list: Check[] = [
      {
        code: "BT-27/35",
        label: "Anschrift des Rechnungsstellers",
        status: sellerAddress ? "pass" : "fail",
        message: sellerAddress
          ? "Name und Anschrift des Rechnungsstellers sind auf der Rechnung enthalten."
          : "Name und Anschrift des Rechnungsstellers fehlen. Beides gehört nach § 14 Abs. 4 Nr. 1 UStG auf die Rechnung.",
      },
      {
        code: "BT-44/50",
        label: "Anschrift des Rechnungsempfängers",
        status: buyerAddress ? "pass" : "fail",
        message: buyerAddress
          ? "Name und Anschrift des Rechnungsempfängers sind enthalten."
          : "Name und Anschrift des Rechnungsempfängers fehlen.",
      },
      {
        code: "BT-31/32",
        label: "Steuerkennung des Rechnungsstellers",
        status: !taxId.trim() ? "fail" : taxId.startsWith("DE") && (!taxIdFormat.formatOk || taxIdFormat.checksum === "failed") ? "warn" : "pass",
        message: !taxId.trim()
          ? "USt-IdNr. oder Steuernummer des Rechnungsstellers fehlt."
          : taxId.startsWith("DE") && (!taxIdFormat.formatOk || taxIdFormat.checksum === "failed")
            ? "Die deutsche USt-IdNr. wirkt formal nicht plausibel. Prüfen Sie Schreibweise und Prüfziffer."
            : "Steuerkennung ist vorhanden. Die steuerliche Gültigkeit wird nicht geprüft.",
      },
      {
        code: "BT-1",
        label: "Rechnungsnummer",
        status: invoiceNumber.trim() ? (sequentialNumber ? "pass" : "warn") : "fail",
        message: !invoiceNumber.trim()
          ? "Die Rechnungsnummer fehlt."
          : sequentialNumber
            ? "Rechnungsnummer vorhanden; die fortlaufende und einmalige Vergabe wurde bestätigt."
            : "Bitte bestätigen, dass die Rechnungsnummer einmalig und fortlaufend vergeben ist.",
      },
      {
        code: "BT-2",
        label: "Rechnungsdatum",
        status: invoiceDate ? "pass" : "fail",
        message: invoiceDate ? `Rechnungsdatum eingetragen (${formatGermanDate(invoiceDate)}).` : "Das Rechnungsdatum fehlt.",
      },
      {
        code: "BT-72",
        label: "Leistungszeitpunkt",
        status: serviceDate ? "pass" : "fail",
        message: serviceDate
          ? `Leistungszeitpunkt eingetragen (${formatGermanDate(serviceDate)}).`
          : "Tag oder Zeitraum der Leistung fehlt. Dies ist nach § 14 Abs. 4 Nr. 6 UStG grundsätzlich Pflicht.",
      },
      {
        code: "BT-154",
        label: "Art und Menge der Leistung",
        status: description ? "pass" : "fail",
        message: description
          ? "Leistungsbeschreibung und Menge wurden bestätigt."
          : "Menge und Art der Leistung müssen auf der Rechnung beschrieben sein.",
      },
    ];

    const valuesOk =
      Number.isFinite(netValue) &&
      netValue >= 0 &&
      Number.isFinite(rateValue) &&
      rateValue >= 0 &&
      Number.isFinite(grossValue) &&
      grossValue >= 0;
    if (!valuesOk) {
      list.push({
        code: "BR-CO-15",
        label: "Rechenweg",
        status: "fail",
        message: "Netto, Steuersatz oder Brutto sind keine gültigen Beträge.",
      });
    } else {
      list.push({
        code: "BR-CO-15",
        label: "Rechenweg",
        status: Math.abs(expectedGross - grossValue) <= 0.01 ? "pass" : "fail",
        message:
          Math.abs(expectedGross - grossValue) <= 0.01
            ? `Netto ${formatEUR(netValue)} + Steuer (${rateValue.toLocaleString("de-DE")} %) ${formatEUR(taxValue)} = Brutto ${formatEUR(expectedGross)}.`
            : `Netto ${formatEUR(netValue)} und ${rateValue.toLocaleString("de-DE")} % ergeben ${formatEUR(expectedGross)}, nicht ${formatEUR(grossValue)}.`,
      });
    }

    if (isKlein && isReverse) {
      list.push({
        code: "FLAG",
        label: "Steuerlicher Sonderfall",
        status: "fail",
        message: "Kleinunternehmerregelung und Reverse Charge können nicht gleichzeitig für dieselbe Rechnung gelten.",
      });
    }
    if (isKlein) {
      list.push({
        code: "§19-Hinweis",
        label: "Hinweis Kleinunternehmer",
        status: kleinNote ? "pass" : "fail",
        message: kleinNote
          ? "Der Hinweis auf die Kleinunternehmerregelung ist auf der Rechnung enthalten. Es wird keine Umsatzsteuer ausgewiesen."
          : "Die Rechnung muss den Hinweis enthalten, dass wegen der Kleinunternehmerregelung keine Umsatzsteuer berechnet wird.",
      });
    }
    if (isReverse) {
      list.push({
        code: "§13b-Hinweis",
        label: "Hinweis Reverse Charge",
        status: reverseNote ? "pass" : "fail",
        message: reverseNote
          ? "Der Hinweis auf die Steuerschuldnerschaft des Leistungsempfängers ist auf der Rechnung enthalten."
          : "Die Rechnung muss den Hinweis auf die Steuerschuldnerschaft des Leistungsempfängers enthalten. Keine deutsche Umsatzsteuer ausweisen.",
      });
      list.push({
        code: "BT-48",
        label: "USt-IdNr. des Leistungsempfängers",
        status: !buyerVatId.trim() ? "fail" : validateVatIdFormat(buyerVatId).formatOk ? "pass" : "warn",
        message: !buyerVatId.trim()
          ? "Für Reverse Charge sollte die USt-IdNr. des Leistungsempfängers auf der Rechnung stehen."
          : validateVatIdFormat(buyerVatId).formatOk
            ? "USt-IdNr. des Leistungsempfängers ist formal plausibel."
            : "Die USt-IdNr. des Leistungsempfängers wirkt formal nicht plausibel.",
      });
    }

    return list;
  }, [buyerAddress, buyerVatId, description, grossValue, invoiceDate, invoiceNumber, isKlein, isReverse, kleinNote, netValue, rateValue, reverseNote, sellerAddress, sequentialNumber, serviceDate, taxId, taxIdFormat, taxValue, expectedGross]);

  const failed = checks.filter((check) => check.status === "fail").length;
  const warnings = checks.filter((check) => check.status === "warn").length;
  const status = failed > 0 ? "failed" : warnings > 0 ? "warnings" : "passed";
  const statusLabel = status === "passed" ? "Bestanden" : status === "warnings" ? "Mit Hinweisen" : "Nicht bestanden";
  const statusClass = status === "passed" ? "status-pass" : status === "warnings" ? "status-warn" : "status-fail";

  function exportResult() {
    downloadText(
      JSON.stringify(
        { tool: "Rechnungsprüfer", status, checks, invoiceNumber, invoiceDate, serviceDate, net, rate, gross, taxId, isKlein, isReverse },
        null,
        2,
      ),
      `${safeFileName(invoiceNumber, "rechnung")}-pruefung.json`,
      "application/json;charset=utf-8",
    );
  }

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Pflichtangaben und Rechnung</h2>
        <div className="stack">
          <div className="form-grid">
            <TextField label="Rechnungsnummer" value={invoiceNumber} onChange={setInvoiceNumber} />
            <TextField label="Rechnungsdatum" value={invoiceDate} onChange={setInvoiceDate} type="date" />
            <TextField label="Leistungsdatum" value={serviceDate} onChange={setServiceDate} type="date" />
            <TextField label="USt-IdNr. oder Steuernummer" value={taxId} onChange={setTaxId} placeholder="DE123456788" />
            <TextField label="Nettobetrag" value={net} onChange={setNet} suffix="€" inputMode="decimal" />
            <label className="field">
              <span className="field-label">Steuersatz</span>
              <select className="select" value={rate} onChange={(event) => setRate(event.target.value)} disabled={isKlein || isReverse}>
                <option value="19">19 %</option>
                <option value="7">7 %</option>
                <option value="0">0 %</option>
              </select>
            </label>
            <TextField label="Bruttobetrag" value={gross} onChange={setGross} suffix="€" inputMode="decimal" />
          </div>

          <div className="stack-sm">
            <span className="field-label">Inhaltliche Pflichtangaben bestätigen</span>
            <label className="checkbox-row">
              <input type="checkbox" checked={sellerAddress} onChange={(event) => setSellerAddress(event.target.checked)} />
              <span>Name und Anschrift des Rechnungsstellers sind auf der Rechnung enthalten.</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={buyerAddress} onChange={(event) => setBuyerAddress(event.target.checked)} />
              <span>Name und Anschrift des Rechnungsempfängers sind auf der Rechnung enthalten.</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={description} onChange={(event) => setDescription(event.target.checked)} />
              <span>Art und Menge der Leistung sind beschrieben.</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={sequentialNumber} onChange={(event) => setSequentialNumber(event.target.checked)} />
              <span>Die Rechnungsnummer ist einmalig und fortlaufend vergeben.</span>
            </label>
          </div>

          <div>
            <span className="field-label">Steuerliche Sonderfälle</span>
            <div className="stack-sm mt-8">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={isKlein}
                  onChange={(event) => {
                    setIsKlein(event.target.checked);
                    if (event.target.checked) setIsReverse(false);
                  }}
                />
                <span>
                  Kleinunternehmer nach § 19 UStG
                  <small>Keine Umsatzsteuer; gesonderter Hinweis auf der Rechnung.</small>
                </span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={isReverse}
                  onChange={(event) => {
                    setIsReverse(event.target.checked);
                    if (event.target.checked) setIsKlein(false);
                  }}
                />
                <span>
                  Reverse Charge nach § 13b UStG
                  <small>Steuerschuldnerschaft des Leistungsempfängers; keine deutsche Umsatzsteuer.</small>
                </span>
              </label>
            </div>
            {isKlein ? (
              <label className="checkbox-row mt-8">
                <input type="checkbox" checked={kleinNote} onChange={(event) => setKleinNote(event.target.checked)} />
                <span>Der Hinweis nach § 19 UStG ist auf der Rechnung enthalten.</span>
              </label>
            ) : null}
            {isReverse ? (
              <div className="stack-sm mt-8">
                <label className="checkbox-row">
                  <input type="checkbox" checked={reverseNote} onChange={(event) => setReverseNote(event.target.checked)} />
                  <span>Der Hinweis auf die Steuerschuldnerschaft des Leistungsempfängers ist auf der Rechnung enthalten.</span>
                </label>
                <TextField label="USt-IdNr. des Leistungsempfängers" value={buyerVatId} onChange={setBuyerVatId} placeholder="DE987654328" />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Prüfung nach § 14 UStG</div>
        <div className={`result-highlight ${status === "failed" ? "fail" : status === "warnings" ? "warn" : ""}`} style={{ marginTop: 12 }}>
          <span className={`status ${statusClass}`}>
            <Icon name={status === "passed" ? "CheckCircle2" : status === "warnings" ? "TriangleAlert" : "XCircle"} size={14} />
            {statusLabel}
          </span>
          <h2>Rechnungsprüfung</h2>
          <p>
            {failed} Fehler, {warnings} Hinweise. Geprüft wurden die wesentlichen
            Pflichtangaben und der Rechenweg. Die inhaltliche Richtigkeit der
            Rechnung wird nicht bewertet.
          </p>
        </div>
        <CheckList checks={checks} />
        <div className="result-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={exportResult}>
            <Icon name="Download" size={15} /> Prüfergebnis als JSON
          </button>
          <Link className="btn btn-secondary btn-sm" href="/xrechnung-validator">
            XML prüfen
          </Link>
        </div>
        <p className="fine-print mt-16">
          Keine Steuer- oder Rechtsberatung. Die Prüfung ist eine Orientierung und
          ersetzt keine fachliche Prüfung der Rechnung.
        </p>
      </div>
    </div>
  );
}

function formatGermanDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}
