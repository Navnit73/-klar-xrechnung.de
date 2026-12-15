import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { GUIDES, getGuide } from "@/lib/guides";
import { TOOLS, getTool } from "@/lib/tools";
import { getCategory } from "@/lib/tool-categories";

// Prerendered social preview images (1200×630) for every tool and guide page.
export function generateStaticParams() {
  return [...TOOLS, ...GUIDES].map((entry) => ({ slug: entry.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const guide = tool ? undefined : getGuide(slug);
  if (!tool && !guide) return new Response("Not found", { status: 404 });

  const png = await renderPng(tool?.h1 ?? guide!.h1, tool ? getCategory(tool.category).name : "Ratgeber");
  return new Response(png, {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" },
  });
}

// Cached per heading/kicker so each image is rendered once per server, not per request.
async function renderPng(heading: string, kicker: string): Promise<ArrayBuffer> {
  "use cache";
  const fonts = path.join(process.cwd(), "public", "fonts");
  const [bold, regular] = await Promise.all([
    readFile(path.join(fonts, "Inter-Bold.ttf")),
    readFile(path.join(fonts, "Inter-Regular.ttf")),
  ]);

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
