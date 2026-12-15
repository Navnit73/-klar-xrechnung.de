import {
  legalNoteForInvoice,
  type InvoiceData,
  type ParsedTaxGroup,
  type ReportedTotals,
  type TaxCategory,
} from "@/lib/invoice/types";
import { computeTotals, formatEURFromCents, formatPercentDE } from "@/lib/invoice/money";
import { dateToGerman } from "@/lib/invoice/dates";

function taxGroupLabel(category: TaxCategory, rate: number): string {
  if (category === "S") return `zzgl. USt ${formatPercentDE(rate)}`;
  if (category === "AE") return "Reverse Charge";
  if (category === "E") return "Umsatzsteuerfrei";
  return `USt ${formatPercentDE(rate)} (${category})`;
}

export function InvoicePreview({
  data,
  reportedTotals,
  reportedTaxGroups,
  reportedLineNetCents,
}: {
  data: InvoiceData;
  reportedTotals?: ReportedTotals;
  reportedTaxGroups?: ParsedTaxGroup[];
  reportedLineNetCents?: number[];
}) {
  const computed = computeTotals(data);
  const useReported =
    Boolean(reportedTotals) &&
    (reportedTotals?.allowanceCents != null ||
      reportedTotals?.chargeCents != null ||
      (reportedTaxGroups?.length ?? 0) > 0);
  const lineNets =
    useReported && reportedLineNetCents && reportedLineNetCents.length === data.lines.length
      ? reportedLineNetCents
      : computed.lines.map((line) => line.netCents);
  const netCents = useReported
    ? reportedTotals?.taxExclusiveCents ?? computed.netCents
    : computed.netCents;
  const grossCents = useReported
    ? reportedTotals?.taxInclusiveCents ?? computed.grossCents
    : computed.grossCents;
  const groups =
    useReported && reportedTaxGroups && reportedTaxGroups.length > 0
      ? reportedTaxGroups.map((group) => ({
          category: group.category,
          rate: group.rate,
          basisCents: group.basisCents,
          taxCents: group.taxCents,
        }))
      : computed.groups.map((group) => ({
          category: group.category,
          rate: group.rate,
          basisCents: group.basisCents,
          taxCents: group.taxCents,
        }));
  const legalNote = legalNoteForInvoice(data);

  return (
    <article className="invoice-preview" aria-label={`Rechnungsvorschau ${data.invoiceNumber}`}>
      <div className="preview-top">
        <div>
          <div className="preview-label">Rechnung</div>
          <div className="preview-seller">{data.seller.name || "Rechnungssteller"}</div>
          <div className="preview-seller-sub">
            {[data.seller.street, [data.seller.postalCode, data.seller.city].filter(Boolean).join(" "), data.seller.country]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
        <div className="preview-doc-title">
          <strong>RECHNUNG</strong>
          <span>
            {data.invoiceNumber || "ohne Nummer"} · {dateToGerman(data.issueDate)}
          </span>
        </div>
      </div>
      <div className="preview-body">
        <div className="preview-parties">
          <div>
            <div className="preview-party-label">Rechnungssteller</div>
            <div className="preview-party-name">{data.seller.name || "–"}</div>
            <div className="preview-party-lines">
              {data.seller.street}
              <br />
              {data.seller.postalCode} {data.seller.city}
              {data.seller.country && data.seller.country !== "DE" ? (
                <>
                  <br />
                  {data.seller.country}
                </>
              ) : null}
              {data.seller.vatId ? (
                <>
                  <br />
                  USt-IdNr.: {data.seller.vatId}
                </>
              ) : null}
              {data.seller.taxNumber && !data.seller.vatId ? (
                <>
                  <br />
                  Steuernummer: {data.seller.taxNumber}
                </>
              ) : null}
            </div>
          </div>
          <div>
            <div className="preview-party-label">Rechnungsempfänger</div>
            <div className="preview-party-name">{data.buyer.name || "–"}</div>
            <div className="preview-party-lines">
              {data.buyer.street}
              <br />
              {data.buyer.postalCode} {data.buyer.city}
              {data.buyer.country && data.buyer.country !== "DE" ? (
                <>
                  <br />
                  {data.buyer.country}
                </>
              ) : null}
              {data.buyer.vatId ? (
                <>
                  <br />
                  USt-IdNr.: {data.buyer.vatId}
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="preview-meta">
          <div className="preview-meta-row">
            <span>Rechnungsdatum</span>
            <span>{dateToGerman(data.issueDate)}</span>
          </div>
          <div className="preview-meta-row">
            <span>Fälligkeitsdatum</span>
            <span>{dateToGerman(data.dueDate)}</span>
          </div>
          {data.deliveryDate ? (
            <div className="preview-meta-row">
              <span>Leistungsdatum</span>
              <span>{dateToGerman(data.deliveryDate)}</span>
            </div>
          ) : null}
          {data.buyerReference ? (
            <div className="preview-meta-row">
              <span>Referenz</span>
              <span>{data.buyerReference}</span>
            </div>
          ) : null}
          {data.iban ? (
            <div className="preview-meta-row">
              <span>IBAN</span>
              <span>{data.iban}</span>
            </div>
          ) : null}
          {data.paymentTerms ? (
            <div className="preview-meta-row">
              <span>Zahlung</span>
              <span>{data.paymentTerms}</span>
            </div>
          ) : null}
        </div>

        <div className="preview-table-wrap">
          <table className="preview-table">
            <thead>
              <tr>
                <th>Pos.</th>
                <th>Bezeichnung</th>
                <th className="right">Menge</th>
                <th>Einheit</th>
                <th className="right">Einzelpreis</th>
                <th className="right">USt</th>
                <th className="right">Netto</th>
              </tr>
            </thead>
            <tbody>
              {computed.lines.map((line, index) => (
                <tr key={`${line.line.id}-${index}`}>
                  <td>{index + 1}</td>
                  <td>
                    {line.line.name || "–"}
                    {line.line.description ? <small>{line.line.description}</small> : null}
                  </td>
                  <td className="right">{new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 }).format(line.line.quantity)}</td>
                  <td>{line.line.unit || "–"}</td>
                  <td className="right">{formatEURFromCents(Math.round(line.line.unitPrice * 100))}</td>
                  <td className="right">{formatPercentDE(line.rate)}</td>
                  <td className="right">{formatEURFromCents(lineNets[index] ?? line.netCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="preview-totals">
          <div className="preview-row">
            <span>Nettobetrag</span>
            <strong>{formatEURFromCents(netCents)}</strong>
          </div>
          {groups.map((group) => (
            <div className="preview-row" key={`${group.category}-${group.rate}`}>
              <span>
                {taxGroupLabel(group.category, group.rate)}
                {group.taxCents !== 0 || group.category === "S"
                  ? ` auf ${formatEURFromCents(group.basisCents)}`
                  : ""}
              </span>
              <strong>{formatEURFromCents(group.taxCents)}</strong>
            </div>
          ))}
          <div className="preview-row total">
            <span>Rechnungsbetrag</span>
            <strong>{formatEURFromCents(grossCents)}</strong>
          </div>
        </div>

        {data.notes || legalNote ? (
          <div className="preview-note">
            {data.notes ? (
              <>
                <strong>Hinweis</strong>
                {data.notes}
              </>
            ) : null}
            {legalNote ? (
              <>
                {data.notes ? <br /> : null}
                <strong>Steuerlicher Hinweis</strong>
                {legalNote}
              </>
            ) : null}
          </div>
        ) : null}

        <div className="preview-foot">
          <span>Vorschau aus der E-Rechnung</span>
          <span>
            {data.taxMode === "kleinunternehmer"
              ? "Kleinunternehmer § 19 UStG"
              : data.taxMode === "reverseCharge"
                ? "Reverse Charge § 13b UStG"
                : "Regelbesteuerung"}
          </span>
        </div>
      </div>
    </article>
  );
}
