import type { Metadata } from "next";
import { ToolPage } from "@/components/tool-page";
import { MahngebuehrenCalculator } from "@/components/tools/mahngebuehren-calculator";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";

const tool = getTool("mahngebuehren-rechner")!;

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: "/mahngebuehren-rechner",
  image: "/og/mahngebuehren-rechner.png",
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <MahngebuehrenCalculator />
    </ToolPage>
  );
}
