import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { UstIdChecker } from "@/components/tools/ustid-checker";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("ust-id-validator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/ust-id-validator",
  image: "/og/ust-id-validator.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <UstIdChecker />
    </ToolPage>
  );
}
