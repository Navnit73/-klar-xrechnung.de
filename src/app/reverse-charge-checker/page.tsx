import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ReverseChargeChecker } from "@/components/tools/reverse-charge-checker";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("reverse-charge-checker")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/reverse-charge-checker",
  image: "/og/reverse-charge-checker.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ReverseChargeChecker />
    </ToolPage>
  );
}
