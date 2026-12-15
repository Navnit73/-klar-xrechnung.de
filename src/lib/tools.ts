import type { ToolDefinition } from "./tool-types";
import type { ToolCategoryId } from "./tool-categories";
import { XRECHNUNG_TOOLS } from "./tools/xrechnung";
import { ZUGFERD_TOOLS } from "./tools/zugferd";
import { RECHNUNG_TOOLS } from "./tools/rechnung";
import { COMPLIANCE_TOOLS } from "./tools/compliance";

export const TOOLS: ToolDefinition[] = [
  ...XRECHNUNG_TOOLS,
  ...ZUGFERD_TOOLS,
  ...RECHNUNG_TOOLS,
  ...COMPLIANCE_TOOLS,
];

const TOOL_MAP = new Map(TOOLS.map((tool) => [tool.slug, tool]));

if (TOOL_MAP.size !== TOOLS.length) {
  throw new Error("Doppelte Tool-Slugs im Tool-Verzeichnis.");
}

export const HOME_FEATURED_SLUGS = [
  "xrechnung-generator",
  "xrechnung-validator",
  "xrechnung-viewer",
  "xrechnung-in-pdf-umwandeln",
  "pdf-in-xrechnung-umwandeln",
  "zugferd-validator",
  "rechnung-erstellen",
  "mehrwertsteuer-rechner",
];

export function getTool(slug: string): ToolDefinition | undefined {
  return TOOL_MAP.get(slug);
}

export function getAllTools(): ToolDefinition[] {
  return TOOLS;
}

export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.related
    .map((slug) => TOOL_MAP.get(slug))
    .filter((entry): entry is ToolDefinition => Boolean(entry));
}

export function getFeaturedTools(): ToolDefinition[] {
  return HOME_FEATURED_SLUGS.map((slug) => TOOL_MAP.get(slug)).filter(
    (entry): entry is ToolDefinition => Boolean(entry),
  );
}
