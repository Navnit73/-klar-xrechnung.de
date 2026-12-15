import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { StundensatzCalculator } from "@/components/tools/stundensatz-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("stundensatz-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/stundensatz-rechner",
  image: "/og/stundensatz-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <StundensatzCalculator />
    </ToolPage>
  );
}
