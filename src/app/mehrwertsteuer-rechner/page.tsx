import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { VatCalculator } from "@/components/tools/vat-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("mehrwertsteuer-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/mehrwertsteuer-rechner",
  image: "/og/mehrwertsteuer-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <VatCalculator />
    </ToolPage>
  );
}
