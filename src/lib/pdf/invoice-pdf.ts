import {
  AFRelationship,
  PDFDocument,
  embedFacturX,
  rgb,
  type PDFFont,
  type PDFPage,
} from "@cantoo/pdf-lib";
import fontkit from "@cantoo/fontkit";
import {
  legalNoteForInvoice,
  type InvoiceData,
  type TaxCategory,
} from "../invoice/types";
import { computeTotals } from "../invoice/money";
import { dateToGerman } from "../invoice/dates";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_RESERVE = 72;

const NAVY = rgb(0.047, 0.137, 0.251);
const INK = rgb(0.086, 0.137, 0.196);
const MUTED = rgb(0.329, 0.392, 0.459);
const LINE = rgb(0.862, 0.894, 0.925);
const SOFT = rgb(0.965, 0.973, 0.98);
const WHITE = rgb(1, 1, 1);
const GREEN = rgb(0.055, 0.478, 0.325);

interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
}

export interface EmbeddedXmlOptions {
  bytes: Uint8Array;
  kind: "xrechnung" | "zugferd";
  filename?: string;
}

export interface InvoicePdfOptions {
  embeddedXml?: EmbeddedXmlOptions;
}

let fontCache: Promise<{ regular: Uint8Array; bold: Uint8Array }> | null = null;

async function fetchFont(path: string): Promise<Uint8Array> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error("Die PDF-Schriftarten konnten nicht geladen werden. Bitte die Seite neu laden.");
  }
  return new Uint8Array(await response.arrayBuffer());
}

async function getFontBytes(): Promise<{ regular: Uint8Array; bold: Uint8Array }> {
  if (!fontCache) {
    fontCache = Promise.all([
      fetchFont("/fonts/Inter-Regular.ttf"),
      fetchFont("/fonts/Inter-Bold.ttf"),
    ]).then(([regular, bold]) => ({ regular, bold }));
  }
  return fontCache;
}

function pdfSafe(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/[\u{1f000}-\u{1faff}]/gu, "");
}

function formatAmountFromCents(cents: number, withCurrency = false): string {
  const numeric = (cents / 100).toFixed(2);
  const [whole, decimals] = numeric.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${grouped},${decimals}${withCurrency ? " €" : ""}`;
}

function formatQuantity(value: number): string {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 }).format(value);
}

function wrapText(
  value: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const result: string[] = [];
  const paragraphs = pdfSafe(value).split("\n");
  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      result.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        result.push(line);
        line = "";
      }
      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        line = word;
        continue;
      }
      let piece = "";
      for (const char of word) {
        if (font.widthOfTextAtSize(piece + char, size) > maxWidth && piece) {
          result.push(piece);
          piece = char;
        } else {
          piece += char;
        }
      }
      line = piece;
    }
    if (line) result.push(line);
  }
  return result.length ? result : [""];
}

function fitText(value: string, font: PDFFont, size: number, maxWidth: number): string {
  const clean = pdfSafe(value);
  if (font.widthOfTextAtSize(clean, size) <= maxWidth) return clean;
  let shortened = clean;
  while (shortened.length > 1 && font.widthOfTextAtSize(`${shortened}…`, size) > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function taxLabel(category: TaxCategory, rate: number): string {
  if (category === "AE") return "Umsatzsteuer (Reverse Charge)";
  if (category === "E") return "Umsatzsteuer (steuerfrei)";
  return `Umsatzsteuer ${formatQuantity(rate)} %`;
}

class InvoiceRenderer {
  private page: PDFPage;
  private y = 0;
  private readonly pageNumber: number[] = [];

  constructor(
    private readonly doc: PDFDocument,
    private readonly fonts: Fonts,
    private readonly data: InvoiceData,
  ) {
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pageNumber.push(1);
    this.drawPageFrame();
  }

  draw(): void {
    this.drawFirstPageHeader();
    this.drawLinesTable();
    this.drawTotals();
    this.drawPaymentAndNotes();
    this.drawFooters();
  }

  private addPage(continuation = true): void {
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.pageNumber.push(this.pageNumber.length + 1);
    this.drawPageFrame();
    this.y = 44;
    if (continuation) {
      this.text(`Rechnung ${this.data.invoiceNumber} – Fortsetzung`, MARGIN, this.y, {
        font: this.fonts.bold,
        size: 9,
        color: MUTED,
      });
      this.y += 20;
    }
  }

  private ensure(space: number): void {
    if (this.y + space > PAGE_HEIGHT - FOOTER_RESERVE) {
      this.addPage();
    }
  }

  private text(
    value: string,
    x: number,
    top: number,
    options: { font: PDFFont; size: number; color?: ReturnType<typeof rgb>; maxWidth?: number },
  ): number {
    const clean = options.maxWidth ? fitText(value, options.font, options.size, options.maxWidth) : pdfSafe(value);
    this.page.drawText(clean, {
      x,
      y: PAGE_HEIGHT - top - options.size,
      size: options.size,
      font: options.font,
      color: options.color ?? INK,
    });
    return options.font.widthOfTextAtSize(clean, options.size);
  }

  private rightText(
    value: string,
    right: number,
    top: number,
    options: { font: PDFFont; size: number; color?: ReturnType<typeof rgb>; maxWidth?: number },
  ): void {
    const clean = options.maxWidth ? fitText(value, options.font, options.size, options.maxWidth) : pdfSafe(value);
    const width = options.font.widthOfTextAtSize(clean, options.size);
    this.page.drawText(clean, {
      x: right - width,
      y: PAGE_HEIGHT - top - options.size,
      size: options.size,
      font: options.font,
      color: options.color ?? INK,
    });
  }

  private line(x1: number, x2: number, top: number, color = LINE): void {
    this.page.drawLine({
      start: { x: x1, y: PAGE_HEIGHT - top },
      end: { x: x2, y: PAGE_HEIGHT - top },
      thickness: 0.7,
      color,
    });
  }

  private rect(x: number, top: number, width: number, height: number, color: ReturnType<typeof rgb>): void {
    this.page.drawRectangle({
      x,
      y: PAGE_HEIGHT - top - height,
      width,
      height,
      color,
    });
  }

  private drawPageFrame(): void {
    this.rect(0, 0, PAGE_WIDTH, 8, NAVY);
    this.rect(0, 8, PAGE_WIDTH, 2, GREEN);
  }

  private drawFirstPageHeader(): void {
    const { seller, buyer, data } = { seller: this.data.seller, buyer: this.data.buyer, data: this.data };
    let leftY = 40;
    this.text(seller.name || "Rechnungssteller", MARGIN, leftY, {
      font: this.fonts.bold,
      size: 13,
      color: NAVY,
      maxWidth: 255,
    });
    leftY += 21;

    const sellerLines = [
      seller.street,
      [seller.postalCode, seller.city].filter(Boolean).join(" "),
      seller.country && seller.country !== "DE" ? seller.country : "",
      seller.phone || seller.email
        ? [seller.phone ? `Tel. ${seller.phone}` : "", seller.email].filter(Boolean).join(" · ")
        : "",
    ].filter(Boolean);

    for (const line of sellerLines) {
      const wrapped = wrapText(line, this.fonts.regular, 8.5, 240);
      for (const part of wrapped) {
        this.text(part, MARGIN, leftY, { font: this.fonts.regular, size: 8.5, color: MUTED });
        leftY += 12;
      }
    }

    this.rightText("RECHNUNG", PAGE_WIDTH - MARGIN, 30, {
      font: this.fonts.bold,
      size: 26,
      color: NAVY,
    });

    let metaY = 75;
    const metaRows: [string, string][] = [
      ["Rechnungsnummer", data.invoiceNumber],
      ["Rechnungsdatum", dateToGerman(data.issueDate)],
    ];
    if (data.deliveryDate) metaRows.push(["Leistungsdatum", dateToGerman(data.deliveryDate)]);
    metaRows.push(["Fälligkeitsdatum", dateToGerman(data.dueDate)]);
    if (data.buyerReference) metaRows.push(["Referenz", data.buyerReference]);
    for (const [label, value] of metaRows) {
      this.rightText(label, PAGE_WIDTH - MARGIN, metaY, {
        font: this.fonts.regular,
        size: 7.5,
        color: MUTED,
      });
      this.rightText(value, PAGE_WIDTH - MARGIN, metaY + 10, {
        font: this.fonts.bold,
        size: 8.7,
        color: INK,
        maxWidth: 215,
      });
      metaY += 25;
    }

    let buyerY = Math.max(140, leftY + 16);
    this.text("RECHNUNG AN", MARGIN, buyerY, {
      font: this.fonts.bold,
      size: 7.5,
      color: MUTED,
    });
    buyerY += 14;
    this.text(buyer.name || "Rechnungsempfänger", MARGIN, buyerY, {
      font: this.fonts.bold,
      size: 10,
      color: INK,
      maxWidth: 255,
    });
    buyerY += 16;
    const buyerLines = [
      buyer.street,
      [buyer.postalCode, buyer.city].filter(Boolean).join(" "),
      buyer.country && buyer.country !== "DE" ? buyer.country : "",
      buyer.vatId ? `USt-IdNr.: ${buyer.vatId}` : "",
    ].filter(Boolean);
    for (const line of buyerLines) {
      const wrapped = wrapText(line, this.fonts.regular, 8.7, 250);
      for (const part of wrapped) {
        this.text(part, MARGIN, buyerY, { font: this.fonts.regular, size: 8.7, color: INK });
        buyerY += 12;
      }
    }

    this.y = Math.max(buyerY + 14, metaY + 6);
  }

  private drawLinesTable(): void {
    const data = this.data;
    const totals = computeTotals(data);
    this.ensure(70);
    this.drawTableHeader();
    let lineIndex = 0;
    for (const item of totals.lines) {
      lineIndex += 1;
      const nameLines = wrapText(item.line.name || "Position", this.fonts.bold, 8.5, 198).slice(0, 4);
      const descriptionLines = item.line.description
        ? wrapText(item.line.description, this.fonts.regular, 7.5, 198).slice(0, 4)
        : [];
      const rowHeight = Math.max(28, 10 + nameLines.length * 10 + descriptionLines.length * 9 + 8);
      if (this.y + rowHeight > PAGE_HEIGHT - FOOTER_RESERVE) {
        this.addPage();
        this.drawTableHeader();
      }
      const rowTop = this.y;
      if (lineIndex % 2 === 0) {
        this.rect(MARGIN, rowTop, CONTENT_WIDTH, rowHeight, SOFT);
      }
      let textTop = rowTop + 8;
      this.text(String(lineIndex), MARGIN + 3, textTop, {
        font: this.fonts.regular,
        size: 8,
        color: MUTED,
      });
      for (const nameLine of nameLines) {
        this.text(nameLine, MARGIN + 30, textTop, {
          font: this.fonts.bold,
          size: 8.5,
          color: INK,
          maxWidth: 198,
        });
        textTop += 10;
      }
      for (const descriptionLine of descriptionLines) {
        this.text(descriptionLine, MARGIN + 30, textTop, {
          font: this.fonts.regular,
          size: 7.5,
          color: MUTED,
          maxWidth: 198,
        });
        textTop += 9;
      }
      this.rightText(formatQuantity(item.line.quantity), MARGIN + 290, rowTop + 8, {
        font: this.fonts.regular,
        size: 8.2,
      });
      this.text(item.line.unit, MARGIN + 307, rowTop + 8, {
        font: this.fonts.regular,
        size: 8.2,
        color: MUTED,
      });
      this.rightText(formatAmountFromCents(Math.round(item.line.unitPrice * 100)), MARGIN + 414, rowTop + 8, {
        font: this.fonts.regular,
        size: 8.2,
      });
      this.rightText(`${formatQuantity(item.rate)} %`, MARGIN + 450, rowTop + 8, {
        font: this.fonts.regular,
        size: 8.2,
      });
      this.rightText(formatAmountFromCents(item.netCents), PAGE_WIDTH - MARGIN, rowTop + 8, {
        font: this.fonts.bold,
        size: 8.2,
      });
      this.line(MARGIN, PAGE_WIDTH - MARGIN, rowTop + rowHeight);
      this.y = rowTop + rowHeight;
    }
    this.y += 16;
  }

  private drawTableHeader(): void {
    this.rect(MARGIN, this.y, CONTENT_WIDTH, 24, NAVY);
    const top = this.y + 8;
    this.text("Pos.", MARGIN + 3, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.text("Bezeichnung", MARGIN + 30, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.rightText("Menge", MARGIN + 290, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.text("Einheit", MARGIN + 307, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.rightText("Einzelpreis", MARGIN + 414, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.rightText("USt", MARGIN + 450, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.rightText("Netto", PAGE_WIDTH - MARGIN, top, { font: this.fonts.bold, size: 7.2, color: WHITE });
    this.y += 24;
  }

  private drawTotals(): void {
    const totals = computeTotals(this.data);
    this.ensure(155);
    this.line(MARGIN, PAGE_WIDTH - MARGIN, this.y, LINE);
    this.y += 14;
    const labelX = Math.max(MARGIN + 265, PAGE_WIDTH - MARGIN - 240);
    const rows: { label: string; value: string; bold?: boolean; divider?: boolean }[] = [
      { label: "Nettobetrag", value: formatAmountFromCents(totals.netCents, true) },
    ];
    for (const group of totals.groups) {
      rows.push({
        label: `${taxLabel(group.category, group.rate)} (${formatAmountFromCents(group.basisCents, true)})`,
        value: formatAmountFromCents(group.taxCents, true),
      });
    }
    if (totals.taxCents === 0 && totals.groups.length === 0) {
      rows.push({ label: "Umsatzsteuer", value: formatAmountFromCents(0, true) });
    }
    rows.push({
      label: "Rechnungsbetrag",
      value: formatAmountFromCents(totals.grossCents, true),
      bold: true,
      divider: true,
    });

    for (const row of rows) {
      if (row.divider) {
        this.line(labelX, PAGE_WIDTH - MARGIN, this.y, LINE);
        this.y += 10;
      }
      this.text(row.label, labelX, this.y, {
        font: row.bold ? this.fonts.bold : this.fonts.regular,
        size: row.bold ? 10.5 : 8.4,
        color: row.bold ? NAVY : MUTED,
        maxWidth: 170,
      });
      this.rightText(row.value, PAGE_WIDTH - MARGIN, this.y, {
        font: row.bold ? this.fonts.bold : this.fonts.regular,
        size: row.bold ? 10.5 : 8.4,
        color: row.bold ? NAVY : INK,
      });
      this.y += row.bold ? 21 : 17;
    }
    this.y += 8;
  }

  private drawPaymentAndNotes(): void {
    const { data } = this;
    const legal = legalNoteForInvoice(data);
    const zeroRated = computeTotals(data).groups.some((group) => group.category === "E");
    const exemption =
      data.taxMode === "standard" && zeroRated
        ? `Steuerbefreiung: ${data.exemptionReason || "Steuerbefreite Leistung"}`
        : "";
    const notes = [legal, exemption, data.notes ?? ""].map((note) => note.trim()).filter(Boolean);
    const taxLines = [
      data.seller.vatId ? `USt-IdNr.: ${data.seller.vatId}` : "",
      data.seller.taxNumber ? `Steuernummer: ${data.seller.taxNumber}` : "",
    ].filter(Boolean);

    this.ensure(120);
    this.y += 4;
    this.line(MARGIN, PAGE_WIDTH - MARGIN, this.y);
    this.y += 14;
    this.text("Zahlung", MARGIN, this.y, { font: this.fonts.bold, size: 9.5, color: NAVY });
    this.y += 16;
    const paymentLines = [
      data.dueDate ? `Zahlbar bis ${dateToGerman(data.dueDate)}.` : "",
      data.paymentTerms,
      data.iban ? `IBAN: ${data.iban}${data.bic ? ` · BIC: ${data.bic}` : ""}` : "",
      ...taxLines,
    ].filter(Boolean);

    for (const line of paymentLines) {
      for (const wrapped of wrapText(line, this.fonts.regular, 8.3, CONTENT_WIDTH)) {
        this.ensure(13);
        this.text(wrapped, MARGIN, this.y, { font: this.fonts.regular, size: 8.3, color: INK });
        this.y += 12;
      }
    }

    if (notes.length > 0) {
      this.ensure(38);
      this.y += 8;
      this.text("Hinweise", MARGIN, this.y, { font: this.fonts.bold, size: 9.5, color: NAVY });
      this.y += 16;
      for (const note of notes) {
        for (const wrapped of wrapText(note, this.fonts.regular, 8.3, CONTENT_WIDTH)) {
          this.ensure(13);
          this.text(wrapped, MARGIN, this.y, { font: this.fonts.regular, size: 8.3, color: INK });
          this.y += 12;
        }
        this.y += 4;
      }
    }
  }

  private drawFooters(): void {
    const pages = this.doc.getPages();
    const total = pages.length;
    pages.forEach((page, index) => {
      page.drawLine({
        start: { x: MARGIN, y: 48 },
        end: { x: PAGE_WIDTH - MARGIN, y: 48 },
        thickness: 0.6,
        color: LINE,
      });
      page.drawText(`Rechnung ${pdfSafe(this.data.invoiceNumber)} · ${pdfSafe(this.data.seller.name)}`, {
        x: MARGIN,
        y: 32,
        size: 7.2,
        font: this.fonts.regular,
        color: MUTED,
      });
      const pageLabel = `Seite ${index + 1} von ${total}`;
      const width = this.fonts.regular.widthOfTextAtSize(pageLabel, 7.2);
      page.drawText(pageLabel, {
        x: PAGE_WIDTH - MARGIN - width,
        y: 32,
        size: 7.2,
        font: this.fonts.regular,
        color: MUTED,
      });
    });
  }
}

export async function generateInvoicePdf(
  data: InvoiceData,
  options: InvoicePdfOptions = {},
): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);
  const bytes = await getFontBytes();
  const [regular, bold] = await Promise.all([
    document.embedFont(bytes.regular, { subset: true }),
    document.embedFont(bytes.bold, { subset: true }),
  ]);

  document.setTitle(`Rechnung ${data.invoiceNumber}`);
  document.setAuthor(data.seller.name || "Rechnungssteller");
  document.setSubject(
    data.taxMode === "kleinunternehmer"
      ? "Kleinunternehmerrechnung nach § 19 UStG"
      : data.taxMode === "reverseCharge"
        ? "Rechnung mit Steuerschuldnerschaft des Leistungsempfängers"
        : "Rechnung",
  );
  document.setCreator("KlarRechnung");
  document.setProducer("KlarRechnung");
  document.setLanguage("de-DE");
  const now = new Date();
  document.setCreationDate(now);
  document.setModificationDate(now);

  const renderer = new InvoiceRenderer(document, { regular, bold }, data);
  renderer.draw();

  if (options.embeddedXml?.kind === "zugferd") {
    await embedFacturX(document, options.embeddedXml.bytes, {
      conformanceLevel: "EN 16931",
      fileName: options.embeddedXml.filename || "factur-x.xml",
      description: "ZUGFeRD-/Factur-X-Rechnung (CII XML, EN 16931)",
      creationDate: now,
      modificationDate: now,
    });
  } else if (options.embeddedXml?.kind === "xrechnung") {
    await document.attach(options.embeddedXml.bytes, options.embeddedXml.filename || "xrechnung.xml", {
      mimeType: "application/xml",
      description: "XRechnung 3.0.2 (XML)",
      afRelationship: AFRelationship.Alternative,
      creationDate: now,
      modificationDate: now,
    });
    document.convertToPDFA({ conformance: "3B" });
  } else {
    document.convertToPDFA({ conformance: "3B" });
  }

  return document.save({ useObjectStreams: false });
}
