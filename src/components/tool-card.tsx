import Link from "next/link";
import { Icon } from "./icon";
import type { ToolDefinition } from "@/lib/tool-types";
import { getCategory } from "@/lib/tool-categories";

export type ToolCardData = Pick<
  ToolDefinition,
  "slug" | "name" | "icon" | "description" | "badge" | "category"
>;

export function ToolCard({ tool }: { tool: ToolCardData }) {
  const category = getCategory(tool.category);
  return (
    <Link className="tool-card" data-category={tool.category} href={`/${tool.slug}`}>
      <div className="tool-card-top">
        <span className="tool-icon">
          <Icon name={tool.icon} size={20} />
        </span>
        {tool.badge ? <span className="badge badge-green">{tool.badge}</span> : null}
      </div>
      <h3 className="tool-card-title">{tool.name}</h3>
      <p className="tool-card-desc">{tool.description}</p>
      <div className="tool-card-foot">
        <span>{category.shortName}</span>
        <Icon name="ArrowRight" size={16} className="tool-card-arrow" />
      </div>
    </Link>
  );
}
