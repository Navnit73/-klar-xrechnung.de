import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { InvoiceChecker } from "@/components/tools/invoice-checker";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("rechnungspruefer")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/rechnungspruefer",
  image: "/og/rechnungspruefer.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <InvoiceChecker />
    </ToolPage>
  );
}
