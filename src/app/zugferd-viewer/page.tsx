import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ViewerTool } from "@/components/tools/viewer-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("zugferd-viewer")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/zugferd-viewer",
  image: "/og/zugferd-viewer.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ViewerTool allowPdf sampleMode="zugferd" />
    </ToolPage>
  );
}
