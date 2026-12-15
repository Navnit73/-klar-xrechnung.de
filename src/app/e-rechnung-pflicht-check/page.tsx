import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { EinvoiceObligationChecker } from "@/components/tools/einvoice-obligation-checker";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("e-rechnung-pflicht-check")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/e-rechnung-pflicht-check",
  image: "/og/e-rechnung-pflicht-check.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <EinvoiceObligationChecker />
    </ToolPage>
  );
}
