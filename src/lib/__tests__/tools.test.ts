import { describe, expect, it } from "vitest";
import { TOOLS, getRelatedTools, getTool, getToolsByCategory } from "../tools";
import { GUIDES } from "../guides";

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

  it("gives every tool a review date and official https sources", () => {
    for (const tool of TOOLS) {
      expect(tool.updated, tool.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(tool.updated)), tool.slug).toBe(false);
      expect(tool.sources.length, tool.slug).toBeGreaterThanOrEqual(1);
      for (const source of tool.sources) expect(source.url, tool.slug).toMatch(/^https:\/\//);
    }
  });
});

describe("guide registry", () => {
  it("uses unique slugs that do not collide with tool slugs (shared /og/[slug] namespace)", () => {
    const slugs = GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(getTool(slug), slug).toBeUndefined();
  });

  it("links only to existing tools and cites sources", () => {
    for (const guide of GUIDES) {
      expect(guide.tools.length, guide.slug).toBeGreaterThanOrEqual(2);
      for (const slug of guide.tools) expect(getTool(slug), `${guide.slug} -> ${slug}`).toBeDefined();
      expect(guide.sources.length, guide.slug).toBeGreaterThanOrEqual(1);
      expect(guide.updated, guide.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("keeps guide titles and descriptions within useful ranges", () => {
    for (const guide of GUIDES) {
      expect(`${guide.title} | KlarRechnung`.length, guide.slug).toBeLessThanOrEqual(60);
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(160);
      expect(guide.sections.length, guide.slug).toBeGreaterThanOrEqual(3);
    }
  });
});
