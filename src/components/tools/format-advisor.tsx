"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";

type Recipient = "b2g" | "b2b" | "eu" | "b2c";
type Channel = "email" | "peppol" | "portal" | "unknown";
type Capability = "structured" | "pdf" | "unknown";

interface Advice {
  format: "XRechnung" | "ZUGFeRD" | "Peppol BIS" | "Keine E-Rechnungspflicht";
  title: string;
  summary: string;
  reasons: string[];
  next: string[];
  action?: { href: string; label: string };
  accent: "green" | "blue" | "amber";
}

function recommend(
  recipient: Recipient,
  channel: Channel,
  capability: Capability,
  includeVisualPdf: boolean,
): Advice {
  if (recipient === "b2c") {
    return {
      format: "Keine E-Rechnungspflicht",
      title: "Klassische Rechnung ist möglich",
      summary:
        "Rechnungen an Privatpersonen sind von der B2B-E-Rechnungspflicht nicht erfasst. Sie können weiterhin Papier oder PDF verwenden.",
      reasons: [
        "B2C-Rechnungen fallen nicht unter die E-Rechnungspflicht im B2B-Bereich.",
        "Freiwillig können Sie elektronisch abrechnen, müssen aber die Zustimmung und die Formalien beachten.",
      ],
      next: ["Wenn Sie möchten, senden Sie weiterhin eine klassische Rechnung."],
      accent: "blue",
    };
  }

  if (recipient === "b2g") {
    return {
      format: "XRechnung",
      title: "XRechnung für öffentliche Auftraggeber",
      summary:
        "Für Rechnungen an öffentliche Auftraggeber ist die XRechnung in der Regel der maßgebliche Standard. Sie wird als XML erstellt und über den vom Auftraggeber vorgegebenen Kanal übermittelt.",
      reasons: [
        "XRechnung ist der deutsche CIUS auf Basis von EN 16931.",
        "Öffentliche Auftraggeber verlangen häufig eine Leitweg-ID als Buyer Reference.",
        "Ein PDF allein ist keine E-Rechnung; manche Portale akzeptieren zusätzlich ein lesbares PDF.",
      ],
      next: [
        "Leitweg-ID und Übermittlungskanal beim Auftraggeber erfragen.",
        "XRechnung erzeugen und mit dem Validator prüfen.",
      ],
      action: { href: "/xrechnung-generator", label: "XRechnung erstellen" },
      accent: "green",
    };
  }

  if (recipient === "eu") {
    if (channel === "peppol") {
      return {
        format: "Peppol BIS",
        title: "Peppol BIS Billing 3.0",
        summary:
          "Für den grenzüberschreitenden Versand über Peppol ist Peppol BIS Billing 3.0 das naheliegende Format. Alternativ kann das Empfängerland Factur-X/ZUGFeRD oder ein nationales Format verlangen.",
        reasons: [
          "Peppol BIS baut auf EN 16931 auf und wird international über Peppol Access Points ausgetauscht.",
          "In der EU gelten für B2B-Rechnungen die Regeln des Empfängerlandes; einige Staaten entwickeln eigene E-Rechnungspflichten.",
          "Klären Sie Format und Übermittlungsweg mit dem Empfänger ab, bevor Sie versenden.",
        ],
        next: [
          "Peppol-ID des Empfängers und seinen Access Point ermitteln.",
          "Prüfen, ob das Empfängerland Factur-X/ZUGFeRD oder ein nationales Format verlangt.",
        ],
        accent: "blue",
      };
    }
    return {
      format: "ZUGFeRD",
      title: "Hybrid oder nationales Format prüfen",
      summary:
        "Bei EU-Kunden hilft ein lesbares PDF plus strukturierte XML. Factur-X/ZUGFeRD ist dafür ein guter Ausgangspunkt; viele Länder haben darüber hinaus eigene E-Rechnungspflichten.",
      reasons: [
        "Factur-X ist das französische Pendant zu ZUGFeRD und basiert ebenfalls auf EN 16931.",
        "Für B2B-Dienste innerhalb der EU gilt Reverse Charge – die USt-IdNr. des Kunden muss auf der Rechnung stehen.",
        "Für einige Länder ist Peppol der bevorzugte Weg; prüfen Sie die lokalen Vorgaben.",
      ],
      next: [
        "USt-IdNr. des Kunden prüfen und auf der Rechnung angeben.",
        "Empfänger fragen, ob Factur-X/ZUGFeRD, Peppol oder ein nationales Format benötigt wird.",
      ],
      action: { href: "/zugferd-pdf-erstellen", label: "ZUGFeRD-PDF erstellen" },
      accent: "blue",
    };
  }

  // B2B in Deutschland
  if (channel === "peppol") {
    return {
      format: "Peppol BIS",
      title: "Peppol BIS oder XRechnung?",
      summary:
        "Wenn Ihr Empfänger über Peppol angebunden ist, ist Peppol BIS Billing 3.0 der direkte Weg. XRechnung eignet sich eher für Portale, E-Mail oder individuelle Empfängeranforderungen.",
      reasons: [
        "Peppol BIS Billing 3.0 ist auf die Übermittlung über das Peppol-Netzwerk ausgelegt.",
        "XRechnung ist der deutsche Standard für B2G und kann als CIUS von EN 16931 in vielen B2B-Prozessen genutzt werden.",
        "Der Gesetzgeber schreibt keinen Übermittlungsweg vor; der Empfänger kann entscheiden.",
      ],
      next: [
        "Peppol-ID und Access Point mit dem Empfänger abstimmen.",
        "Alternativ eine XRechnung über E-Mail oder Portal senden, wenn der Empfänger das bevorzugt.",
      ],
      accent: "blue",
    };
  }

  if (capability === "structured" && !includeVisualPdf) {
    return {
      format: "XRechnung",
      title: "XRechnung passt zu strukturierten Prozessen",
      summary:
        "Ihr Empfänger verarbeitet strukturierte Daten und ein lesbares PDF ist nicht erforderlich. Die XRechnung als XML ist dann eine schlanke, standardisierte Lösung.",
      reasons: [
        "XRechnung 3.0.2 ist der aktuelle deutsche CIUS-Standard auf EN-16931-Basis.",
        "Die XML lässt sich in Buchhaltungs- und ERP-Systeme importieren.",
        "Der Empfang von E-Rechnungen ist seit 2025 ohnehin Pflicht.",
      ],
      next: [
        "Buyer Reference (z. B. Bestellnummer) mit dem Kunden abstimmen.",
        "XRechnung erzeugen und vor dem Versand prüfen.",
      ],
      action: { href: "/xrechnung-generator", label: "XRechnung erstellen" },
      accent: "green",
    };
  }

  if (capability === "pdf" || includeVisualPdf || channel === "email" || capability === "unknown") {
    return {
      format: "ZUGFeRD",
      title: "ZUGFeRD verbindet PDF und strukturierte Daten",
      summary:
        "Ein ZUGFeRD-PDF enthält eine sichtbare Rechnung und die strukturierte CII-XML. Das ist besonders sinnvoll, wenn Empfänger unterschiedlich weit digitalisiert sind oder ein PDF gewünscht wird.",
      reasons: [
        "Menschen können das PDF lesen; die Buchhaltung kann die XML automatisiert verarbeiten.",
        "ZUGFeRD/Factur-X basiert auf EN 16931 und ist damit ein anerkanntes E-Rechnungsformat.",
        "Bei E-Mail-Versand ist die hybride Form oft die pragmatischere Lösung als reine XML.",
      ],
      next: [
        "Klären, ob der Empfänger ZUGFeRD/Factur-X verarbeiten kann.",
        "ZUGFeRD-PDF erstellen und die eingebettete XML prüfen lassen.",
      ],
      action: { href: "/zugferd-pdf-erstellen", label: "ZUGFeRD-PDF erstellen" },
      accent: "green",
    };
  }

  return {
    format: "XRechnung",
    title: "XRechnung als Standard für B2B",
    summary:
      "Ohne genauere Angaben zum Empfänger ist die XRechnung eine gute Ausgangswahl für den strukturierten B2B-Versand.",
    reasons: [
      "XRechnung ist ein anerkannter Standard und unterstützt die Pflichten zur E-Rechnung.",
      "Ein PDF kann zusätzlich als lesbare Kopie erzeugt werden.",
    ],
    next: ["Mit dem Empfänger Format und Übermittlungsweg abstimmen."],
    action: { href: "/xrechnung-generator", label: "XRechnung erstellen" },
    accent: "green",
  };
}

const RECIPIENT_OPTIONS: { value: Recipient; title: string; desc: string }[] = [
  { value: "b2g", title: "Öffentliche Stelle", desc: "Behörde, Kommune, öffentlicher Auftraggeber" },
  { value: "b2b", title: "Unternehmen in Deutschland", desc: "B2B-Rechnung an eine inländische Firma" },
  { value: "eu", title: "Unternehmen in der EU", desc: "Grenzüberschreitende Rechnung in der EU" },
  { value: "b2c", title: "Privatperson", desc: "B2C-Rechnung an einen Verbraucher" },
];

const CHANNEL_OPTIONS: { value: Channel; title: string }[] = [
  { value: "email", title: "E-Mail / PDF" },
  { value: "peppol", title: "Peppol / EDI" },
  { value: "portal", title: "Portal" },
  { value: "unknown", title: "Noch offen" },
];

const CAPABILITY_OPTIONS: { value: Capability; title: string; desc: string }[] = [
  { value: "structured", title: "Ja, strukturierte Daten", desc: "ERP oder Buchhaltung verarbeitet XML" },
  { value: "pdf", title: "Nein, lieber PDF", desc: "Der Empfänger bevorzugt eine lesbare Rechnung" },
  { value: "unknown", title: "Weiß ich nicht", desc: "Bitte eine robuste Zwischenlösung empfehlen" },
];

export function FormatAdvisor() {
  const [recipient, setRecipient] = useState<Recipient>("b2b");
  const [channel, setChannel] = useState<Channel>("email");
  const [capability, setCapability] = useState<Capability>("unknown");
  const [includeVisualPdf, setIncludeVisualPdf] = useState(true);
  const advice = recommend(recipient, channel, capability, includeVisualPdf);

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Empfänger und Prozess</h2>
        <div className="stack">
          <div>
            <span className="field-label">Wer erhält die Rechnung?</span>
            <div className="stack-sm mt-8">
              {RECIPIENT_OPTIONS.map((option) => (
                <label className="choice-card" key={option.value}>
                  <input
                    type="radio"
                    name="format-recipient"
                    value={option.value}
                    checked={recipient === option.value}
                    onChange={() => setRecipient(option.value)}
                  />
                  <span>
                    <span className="choice-title">{option.title}</span>
                    <span className="choice-desc">{option.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">Wie soll die Rechnung übermittelt werden?</span>
            <div className="pill-row mt-8">
              {CHANNEL_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`pill ${channel === option.value ? "active" : ""}`}
                  aria-pressed={channel === option.value}
                  onClick={() => setChannel(option.value)}
                >
                  {option.title}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">Kann der Empfänger strukturierte E-Rechnungen verarbeiten?</span>
            <div className="pill-row mt-8">
              {CAPABILITY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`pill ${capability === option.value ? "active" : ""}`}
                  aria-pressed={capability === option.value}
                  onClick={() => setCapability(option.value)}
                >
                  {option.title}
                </button>
              ))}
            </div>
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={includeVisualPdf}
              onChange={(event) => setIncludeVisualPdf(event.target.checked)}
            />
            <span>
              Ich möchte ein lesbares PDF mitliefern
              <small>Praktisch für Empfänger, die die Rechnung auch visuell prüfen.</small>
            </span>
          </label>
          <div className="notice notice-info">
            <Icon name="Info" size={18} />
            <div>
              Die Empfehlung ist eine Orientierung. Verbindlich sind die Vorgaben
              Ihres Empfängers, des Portals und – bei öffentlichen Auftraggebern –
              die jeweilige Vergabestelle.
            </div>
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Empfohlenes Format</div>
        <div className={`result-highlight ${advice.accent === "amber" ? "warn" : advice.accent === "blue" ? "warn" : ""}`} style={{ marginTop: 12 }}>
          <span className={`status ${advice.accent === "green" ? "status-pass" : advice.accent === "blue" ? "status-info" : "status-warn"}`}>
            <Icon name="Compass" size={14} /> {advice.format}
          </span>
          <h2>{advice.title}</h2>
          <p>{advice.summary}</p>
        </div>
        <div className="advice-list">
          {advice.reasons.map((reason) => (
            <div key={reason} className="row" style={{ alignItems: "flex-start" }}>
              <Icon name="Check" size={14} />
              <span>{reason}</span>
            </div>
          ))}
        </div>
        <h3 style={{ fontSize: "0.92rem", marginTop: 20 }}>Nächste Schritte</h3>
        <ul className="advice-list">
          {advice.next.map((step) => (
            <li key={step}>
              <Icon name="ArrowLeftRight" size={14} />
              {step}
            </li>
          ))}
        </ul>
        {advice.action ? (
          <div className="result-actions">
            <Link className="btn btn-primary btn-sm" href={advice.action.href}>
              {advice.action.label} <Icon name="ArrowRight" size={15} />
            </Link>
            <Link className="btn btn-secondary btn-sm" href="/e-rechnung-pflicht-check">
              Pflichtstatus prüfen
            </Link>
          </div>
        ) : null}
        <p className="fine-print mt-16">
          Keine Rechtsberatung. Für die Auswahl sind die Anforderungen des
          Empfängers und die geltenden Gesetze maßgeblich.
        </p>
      </div>
    </div>
  );
}
