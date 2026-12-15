import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { InvoiceGenerator } from "@/components/tools/invoice-generator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("zugferd-pdf-erstellen")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/zugferd-pdf-erstellen",
  image: "/og/zugferd-pdf-erstellen.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <InvoiceGenerator mode="zugferd" />
    </ToolPage>
  );
}
