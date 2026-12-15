import { PDFDocument } from "@cantoo/pdf-lib";

export interface PdfAttachment {
  name: string;
  data: Uint8Array;
  mimeType?: string;
  description?: string;
}

export async function extractPdfAttachments(bytes: Uint8Array): Promise<PdfAttachment[]> {
  const document = await PDFDocument.load(bytes, { updateMetadata: false });
  return document.getAttachments().map((attachment) => ({
    name: attachment.name,
    data: attachment.data,
    mimeType: attachment.mimeType,
    description: attachment.description,
  }));
}

export function decodeXmlBytes(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes).replace(/^\uFEFF/, "");
}

export function pickInvoiceXmlAttachment(
  attachments: PdfAttachment[],
): PdfAttachment | null {
  const preferredNames = [
    "factur-x.xml",
    "zugferd-invoice.xml",
    "xrechnung.xml",
    "zugferd.xml",
    "invoice.xml",
  ];
  const withContent = attachments.map((attachment) => ({
    ...attachment,
    text: decodeXmlBytes(attachment.data),
    lowerName: attachment.name.toLowerCase(),
  }));
  for (const name of preferredNames) {
    const found = withContent.find((attachment) => attachment.lowerName === name);
    if (found) return found;
  }
  const looksLikeInvoice = withContent.find(
    (attachment) =>
      /<(?:\w+:)?(?:CrossIndustryInvoice|Invoice)/.test(attachment.text) &&
      /(xrechnung|factur-x|zugferd|en16931|crossindustryinvoice)/i.test(attachment.text),
  );
  return looksLikeInvoice ?? null;
}

export async function extractEmbeddedInvoiceXml(bytes: Uint8Array): Promise<{
  xml: string | null;
  fileName: string | null;
  attachments: string[];
}> {
  const attachments = await extractPdfAttachments(bytes);
  const found = pickInvoiceXmlAttachment(attachments);
  return {
    xml: found ? decodeXmlBytes(found.data) : null,
    fileName: found?.name ?? null,
    attachments: attachments.map((attachment) => attachment.name),
  };
}

interface PdfTextItem {
  str?: string;
  transform?: number[];
  width?: number;
}

interface TextRow {
  y: number;
  items: { x: number; str: string }[];
}

export async function extractPdfText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = new Uint8Array(bytes);
  const loadingTask = pdfjs.getDocument({
    data,
    useWorkerFetch: false,
  } as Parameters<typeof pdfjs.getDocument>[0]);
  const document = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const rows: TextRow[] = [];
    for (const rawItem of content.items) {
      const item = rawItem as PdfTextItem;
      if (typeof item.str !== "string" || !item.str.trim() || !item.transform) continue;
      const x = item.transform[4];
      const y = item.transform[5];
      let row = rows.find((entry) => Math.abs(entry.y - y) < 2.5);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x, str: item.str.trim() });
    }
    rows.sort((a, b) => b.y - a.y);
    const lines = rows.map((row) =>
      row.items
        .sort((a, b) => a.x - b.x)
        .map((entry) => entry.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim(),
    );
    pageTexts.push(lines.join("\n"));
  }

  await loadingTask.destroy();
  return pageTexts.join("\n\n");
}
