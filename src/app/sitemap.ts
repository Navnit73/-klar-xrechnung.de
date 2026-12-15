import type { MetadataRoute } from "next";
import { SITE, absoluteUrl } from "@/lib/site";
import { TOOLS } from "@/lib/tools";
import { GUIDES } from "@/lib/guides";

// Static pages share the date of their last content review; tools and guides carry their own.
const siteUpdated = new Date("2026-12-15T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: siteUpdated, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/tools"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/ratgeber"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/ueber-uns"), lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/impressum"), lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/datenschutz"), lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/nutzungsbedingungen"), lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.2 },
  ];
  const toolPages: MetadataRoute.Sitemap = TOOLS.map((tool) => ({
    url: absoluteUrl(`/${tool.slug}`),
    lastModified: new Date(`${tool.updated}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: tool.featured ? 0.9 : 0.8,
  }));
  const guidePages: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: absoluteUrl(`/ratgeber/${guide.slug}`),
    lastModified: new Date(`${guide.updated}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...staticPages, ...toolPages, ...guidePages];
}
