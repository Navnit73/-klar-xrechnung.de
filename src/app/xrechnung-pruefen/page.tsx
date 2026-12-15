import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ValidatorTool } from "@/components/tools/validator-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-pruefen")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-pruefen",
  image: "/og/xrechnung-pruefen.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ValidatorTool target="xrechnung" allowPdf={false} />
    </ToolPage>
  );
}
