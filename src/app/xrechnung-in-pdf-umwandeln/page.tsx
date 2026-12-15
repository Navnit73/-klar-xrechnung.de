import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { XmlToPdfTool } from "@/components/tools/xml-to-pdf-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-in-pdf-umwandeln")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-in-pdf-umwandeln",
  image: "/og/xrechnung-in-pdf-umwandeln.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <XmlToPdfTool />
    </ToolPage>
  );
}
