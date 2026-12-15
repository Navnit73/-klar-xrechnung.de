import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createDemoInvoice } from "../src/lib/invoice/examples";
import { generateUblInvoice, generateInvalidSampleUbl } from "../src/lib/invoice/ubl";
import { generateCiiInvoice } from "../src/lib/invoice/cii";

async function main() {
  const originalFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string" && input.startsWith("/fonts/")) {
      const data = await readFile(join(process.cwd(), "public", input));
      return new Response(data, { status: 200 });
    }
    return originalFetch(input, init);
  }) as typeof fetch;

  const { generateInvoicePdf } = await import("../src/lib/pdf/invoice-pdf");
  const out = "public/beispiele";
  await mkdir(out, { recursive: true });

  const standard = createDemoInvoice("standard");
  const klein = createDemoInvoice("kleinunternehmer");
  const reverse = createDemoInvoice("reverseCharge");

  const standardXml = generateUblInvoice(standard);
  const kleinXml = generateUblInvoice(klein);
  const reverseXml = generateUblInvoice(reverse);
  const standardCii = generateCiiInvoice(standard);

  await writeFile(`${out}/xrechnung-beispiel.xml`, standardXml);
  await writeFile(`${out}/xrechnung-beispiel-kleinunternehmer.xml`, kleinXml);
  await writeFile(`${out}/xrechnung-beispiel-reverse-charge.xml`, reverseXml);
  await writeFile(
    `${out}/xrechnung-beispiel-fehlerhaft.xml`,
    generateInvalidSampleUbl(standard),
  );
  await writeFile(`${out}/zugferd-beispiel.xml`, standardCii);
  await writeFile(`${out}/zugferd-beispiel-kleinunternehmer.xml`, generateCiiInvoice(klein));
  await writeFile(`${out}/zugferd-beispiel-reverse-charge.xml`, generateCiiInvoice(reverse));

  // Plain readable PDF, useful as a PDF-input example for the converter.
  await writeFile(`${out}/rechnung-beispiel.pdf`, await generateInvoicePdf(standard));

  // XRechnung visual PDFs without embedded XML.
  await writeFile(`${out}/xrechnung-beispiel.pdf`, await generateInvoicePdf(standard));
  await writeFile(
    `${out}/xrechnung-beispiel-kleinunternehmer.pdf`,
    await generateInvoicePdf(klein),
  );
  await writeFile(
    `${out}/xrechnung-beispiel-reverse-charge.pdf`,
    await generateInvoicePdf(reverse),
  );

  // Genuine hybrid ZUGFeRD/Factur-X example (CII XML embedded as factur-x.xml).
  await writeFile(
    `${out}/zugferd-beispiel.pdf`,
    await generateInvoicePdf(standard, {
      embeddedXml: {
        bytes: new TextEncoder().encode(standardCii),
        kind: "zugferd",
        filename: "factur-x.xml",
      },
    }),
  );

  await writeFile("/tmp/xrechnung-generated.ubl.xml", standardXml);
  await writeFile("/tmp/zugferd-generated.cii.xml", standardCii);
  console.log("Beispieldateien (XML, PDF, ZUGFeRD, fehlerhaftes XML) geschrieben.");
}

void main();
