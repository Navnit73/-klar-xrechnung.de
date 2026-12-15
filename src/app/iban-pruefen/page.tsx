import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { IbanChecker } from "@/components/tools/iban-checker";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("iban-pruefen")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/iban-pruefen",
  image: "/og/iban-pruefen.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <IbanChecker />
    </ToolPage>
  );
}
