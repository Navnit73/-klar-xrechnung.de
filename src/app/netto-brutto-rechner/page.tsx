import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { NettoBruttoCalculator } from "@/components/tools/netto-brutto-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("netto-brutto-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/netto-brutto-rechner",
  image: "/og/netto-brutto-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <NettoBruttoCalculator />
    </ToolPage>
  );
}
