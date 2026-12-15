import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ViewerTool } from "@/components/tools/viewer-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-viewer")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-viewer",
  image: "/og/xrechnung-viewer.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ViewerTool allowPdf={false} sampleMode="xrechnung" />
    </ToolPage>
  );
}
