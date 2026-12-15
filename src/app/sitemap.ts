import type { MetadataRoute } from "next";
import { SITE, absoluteUrl } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

const lastModified = new Date("2026-12-15T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/tools"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/impressum"), lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/datenschutz"), lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/nutzungsbedingungen"), lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
  const toolPages: MetadataRoute.Sitemap = TOOLS.map((tool) => ({
    url: absoluteUrl(`/${tool.slug}`),
    lastModified,
    changeFrequency: "monthly",
    priority: tool.featured ? 0.9 : 0.8,
  }));
  return [...staticPages, ...toolPages];
}
