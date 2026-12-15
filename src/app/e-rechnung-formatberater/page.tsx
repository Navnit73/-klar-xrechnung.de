import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { FormatAdvisor } from "@/components/tools/format-advisor";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("e-rechnung-formatberater")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/e-rechnung-formatberater",
  image: "/og/e-rechnung-formatberater.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <FormatAdvisor />
    </ToolPage>
  );
}
