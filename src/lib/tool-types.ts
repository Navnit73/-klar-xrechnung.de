import type { IconName } from "../components/icon";
import type { ToolCategoryId } from "./tool-categories";
import type { SourceLink } from "./sources";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ToolDefinition {
  slug: string;
  name: string;
  category: ToolCategoryId;
  icon: IconName;
  title: string;
  description: string;
  h1: string;
  lead: string;
  featureList: string[];
  sections: ToolSection[];
  steps: string[];
  faqs: ToolFaq[];
  related: string[];
  /** ISO date (YYYY-MM-DD) of the last content review; drives "Stand", dateModified and sitemap. */
  updated: string;
  /** Official legal/standards sources shown on the page. */
  sources: SourceLink[];
  featured?: boolean;
  badge?: string;
}
