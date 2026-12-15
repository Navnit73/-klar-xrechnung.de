import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { SkontoCalculator } from "@/components/tools/skonto-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("skonto-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/skonto-rechner",
  image: "/og/skonto-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <SkontoCalculator />
    </ToolPage>
  );
}
