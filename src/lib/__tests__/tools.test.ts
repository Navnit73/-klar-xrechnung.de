import { describe, expect, it } from "vitest";
import { TOOLS, getRelatedTools, getToolsByCategory } from "../tools";

describe("tool registry", () => {
  it("contains exactly 30 tools with unique slugs", () => {
    expect(TOOLS).toHaveLength(30);
    expect(new Set(TOOLS.map((tool) => tool.slug)).size).toBe(TOOLS.length);
  });

  it("has 8 XRechnung, 5 ZUGFeRD, 10 invoice and 7 compliance tools", () => {
    expect(getToolsByCategory("xrechnung")).toHaveLength(8);
    expect(getToolsByCategory("zugferd")).toHaveLength(5);
    expect(getToolsByCategory("rechnung")).toHaveLength(10);
    expect(getToolsByCategory("compliance")).toHaveLength(7);
  });

  it("links only to existing related tools", () => {
    for (const tool of TOOLS) {
      expect(tool.related.length, tool.slug).toBeGreaterThanOrEqual(2);
      expect(getRelatedTools(tool).length, tool.slug).toBe(tool.related.length);
      expect(tool.related, tool.slug).not.toContain(tool.slug);
    }
  });

  it("keeps SEO titles and descriptions within useful ranges", () => {
    for (const tool of TOOLS) {
      expect(`${tool.title} | KlarRechnung`.length, tool.slug).toBeLessThanOrEqual(66);
      expect(tool.description.length, tool.slug).toBeLessThanOrEqual(160);
      expect(tool.faqs.length, tool.slug).toBeGreaterThanOrEqual(3);
      expect(tool.sections.length, tool.slug).toBeGreaterThanOrEqual(2);
    }
  });
});
