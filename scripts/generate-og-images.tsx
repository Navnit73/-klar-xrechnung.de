// Renders the 1200×630 social preview PNG for every tool and guide into public/og/<slug>.png.
// Runs at build time so the Cloudflare Worker serves static files instead of rendering per request.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { GUIDES } from "../src/lib/guides";
import { TOOLS } from "../src/lib/tools";
import { getCategory } from "../src/lib/tool-categories";

const root = process.cwd();
const fonts = path.join(root, "public", "fonts");
const outDir = path.join(root, "public", "og");

const [bold, regular] = await Promise.all([
  readFile(path.join(fonts, "Inter-Bold.ttf")),
  readFile(path.join(fonts, "Inter-Regular.ttf")),
]);

async function renderPng(heading: string, kicker: string): Promise<ArrayBuffer> {
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0c2340",
          color: "#ffffff",
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#8fd3b0", fontWeight: 700 }}>
          {kicker}
        </div>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.12 }}>
          {heading}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#b9c9d8" }}>
          <span style={{ fontWeight: 700, color: "#ffffff" }}>KlarRechnung</span>
          <span>Kostenlos · Ohne Anmeldung · Im Browser</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter", data: bold, weight: 700, style: "normal" },
        { name: "Inter", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
  return image.arrayBuffer();
}

const entries = [
  ...TOOLS.map((tool) => ({ slug: tool.slug, heading: tool.h1, kicker: getCategory(tool.category).name })),
  ...GUIDES.map((guide) => ({ slug: guide.slug, heading: guide.h1, kicker: "Ratgeber" })),
];

await mkdir(outDir, { recursive: true });
for (const entry of entries) {
  await writeFile(path.join(outDir, `${entry.slug}.png`), Buffer.from(await renderPng(entry.heading, entry.kicker)));
}
console.log(`[og] ${entries.length} Bilder in public/og/ erzeugt`);
