import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { InvoiceGenerator } from "@/components/tools/invoice-generator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("xrechnung-generator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/xrechnung-generator",
  image: "/og/xrechnung-generator.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <InvoiceGenerator mode="xrechnung" />
    </ToolPage>
  );
}
