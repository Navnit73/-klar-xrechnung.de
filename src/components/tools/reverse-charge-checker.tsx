"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";

type Location = "DE" | "EU" | "NON_EU";
type CustomerType = "business_vat" | "business_no_vat" | "consumer";
type ServiceType = "service" | "construction" | "cleaning" | "goods";

interface Outcome {
  status: "reverse" | "none" | "check";
  title: string;
  summary: string;
  debtor: string;
  invoiceNote: string;
  points: string[];
}

const LOCATION_LABELS: Record<Location, string> = {
  DE: "Deutschland",
  EU: "Übriges EU-Ausland",
  NON_EU: "Drittland (außerhalb der EU)",
};

const SERVICE_LABELS: Record<ServiceType, string> = {
  service: "Sonstige Leistung / Dienstleistung",
  construction: "Bauleistung",
  cleaning: "Gebäudereinigung",
  goods: "Lieferung von Waren",
};

const CUSTOMER_LABELS: Record<CustomerType, string> = {
  business_vat: "Unternehmer mit USt-IdNr.",
  business_no_vat: "Unternehmer ohne USt-IdNr.",
  consumer: "Privatperson / Verbraucher",
};

function evaluate(input: {
  supplier: Location;
  recipient: Location;
  customer: CustomerType;
  service: ServiceType;
  recipientAlsoActive: boolean;
}): Outcome {
  const { supplier, recipient, customer, service, recipientAlsoActive } = input;
  const business = customer !== "consumer";
  const vatKnown = customer === "business_vat";

  if (!business) {
    return {
      status: "none",
      title: "Kein Reverse Charge",
      summary:
        "Bei Leistungen an Privatpersonen schuldet der Leistungserbringer die Umsatzsteuer nach den allgemeinen Regeln. Die Steuerschuldnerschaft des Leistungsempfängers greift nicht.",
      debtor: "Leistungserbringer",
      invoiceNote: "",
      points: [
        "Prüfen Sie, in welchem Land der Leistungsort liegt – bei B2C kann das vom Empfängerland abweichen.",
        "Weisen Sie die Steuer nach den Regeln des Leistungsortlandes aus.",
      ],
    };
  }

  if (service === "goods") {
    return {
      status: "check",
      title: "Kein allgemeiner Reverse-Charge-Fall",
      summary:
        "Für gewöhnliche Warenlieferungen an Unternehmen gilt kein allgemeines Reverse Charge. Es gibt jedoch Ausnahmen, etwa für bestimmte Anlagegüter, Schrott, Mobilfunkgeräte, Spielekonsolen und Edelmetalle.",
      debtor: "Leistungserbringer",
      invoiceNote: "",
      points: [
        "Prüfen Sie, ob die Ware unter eine der Ausnahmeregelungen des § 13b Abs. 2 UStG fällt.",
        "Für grenzüberschreitende Warenlieferungen gelten eigene Regeln (z. B. innergemeinschaftliche Lieferung, Ausfuhr).",
      ],
    };
  }

  const propertyService = service === "construction" || service === "cleaning";

  if (propertyService && supplier !== recipient) {
    return {
      status: "check",
      title: "Grundstücksbezogene Leistung im Ausland",
      summary:
        "Bei Bauleistungen und Gebäudereinigung richtet sich der Leistungsort nach der Lage des Grundstücks. Für grenzüberschreitende Fälle braucht die Prüfung den Ort des Grundstücks und die dort geltenden Regeln.",
      debtor: "Einzelfallprüfung",
      invoiceNote: "",
      points: [
        "Ermitteln Sie, wo sich das betroffene Grundstück befindet.",
        "Prüfen Sie die Reverse-Charge-Regeln des Grundstücksstaates und die Anforderungen an die Rechnung.",
      ],
    };
  }

  if (supplier === "DE" && recipient === "DE") {
    if (propertyService) {
      if (!recipientAlsoActive) {
        return {
          status: "none",
          title: "Kein Reverse Charge",
          summary:
            "Der Leistungsempfänger erbringt nach Ihrer Angabe nicht selbst nachhaltig entsprechende Bau- oder Reinigungsleistungen. Damit greift die Steuerschuldnerschaft des Leistungsempfängers nicht; es gilt die normale Umsatzsteuer.",
          debtor: "Leistungserbringer",
          invoiceNote: "",
          points: [
            "Weisen Sie die deutsche Umsatzsteuer aus.",
            "Dokumentieren Sie die Einordnung der Leistung und die Angaben des Empfängers.",
          ],
        };
      }
      if (!vatKnown) {
        return {
          status: "check",
          title: "Voraussetzungen gesondert prüfen",
          summary:
            "Der Empfänger ist Unternehmer und erbringt nach Ihrer Angabe selbst entsprechende Leistungen, hat aber keine USt-IdNr. angegeben. Ob die Steuerschuldnerschaft greift, sollte mit den Nachweisen des § 13b Abs. 5 UStG geprüft werden.",
          debtor: "Einzelfallprüfung",
          invoiceNote: "Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG.",
          points: [
            "Lassen Sie sich die Unternehmereigenschaft und die entsprechende Tätigkeit nachweisen.",
            "Prüfen Sie, ob eine USt-IdNr. des Empfängers erforderlich ist.",
          ],
        };
      }
      return {
        status: "reverse",
        title: "Reverse Charge greift",
        summary:
          "Der Leistungsempfänger ist Unternehmer und erbringt selbst nachhaltig entsprechende Leistungen. Bei einer inländischen Bau- oder Gebäudereinigungsleistung geht die Steuerschuld auf den Empfänger über.",
        debtor: "Leistungsempfänger",
        invoiceNote: "Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG.",
        points: [
          "USt-IdNr. des Leistungsempfängers auf der Rechnung angeben und die Unternehmereigenschaft dokumentieren.",
          "Nachweise zur Steuerschuldnerschaft (z. B. USt 1 TG) einholen und aufbewahren.",
          "Die Steuer beim Empfänger im zutreffenden Besteuerungszeitraum abführen; Vorsteuerabzug prüfen.",
        ],
      };
    }
    return {
      status: "none",
      title: "Kein Reverse Charge",
      summary:
        "Bei inländischen sonstigen Leistungen zwischen Unternehmen greift Reverse Charge nicht allgemein. Die normale deutsche Umsatzsteuer ist auszuweisen, sofern keine besondere Ausnahme gilt.",
      debtor: "Leistungserbringer",
      invoiceNote: "",
      points: [
        "Prüfen Sie, ob die Leistung unter eine besondere Fallgruppe des § 13b UStG fällt.",
        "Weisen Sie die deutsche Umsatzsteuer aus.",
      ],
    };
  }

  if (service === "service" && supplier === "DE" && recipient === "EU") {
    if (!vatKnown) {
      return {
        status: "check",
        title: "B2B-Eigenschaft nicht nachgewiesen",
        summary:
          "Für die Umkehr der Steuerschuld bei EU-weiten Dienstleistungen muss der Empfänger Unternehmer sein. Ohne USt-IdNr. ist das nicht belegt. Klären Sie, ob die Leistung als B2C im Inland steuerbar ist.",
        debtor: "Einzelfallprüfung",
        invoiceNote: "",
        points: [
          "Fordern Sie die USt-IdNr. des Empfängers an und prüfen Sie sie über VIES.",
          "Bis zur Klärung kann eine Behandlung mit deutscher Umsatzsteuer erforderlich sein.",
        ],
      };
    }
    return {
      status: "reverse",
      title: "Reverse Charge greift (EU-weit)",
      summary:
        "Bei einer Dienstleistung an einen Unternehmer in einem anderen EU-Staat liegt der Leistungsort im Empfängerland. Der Empfänger schuldet dort die Steuer. Die Rechnung darf keine deutsche Umsatzsteuer ausweisen.",
      debtor: "Leistungsempfänger (im EU-Ausland)",
      invoiceNote: "Reverse Charge – Steuerschuldnerschaft des Leistungsempfängers.",
      points: [
        "USt-IdNr. des Empfängers auf der Rechnung angeben und über VIES prüfen.",
        "Keine deutsche Umsatzsteuer ausweisen.",
        "Prüfen Sie, ob im Empfängerland eine Registrierung oder Meldung erforderlich ist; bei bestimmten Leistungen (z. B. Restaurant, Eintritt, Immobilien) gelten Sonderregeln.",
      ],
    };
  }

  if (service === "service" && recipient === "DE" && (supplier === "EU" || supplier === "NON_EU")) {
    if (!vatKnown) {
      return {
        status: "check",
        title: "B2B-Eigenschaft nicht nachgewiesen",
        summary:
          "Der deutsche Empfänger hat keine USt-IdNr. angegeben. Für die Umkehr der Steuerschuld bei ausländischen Dienstleistungen sollte die Unternehmereigenschaft dokumentiert sein.",
        debtor: "Einzelfallprüfung",
        invoiceNote: "",
        points: [
          "USt-IdNr. des Empfängers anfordern und über VIES prüfen.",
          "Ohne Nachweis ist die steuerliche Behandlung gesondert zu klären.",
        ],
      };
    }
    return {
      status: "reverse",
      title: "Reverse Charge greift",
      summary:
        "Der Leistungsempfänger ist ein in Deutschland ansässiger Unternehmer. Bei der ausländischen Dienstleistung schuldet er die deutsche Umsatzsteuer. Die ausländische Rechnung sollte die USt-IdNr. des Empfängers und einen Reverse-Charge-Hinweis enthalten.",
      debtor: "Leistungsempfänger in Deutschland",
      invoiceNote: "Steuerschuldnerschaft des Leistungsempfängers – Reverse Charge.",
      points: [
        "USt-IdNr. des deutschen Empfängers in der Rechnung angeben.",
        "Die deutsche Umsatzsteuer im zutreffenden Besteuerungszeitraum abführen und die Vorsteuer prüfen.",
        "Die ausländische Rechnung auf einen Reverse-Charge-Hinweis kontrollieren.",
      ],
    };
  }

  if (supplier === "DE" && recipient === "NON_EU") {
    return {
      status: "check",
      title: "Leistungsort außerhalb der EU",
      summary:
        "Bei Dienstleistungen an einen Empfänger im Drittland liegt der Leistungsort regelmäßig im Empfängerland. Eine deutsche Umsatzsteuer wird nicht erhoben; ob dort eine Registrierung oder Steuerschuldnerschaft des Empfängers greift, richtet sich nach ausländischem Recht.",
      debtor: "Ausländischer Leistungsempfänger / Einzelfallprüfung",
      invoiceNote: "Nicht im Inland steuerbare sonstige Leistung (Leistungsort im Drittland).",
      points: [
        "Keine deutsche Umsatzsteuer ausweisen, wenn der Leistungsort nicht im Inland liegt.",
        "Prüfen Sie die Steuerpflicht und eine mögliche Registrierung im Empfängerland.",
        "Dokumentieren Sie den Leistungsort und die Ansässigkeit des Empfängers.",
      ],
    };
  }

  return {
    status: "check",
    title: "Einzelfallprüfung erforderlich",
    summary:
      "Diese Kombination aus Sitzstaaten und Leistungsart wird von der deutschen Reverse-Charge-Prüfung nicht abschließend abgebildet. Prüfen Sie den Leistungsort und die Regeln des betroffenen Staates.",
    debtor: "Einzelfallprüfung",
    invoiceNote: "",
    points: [
      "Bestimmen Sie den Leistungsort nach § 3a UStG und gegebenenfalls nach ausländischem Recht.",
      "Prüfen Sie, ob eine Registrierung im Erbringer- oder Empfängerland erforderlich ist.",
    ],
  };
}

export function ReverseChargeChecker() {
  const [supplier, setSupplier] = useState<Location>("DE");
  const [recipient, setRecipient] = useState<Location>("EU");
  const [customer, setCustomer] = useState<CustomerType>("business_vat");
  const [service, setService] = useState<ServiceType>("service");
  const [recipientAlsoActive, setRecipientAlsoActive] = useState(false);

  const propertyService = service === "construction" || service === "cleaning";
  const outcome = evaluate({ supplier, recipient, customer, service, recipientAlsoActive });
  const badgeClass =
    outcome.status === "reverse" ? "status-pass" : outcome.status === "check" ? "status-warn" : "status-info";
  const statusLabel =
    outcome.status === "reverse" ? "Reverse Charge" : outcome.status === "check" ? "Prüfen" : "Kein Reverse Charge";
  const highlightClass = outcome.status === "reverse" ? "" : outcome.status === "check" ? "warn" : "warn";

  return (
    <div className="calc-grid">
      <div className="calc-card">
        <h2>Sachverhalt</h2>
        <div className="form-grid">
          <label className="field">
            <span className="field-label">Sitz des Leistungserbringers</span>
            <select className="select" value={supplier} onChange={(event) => setSupplier(event.target.value as Location)}>
              {(Object.keys(LOCATION_LABELS) as Location[]).map((key) => (
                <option key={key} value={key}>{LOCATION_LABELS[key]}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Sitz des Leistungsempfängers</span>
            <select className="select" value={recipient} onChange={(event) => setRecipient(event.target.value as Location)}>
              {(Object.keys(LOCATION_LABELS) as Location[]).map((key) => (
                <option key={key} value={key}>{LOCATION_LABELS[key]}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Leistungsempfänger</span>
            <select className="select" value={customer} onChange={(event) => setCustomer(event.target.value as CustomerType)}>
              {(Object.keys(CUSTOMER_LABELS) as CustomerType[]).map((key) => (
                <option key={key} value={key}>{CUSTOMER_LABELS[key]}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Art der Leistung</span>
            <select className="select" value={service} onChange={(event) => setService(event.target.value as ServiceType)}>
              {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((key) => (
                <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
              ))}
            </select>
          </label>
        </div>
        {propertyService && customer !== "consumer" ? (
          <label className="checkbox-row mt-16">
            <input
              type="checkbox"
              checked={recipientAlsoActive}
              onChange={(event) => setRecipientAlsoActive(event.target.checked)}
            />
            <span>
              Der Leistungsempfänger erbringt selbst nachhaltig {service === "construction" ? "Bauleistungen" : "Gebäudereinigungsleistungen"}.
              <small>Erforderlich für die Steuerschuldnerschaft bei inländischen Bau- und Gebäudereinigungsleistungen.</small>
            </span>
          </label>
        ) : null}
        <div className="notice notice-info mt-16">
          <Icon name="Info" size={18} />
          <div>
            Der Checker konzentriert sich auf typische B2B-Konstellationen. Sonderfälle
            (z. B. Grundstücke im Ausland, bestimmte Waren, Bauleistungen mit
            ausländischen Beteiligten) benötigen eine gesonderte Prüfung.
          </div>
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-label">Ergebnis</div>
        <div className={`result-highlight ${highlightClass}`} style={{ marginTop: 12 }}>
          <span className={`status ${badgeClass}`}>
            <Icon name={outcome.status === "reverse" ? "CheckCircle2" : "TriangleAlert"} size={14} />
            {statusLabel}
          </span>
          <h2>{outcome.title}</h2>
          <p>{outcome.summary}</p>
        </div>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>Steuerschuldner</span>
            <strong>{outcome.debtor}</strong>
          </div>
          <div className="breakdown-row">
            <span>Leistungserbringer</span>
            <strong>{LOCATION_LABELS[supplier]}</strong>
          </div>
          <div className="breakdown-row">
            <span>Leistungsempfänger</span>
            <strong>{LOCATION_LABELS[recipient]}</strong>
          </div>
        </div>
        {outcome.invoiceNote ? (
          <div className="formula">
            <strong>Möglicher Rechnungshinweis:</strong> {outcome.invoiceNote}
          </div>
        ) : null}
        <ul className="advice-list">
          {outcome.points.map((point) => (
            <li key={point}>
              <Icon name="Check" size={14} />
              {point}
            </li>
          ))}
        </ul>
        <p className="fine-print mt-16">
          Keine Steuerberatung. Die steuerliche Behandlung hängt vom Einzelfall,
          vom Leistungsort und von den Verträgen ab. Lassen Sie kritische Fälle
          vorab prüfen.
        </p>
      </div>
    </div>
  );
}
