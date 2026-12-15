import type { InvoiceData } from "@/lib/invoice/types";
import { computeTotals, formatEURFromCents, formatPercentDE } from "@/lib/invoice/money";
import { dateToGerman } from "@/lib/invoice/dates";

function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{value || "–"}</td>
    </tr>
  );
}

export function InvoiceFields({ data }: { data: InvoiceData }) {
  const totals = computeTotals(data);
  return (
    <div className="kv-groups">
      <div className="kv-group">
        <h3>Rechnung</h3>
        <table className="kv-table">
          <tbody>
            <ValueRow label="Rechnungsnummer" value={data.invoiceNumber} />
            <ValueRow label="Rechnungsdatum" value={dateToGerman(data.issueDate)} />
            <ValueRow label="Leistungsdatum" value={dateToGerman(data.deliveryDate)} />
            <ValueRow label="Fälligkeitsdatum" value={dateToGerman(data.dueDate)} />
            <ValueRow label="Buyer Reference" value={data.buyerReference} />
            <ValueRow label="Währung" value={data.currency} />
            <ValueRow label="Zahlungsart" value={data.paymentMeansCode} />
            <ValueRow label="Zahlungsbedingungen" value={data.paymentTerms} />
          </tbody>
        </table>
      </div>
      <div className="kv-group">
        <h3>Rechnungssteller</h3>
        <table className="kv-table">
          <tbody>
            <ValueRow label="Name" value={data.seller.name} />
            <ValueRow
              label="Anschrift"
              value={[data.seller.street, `${data.seller.postalCode} ${data.seller.city}`.trim(), data.seller.country].filter(Boolean).join(", ")}
            />
            <ValueRow label="USt-IdNr." value={data.seller.vatId ?? ""} />
            <ValueRow label="Steuernummer" value={data.seller.taxNumber ?? ""} />
            <ValueRow label="Register-ID" value={data.seller.legalRegistrationId ?? ""} />
            <ValueRow label="Ansprechpartner" value={data.seller.contactName ?? ""} />
            <ValueRow label="Telefon" value={data.seller.phone ?? ""} />
            <ValueRow label="E-Mail" value={data.seller.email ?? ""} />
            <ValueRow
              label="Elektronische Adresse"
              value={[data.seller.electronicAddress, data.seller.electronicAddressScheme].filter(Boolean).join(" · ")}
            />
            <ValueRow label="IBAN" value={data.iban} />
          </tbody>
        </table>
      </div>
      <div className="kv-group">
        <h3>Rechnungsempfänger</h3>
        <table className="kv-table">
          <tbody>
            <ValueRow label="Name" value={data.buyer.name} />
            <ValueRow
              label="Anschrift"
              value={[data.buyer.street, `${data.buyer.postalCode} ${data.buyer.city}`.trim(), data.buyer.country].filter(Boolean).join(", ")}
            />
            <ValueRow label="USt-IdNr." value={data.buyer.vatId ?? ""} />
            <ValueRow
              label="Elektronische Adresse"
              value={[data.buyer.electronicAddress, data.buyer.electronicAddressScheme].filter(Boolean).join(" · ")}
            />
          </tbody>
        </table>
      </div>
      <div className="kv-group">
        <h3>Positionen</h3>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bezeichnung</th>
                <th>Menge</th>
                <th>Einheit</th>
                <th>Einzelpreis</th>
                <th>USt</th>
                <th>Netto</th>
              </tr>
            </thead>
            <tbody>
              {totals.lines.map((line, index) => (
                <tr key={`${line.line.id}-${index}`}>
                  <td>
                    {line.line.name}
                    {line.line.description ? (
                      <span className="check-msg"> – {line.line.description}</span>
                    ) : null}
                  </td>
                  <td>{new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 }).format(line.line.quantity)}</td>
                  <td>{line.line.unit}</td>
                  <td>{formatEURFromCents(Math.round(line.line.unitPrice * 100))}</td>
                  <td>{formatPercentDE(line.rate)}</td>
                  <td>{formatEURFromCents(line.netCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="kv-group">
        <h3>Summen</h3>
        <table className="kv-table">
          <tbody>
            <ValueRow label="Nettobetrag" value={formatEURFromCents(totals.netCents)} />
            {totals.groups.map((group) => (
              <ValueRow
                key={`${group.category}-${group.rate}`}
                label={`Umsatzsteuer ${formatPercentDE(group.rate)} (${group.category}) auf ${formatEURFromCents(group.basisCents)}`}
                value={formatEURFromCents(group.taxCents)}
              />
            ))}
            <ValueRow label="Bruttobetrag" value={formatEURFromCents(totals.grossCents)} />
            <ValueRow label="Fälliger Betrag" value={formatEURFromCents(totals.payableCents)} />
          </tbody>
        </table>
      </div>
    </div>
  );
}
