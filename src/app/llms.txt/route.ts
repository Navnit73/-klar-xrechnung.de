import { GUIDES } from "@/lib/guides";
import { SITE, absoluteUrl } from "@/lib/site";
import { TOOL_CATEGORIES } from "@/lib/tool-categories";
import { getToolsByCategory } from "@/lib/tools";

// Plain-text site summary for AI assistants (https://llmstxt.org). Prerendered at build.
export function GET() {
  const lines = [`# ${SITE.name}`, "", `> ${SITE.description}`, ""];
  for (const category of TOOL_CATEGORIES) {
    lines.push(`## ${category.name}`, "");
    for (const tool of getToolsByCategory(category.id)) {
      lines.push(`- [${tool.name}](${absoluteUrl(`/${tool.slug}`)}): ${tool.description}`);
    }
    lines.push("");
  }
  lines.push("## Ratgeber", "");
  for (const guide of GUIDES) {
    lines.push(`- [${guide.h1}](${absoluteUrl(`/ratgeber/${guide.slug}`)}): ${guide.description}`);
  }
  lines.push("", "## Über", "", `- [Über uns](${absoluteUrl("/ueber-uns")})`, `- [Impressum](${absoluteUrl("/impressum")})`, "");
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
