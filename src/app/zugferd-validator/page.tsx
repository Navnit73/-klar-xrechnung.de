import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ValidatorTool } from "@/components/tools/validator-tool";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("zugferd-validator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/zugferd-validator",
  image: "/og/zugferd-validator.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ValidatorTool target="zugferd" allowPdf />
    </ToolPage>
  );
}
