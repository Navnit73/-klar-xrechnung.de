import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { RechnungsnummerGenerator } from "@/components/tools/rechnungsnummer-generator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("rechnungsnummer-generator")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/rechnungsnummer-generator",
  image: "/og/rechnungsnummer-generator.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <RechnungsnummerGenerator />
    </ToolPage>
  );
}
