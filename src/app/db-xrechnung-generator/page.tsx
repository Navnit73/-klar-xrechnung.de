import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { InvoiceGenerator } from "@/components/tools/invoice-generator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("db-xrechnung-generator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/db-xrechnung-generator",
  image: "/og/db-xrechnung-generator.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <InvoiceGenerator mode="db" />
    </ToolPage>
  );
}
