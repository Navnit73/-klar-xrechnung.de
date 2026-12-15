import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { RechnungsfristenCalculator } from "@/components/tools/rechnungsfristen-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("rechnungsfristen-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/rechnungsfristen-rechner",
  image: "/og/rechnungsfristen-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <RechnungsfristenCalculator />
    </ToolPage>
  );
}
