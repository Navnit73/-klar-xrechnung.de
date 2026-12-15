import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { KleinunternehmerGrenzeCalculator } from "@/components/tools/kleinunternehmer-grenze-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("kleinunternehmer-grenze-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/kleinunternehmer-grenze-rechner",
  image: "/og/kleinunternehmer-grenze-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <KleinunternehmerGrenzeCalculator />
    </ToolPage>
  );
}
