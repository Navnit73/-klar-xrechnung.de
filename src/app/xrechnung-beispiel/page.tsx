import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { ExampleShowcase } from "@/components/tools/example-showcase";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-beispiel")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-beispiel",
  image: "/og/xrechnung-beispiel.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ExampleShowcase />
    </ToolPage>
  );
}
