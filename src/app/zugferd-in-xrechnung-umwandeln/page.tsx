import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ImportToXrechnungTool } from "@/components/tools/import-to-xrechnung";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("zugferd-in-xrechnung-umwandeln")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/zugferd-in-xrechnung-umwandeln",
  image: "/og/zugferd-in-xrechnung-umwandeln.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ImportToXrechnungTool sourceType="zugferd" />
    </ToolPage>
  );
}
