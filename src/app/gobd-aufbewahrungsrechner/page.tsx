import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { GobdCalculator } from "@/components/tools/gobd-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("gobd-aufbewahrungsrechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/gobd-aufbewahrungsrechner",
  image: "/og/gobd-aufbewahrungsrechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <GobdCalculator />
    </ToolPage>
  );
}
